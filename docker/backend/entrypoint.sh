#!/usr/bin/env sh
set -eu

cd /var/www/html

if [ ! -f artisan ]; then
  composer create-project laravel/laravel .
fi

if [ ! -f .env ]; then
  cp .env.example .env
fi

set_env() {
  key="$1"
  value="$2"

  if grep -q "^${key}=" .env; then
    sed -i "s#^${key}=.*#${key}=${value}#" .env
  else
    printf '\n%s=%s\n' "$key" "$value" >> .env
  fi
}

set_env DB_CONNECTION mysql
set_env DB_HOST db
set_env DB_PORT 3306
set_env DB_DATABASE "${DB_DATABASE:-task_management}"
set_env DB_USERNAME "${DB_USERNAME:-task_user}"
set_env DB_PASSWORD "${DB_PASSWORD:-task_password}"
set_env SESSION_DRIVER file

php artisan key:generate --force
php artisan config:clear

exec php artisan serve --host=0.0.0.0 --port=8000
