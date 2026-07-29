.PHONY: up down build migrate seed test lint frontend-build smoke verify

up:
	docker compose up -d

down:
	docker compose down

build:
	docker compose build

migrate:
	docker compose exec -T backend php artisan migrate --force

seed:
	docker compose exec -T backend php artisan db:seed --force

test:
	docker compose exec -T backend php artisan test

lint:
	docker compose exec -T backend vendor/bin/phpcs --standard=PSR12 app routes
	docker compose exec -T backend vendor/bin/phpmd app,routes text codesize

frontend-build:
	docker compose exec -T frontend npm run build

smoke:
	./scripts/smoke-test.sh

verify:
	./scripts/verify.sh
