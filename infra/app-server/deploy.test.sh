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
# Records every call. FAIL_RUN names a "container:tag" whose "docker run" fails.
stub docker 'echo "$*" >> "$DOCKER_LOG"
if [[ $1 == run && -n ${FAIL_RUN:-} && $* == *"--name cowos-${FAIL_RUN%:*} "* && $* == *":${FAIL_RUN#*:}" ]]; then
  exit 125
fi'
stub curl 'exit 0'
stub openssl 'echo key > "$3"'
stub chown 'exit 0'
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
    COWOS_ENV_FILE="$work/$1/env" COWOS_STATE_DIR="$state" \
    FAKE_SECRET="${FAKE_SECRET:-$plain_secret}" \
    bash "$script" > "$work/$1/out" 2>&1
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
