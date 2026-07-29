#!/usr/bin/env bash
set -euo pipefail

echo "[verify] Validating docker compose config"
docker compose config >/dev/null

echo "[verify] Building Docker images"
docker compose build

echo "[verify] Starting services (db, backend, frontend)"
docker compose up -d db backend frontend

echo "[verify] Waiting for MySQL readiness"
for i in {1..40}; do
  if docker compose exec -T db mysqladmin ping -h localhost -u"${MYSQL_USER:-task_user}" -p"${MYSQL_PASSWORD:-task_password}" --silent >/dev/null 2>&1; then
    break
  fi

  if [ "$i" -eq 40 ]; then
    echo "[verify] MySQL is not ready" >&2
    exit 1
  fi

  sleep 2
done

echo "[verify] Checking container status"
docker compose ps
for service in db backend frontend; do
  if ! docker compose ps --status running "$service" >/dev/null 2>&1; then
    echo "[verify] Service '$service' is not running" >&2
    exit 1
  fi
done

echo "[verify] Running migrations"
docker compose exec -T backend php artisan migrate --force

echo "[verify] Running seeders"
docker compose exec -T backend php artisan db:seed --force

echo "[verify] Running backend tests"
docker compose exec -T backend php artisan test

echo "[verify] Running PHPCS"
docker compose exec -T backend vendor/bin/phpcs --standard=PSR12 app routes

echo "[verify] Running PHPMD"
docker compose exec -T backend vendor/bin/phpmd app,routes text codesize

echo "[verify] Running frontend build"
docker compose exec -T frontend npm run build

echo "[verify] Running API smoke tests"
./scripts/smoke-test.sh

echo "[verify] SUCCESS: all verification checks passed"
