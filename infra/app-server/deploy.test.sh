#!/bin/bash
# Runs deploy.sh against stand-ins for aws, docker and the other server tools.
#   bash infra/app-server/deploy.test.sh        (needs bash and jq)
# The stand-ins are written in single quotes so that they expand when they run.
# shellcheck disable=SC2016
set -uo pipefail

script="$(cd "$(dirname "$0")" && pwd)/deploy.sh"
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
failures=0

mkdir "$work/bin"
stub() { # name, body
  printf '#!/bin/bash\n%s\n' "$2" > "$work/bin/$1"
  chmod +x "$work/bin/$1"
}
stub aws 'case "$*" in
  *get-secret-value*) printf "%s" "$FAKE_SECRET" ;;
  *) echo token ;;
esac'
# Records every call. FAIL_RUN names a "container:tag" whose "docker run" fails. SEQ_RUNNING is
# the image of a Seq container that is already up.
stub docker 'echo "$*" >> "$DOCKER_LOG"
if [[ $1 == inspect && $* == *cowos-seq && -n ${SEQ_RUNNING:-} ]]; then echo "$SEQ_RUNNING true"; fi
if [[ $* == *"seqcli apikey create"* ]]; then
  [[ -n ${SEQ_HANGS:-} ]] && exec /bin/sleep 600
  echo setup-key
fi
if [[ $1 == run && -n ${FAIL_RUN:-} && $* == *"--name cowos-${FAIL_RUN%:*} "* && $* == *":${FAIL_RUN#*:}" ]]; then
  exit 125
fi'
stub curl 'echo "$*" >> "$DOCKER_LOG.curl"'
stub openssl 'echo key > "$3"'
stub chown 'exit 0'
stub fallocate 'echo "fallocate $*" >> "$DOCKER_LOG"; : > "${@: -1}"'
stub mkfs.xfs 'echo "mkfs.xfs $*" >> "$DOCKER_LOG"; [[ -z ${FAIL_DISK:-} ]]'
stub mount 'echo "mount $*" >> "$DOCKER_LOG"; : > "${@: -1}/.mounted"'
stub mountpoint '[[ -f "${@: -1}/.mounted" ]]'
stub sleep 'exit 0'
stub cloud-init 'echo "$*" >> "$DOCKER_LOG.cloud-init"'

plain_secret='{"username":"cowos_admin","password":"plain"}'

deploy() { # case name, tag; sets $state, $log and $status
  state="$work/$1/state"
  log="$work/$1/docker.log"
  mkdir -p "$state"
  cat > "$work/$1/env" <<ENV
COWOS_ENV=staging
AWS_REGION=ap-south-1
ECR_REGISTRY=registry.test
DB_HOST=db.test
DB_PORT=5432
DB_NAME=cowos
DB_SECRET_ARN=arn:test
ENV
  : > "$log"
  PATH="$work/bin:$PATH" DOCKER_LOG="$log" COWOS_TAG="$2" COWOS_PUBLIC_URL=https://staging.test \
    COWOS_ENV_FILE="$work/$1/env" COWOS_STATE_DIR="$state" COWOS_FSTAB="$work/$1/fstab" \
    FAKE_SECRET="${FAKE_SECRET:-$plain_secret}" \
    timeout 60 bash "$script" > "$work/$1/out" 2>&1
  status=$?
}

check() { # what, command...
  local what=$1
  shift
  if "$@"; then
    echo "ok - $what"
  else
    echo "not ok - $what"
    failures=$((failures + 1))
  fi
}
previous() { # case name: a release is already running
  mkdir -p "$work/$1/state"
  echo old > "$work/$1/state/current-tag"
}
ran() { grep -Eq -- "^run .*--name cowos-$1 .*:$2\$" "$log"; }

FAKE_SECRET=$(jq -nc --arg p "\"a;b'c=d" '{username:"cowos_admin",password:$p}') deploy quoting new
check "a healthy release succeeds" test "$status" -eq 0
check "the database password is quoted" \
  grep -Fq "Username='cowos_admin';Password='\"a;b''c=d';SSL Mode=Require" "$state/migrate.env"
check "the API is told its public address" grep -Fxq "Cowos__Auth__Issuer=https://staging.test" "$state/api.env"
check "it waits for the first boot to finish" grep -q "status --wait" "$log.cloud-init"

