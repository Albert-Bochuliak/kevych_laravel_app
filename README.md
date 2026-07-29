# Task Management App

## Quick start

1. Copy environment variables:

```bash
cp .env.example .env
```

2. Build and run containers:

```bash
docker compose up -d --build
```

3. Run migrations and seed default users:

```bash
docker compose exec -T backend php artisan migrate --seed
```

4. Open:

- Backend: http://localhost:8000
- Frontend: http://localhost:5173
- MySQL: localhost:3306

## Default users

- Admin: `admin@example.com` / `Admin123!`
- Test: `test@example.com` / `password`

## Useful commands

```bash
make docker-up
make docker-down
make logs
make verify
```

## Backend quality checks

```bash
docker compose exec -T backend vendor/bin/phpcs --standard=PSR12 app routes tests
docker compose exec -T backend vendor/bin/phpmd app,routes,tests text cleancode,codesize,controversial,design,naming,unusedcode
```

## Full backend tests

```bash
docker compose exec -T backend php artisan test
```

## Clean Docker start

```bash
docker compose down -v --remove-orphans
docker compose up -d --build
docker compose ps
```

## API docs

- Short API documentation: `docs/api.md`
