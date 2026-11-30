#!/bin/bash
# Deploys one release to the app server (08 §15). CI sends this script through SSM Run Command
# with COWOS_TAG set to the release's git SHA. It pulls the ARM64 images, restarts the
# containers, checks their health and goes back to the previous release if the check fails.
set -euo pipefail

: "${COWOS_TAG:?COWOS_TAG is not set}"
# shellcheck disable=SC1091
source /etc/cowos/env

SERVICES=(api renderer)
STATE_DIR=/var/lib/cowos
mkdir -p "$STATE_DIR"
PREVIOUS_TAG=$(cat "$STATE_DIR/current-tag" 2>/dev/null || true)

aws ecr get-login-password --region "$AWS_REGION" \
  | docker login --username AWS --password-stdin "$ECR_REGISTRY" >/dev/null

# Database credentials come from the RDS-managed secret and live only in a root-only file.
# Sprint 0 connects as the RDS master user; the app role without BYPASSRLS replaces it when
# the first migrations land (08 §5.2).
secret=$(aws secretsmanager get-secret-value --region "$AWS_REGION" --secret-id "$DB_SECRET_ARN" \
  --query SecretString --output text)
db_user=$(jq -r .username <<<"$secret")
db_password=$(jq -r .password <<<"$secret")
umask 077
printf 'ConnectionStrings__Cowos=Host=%s;Port=%s;Database=%s;Username=%s;Password=%s;SSL Mode=Require\n' \
  "$DB_HOST" "$DB_PORT" "$DB_NAME" "$db_user" "$db_password" > "$STATE_DIR/api.env"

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
  for svc in "${SERVICES[@]}"; do
    docker rm -f "cowos-$svc" >/dev/null 2>&1 || true
  done
  # shellcheck disable=SC2046
  docker run -d --name cowos-api --network cowos --restart unless-stopped \
    -p 8080:8080 --env-file "$STATE_DIR/api.env" -e ASPNETCORE_ENVIRONMENT=Staging \
    $(log_opts api) "$ECR_REGISTRY/cowos/api:$tag" >/dev/null
  # shellcheck disable=SC2046
  docker run -d --name cowos-renderer --network cowos --restart unless-stopped \
    $(log_opts renderer) "$ECR_REGISTRY/cowos/renderer:$tag" >/dev/null
}

healthy() {
  for _ in $(seq 1 30); do
    if curl -fsS http://127.0.0.1:8080/readyz >/dev/null \
      && docker exec cowos-renderer wget -qO- http://127.0.0.1:5180/healthz >/dev/null; then
      return 0
    fi
    sleep 2
  done
  return 1
}

echo "Deploying $COWOS_TAG (previous: ${PREVIOUS_TAG:-none})"
run_release "$COWOS_TAG"
if healthy; then
  echo "$COWOS_TAG" > "$STATE_DIR/current-tag"
  docker image prune -af --filter "until=168h" >/dev/null || true
  echo "Release $COWOS_TAG is healthy"
  exit 0
fi

echo "Release $COWOS_TAG failed its health check" >&2
docker logs --tail 50 cowos-api >&2 || true
if [[ -n "$PREVIOUS_TAG" ]]; then
  echo "Rolling back to $PREVIOUS_TAG" >&2
  run_release "$PREVIOUS_TAG"
  healthy && echo "Rolled back to $PREVIOUS_TAG" >&2
fi
exit 1