for service in api worker renderer; do
  previous "start-$service"
  FAIL_RUN="$service:new" deploy "start-$service" new
  check "$service failing to start fails the deploy" test "$status" -ne 0
  for restored in api worker renderer; do
    check "$service failing to start brings back the previous $restored" ran "$restored" old
  done
  check "$service failing to start keeps the previous tag" grep -qx old "$state/current-tag"
done

seq_image=$(sed -n 's/^SEQ_IMAGE=//p' "$script")
deploy seq new
seq_run() { grep -- "^run .*--name cowos-seq " "$log"; }
check "Seq starts with its licence accepted" grep -q -- "-e ACCEPT_EULA=Y .*$seq_image$" <(seq_run)
check "Seq is reachable from the server only" grep -q -- "-p 127.0.0.1:5340:80 " <(seq_run)
check "Seq keeps its events on the server's disk" grep -q -- "-v $state/seq:/data " <(seq_run)
check "the API and worker send their logs to Seq"   grep -Fxq "Cowos__Seq__ServerUrl=http://cowos-seq:5341" "$state/api.env"
check "the renderer sends its logs to Seq" grep -q -- "--name cowos-renderer .*-e SEQ_URL=http://cowos-seq:5341 " "$log"
for container in api worker renderer seq; do
  check "$container logs are also kept in CloudWatch"     grep -q -- "--name cowos-$container .*awslogs-group=/cowos/staging/$container " "$log"
done
check "events are kept for 30 days" grep -q "seqcli retention create --after 30d" "$log"
check "the first admin password is replaced" grep -q "NewPassword" "$log.curl"
: > "$log"
SEQ_RUNNING="$seq_image" deploy seq newer
check "a running Seq is left alone" bash -c "! grep -q -- '--name cowos-seq ' '$log'"
check "Seq is set up only once" bash -c "! grep -q 'seqcli retention create' '$log'"

previous seqless
FAIL_RUN="seq:${seq_image#*:}" deploy seqless new
check "a release goes ahead without Seq" test "$status" -eq 0
check "and says so" grep -q "Seq is not ready" "$work/seqless/out"

deploy disk new
disk_line="$state/seq.img $state/seq xfs loop,nofail 0 0"
check "Seq gets a disk of a fixed size" grep -Eq "^fallocate -l 8G $state/seq.img" "$log"
check "the disk comes back after a reboot" grep -Fxq "$disk_line" "$work/disk/fstab"
check "the disk is mounted before Seq starts" \
  test "$(grep -n -m1 '^mount ' "$log" | cut -d: -f1)" -lt "$(grep -n -m1 -- '--name cowos-seq ' "$log" | cut -d: -f1)"
check "every call to Seq has a time limit" bash -c "! grep 5340 '$log.curl' | grep -vq -- '--max-time'"
: > "$log"
deploy disk newer
check "the disk is made once" bash -c "! grep -Eq '^(fallocate|mkfs|mount) ' '$log'"
check "and listed once" test "$(grep -c seq.img "$work/disk/fstab")" -eq 1

previous nodisk
FAIL_DISK=1 deploy nodisk new
check "without its disk Seq is not started" bash -c "! grep -q -- '--name cowos-seq ' '$log'"
check "and the release still goes ahead" test "$status" -eq 0
check "with a warning on the workflow run" grep -q "^::warning::Seq is not ready" "$work/nodisk/out"

previous hung
started=$SECONDS
SEQ_HANGS=1 COWOS_SEQ_STEP_LIMIT=2 deploy hung new
check "a Seq that hangs does not stop the release" test "$status" -eq 0
check "and does not hold it up" test $((SECONDS - started)) -lt 40

previous unhealthy
stub curl '[[ $(grep -c -- "--name cowos-api .*:old$" "$DOCKER_LOG") -gt 0 ]]'
deploy unhealthy new
check "an unhealthy release fails the deploy" test "$status" -ne 0
check "an unhealthy release is rolled back" ran api old
check "the rollback is reported" grep -q "Rolled back to old" "$work/unhealthy/out"

if ((failures > 0)); then
  echo "$failures failed"
  exit 1
fi
echo "all passed"
