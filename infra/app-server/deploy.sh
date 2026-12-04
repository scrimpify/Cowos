#!/bin/bash
# Deploys one release to the app server (08 §15). CI sends this script through SSM Run Command
# with COWOS_TAG set to the release's git SHA. It pulls the ARM64 images, restarts the
# containers, checks their health and goes back to the previous release if the check fails.
set -euo pipefail

: "${COWOS_TAG:?COWOS_TAG is not set}"
# shellcheck disable=SC1091
source /etc/cowos/env

SERVICES=(api renderer worker)
STATE_DIR=/var/lib/cowos
mkdir -p "$STATE_DIR"
PREVIOUS_TAG=$(cat "$STATE_DIR/current-tag" 2>/dev/null || true)

aws ecr get-login-password --region "$AWS_REGION" \
  | docker login --username AWS --password-stdin "$ECR_REGISTRY" >/dev/null

# The RDS-managed master user owns the schema and is used only to run migrations. The API
# connects as cowos_app, which cannot bypass row-level security (08 §5.2). Its password is
# made on this server and set by each migration run. Both live only in root-only files.
secret=$(aws secretsmanager get-secret-value --region "$AWS_REGION" --secret-id "$DB_SECRET_ARN" \
  --query SecretString --output text)
db_user=$(jq -r .username <<<"$secret")
db_password=$(jq -r .password <<<"$secret")
umask 077
if [[ ! -s "$STATE_DIR/app-db-password" ]]; then
  head -c 24 /dev/urandom | od -An -tx1 | tr -d ' \n' > "$STATE_DIR/app-db-password"
fi
app_password=$(cat "$STATE_DIR/app-db-password")
connection() { # user, password
  printf 'Host=%s;Port=%s;Database=%s;Username=%s;Password=%s;SSL Mode=Require' \
    "$DB_HOST" "$DB_PORT" "$DB_NAME" "$1" "$2"
}
printf 'ConnectionStrings__Cowos=%s\n' "$(connection cowos_app "$app_password")" > "$STATE_DIR/api.env"

# Token signing and encryption keys, and the cookie key ring, are made on this server and kept
# across releases. A replaced server makes new ones, which signs everyone out. The API image
# runs as UID 1654, which must own them.
KEY_DIR="$STATE_DIR/keys"
mkdir -p "$KEY_DIR/data-protection"
for key in signing encryption; do
  [[ -s "$KEY_DIR/$key.pem" ]] || openssl genrsa -out "$KEY_DIR/$key.pem" 3072 2>/dev/null
done
chown -R 1654:1654 "$KEY_DIR"
cat >> "$STATE_DIR/api.env" <<ENV
Cowos__Auth__SigningKeyPath=/keys/signing.pem
Cowos__Auth__EncryptionKeyPath=/keys/encryption.pem
Cowos__Auth__DataProtectionPath=/keys/data-protection
Cowos__Auth__TlsAtEdge=true
ENV
printf 'ConnectionStrings__CowosOwner=%s\nCowos__AppRolePassword=%s\n' \
  "$(connection "$db_user" "$db_password")" "$app_password" > "$STATE_DIR/migrate.env"

log_opts() {
  echo --log-driver awslogs --log-opt "awslogs-region=$AWS_REGION" \
    --log-opt "awslogs-group=/cowos/$COWOS_ENV/$1" --log-opt awslogs-create-group=true
}

run_release() {
  local tag=$1
  docker network inspect cowos >/dev/null 2>&1 || docker network create cowos >/dev/null
  for svc in "${SERVICES[@]}"; do
    docker pull "$ECR_REGISTRY/cowos/$svc:$tag" >/dev/null
  done
  # The worker gets time to finish the jobs it is running (08 §15).
  docker stop -t 40 cowos-worker >/dev/null 2>&1 || true
  for svc in "${SERVICES[@]}"; do
    docker rm -f "cowos-$svc" >/dev/null 2>&1 || true
  done
  # shellcheck disable=SC2046
  docker run -d --name cowos-api --network cowos --restart unless-stopped \
    -p 8080:8080 --env-file "$STATE_DIR/api.env" -e ASPNETCORE_ENVIRONMENT=Staging \
    -v "$STATE_DIR/keys:/keys" \
    $(log_opts api) "$ECR_REGISTRY/cowos/api:$tag" >/dev/null
  # shellcheck disable=SC2046
  docker run -d --name cowos-worker --network cowos --restart unless-stopped \
    -p 127.0.0.1:8081:8080 --env-file "$STATE_DIR/api.env" -e ASPNETCORE_ENVIRONMENT=Staging \
    $(log_opts worker) "$ECR_REGISTRY/cowos/worker:$tag" >/dev/null
  # shellcheck disable=SC2046
  docker run -d --name cowos-renderer --network cowos --restart unless-stopped \
    $(log_opts renderer) "$ECR_REGISTRY/cowos/renderer:$tag" >/dev/null
}

healthy() {
  for _ in $(seq 1 30); do
    if curl -fsS http://127.0.0.1:8080/readyz >/dev/null \
      && curl -fsS http://127.0.0.1:8081/readyz >/dev/null \
      && docker exec cowos-renderer wget -qO- http://127.0.0.1:5180/healthz >/dev/null; then
      return 0
    fi
    sleep 2
  done
  return 1
}

echo "Deploying $COWOS_TAG (previous: ${PREVIOUS_TAG:-none})"

# Migrations run before the restart. They stay backward-compatible (NFR-AV-05), so a failure
# here leaves the previous release serving, and a rollback needs no schema change.
docker pull "$ECR_REGISTRY/cowos/api:$COWOS_TAG" >/dev/null
docker run --rm --env-file "$STATE_DIR/migrate.env" "$ECR_REGISTRY/cowos/api:$COWOS_TAG" migrate

run_release "$COWOS_TAG"
if healthy; then
  echo "$COWOS_TAG" > "$STATE_DIR/current-tag"
  docker image prune -af --filter "until=168h" >/dev/null || true
  echo "Release $COWOS_TAG is healthy"
  exit 0
fi

echo "Release $COWOS_TAG failed its health check" >&2
docker logs --tail 50 cowos-api >&2 || true
docker logs --tail 50 cowos-worker >&2 || true
if [[ -n "$PREVIOUS_TAG" ]]; then
  echo "Rolling back to $PREVIOUS_TAG" >&2
  run_release "$PREVIOUS_TAG"
  healthy && echo "Rolled back to $PREVIOUS_TAG" >&2
fi
exit 1
