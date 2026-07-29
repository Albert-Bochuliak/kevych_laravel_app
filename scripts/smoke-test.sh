#!/usr/bin/env bash
set -euo pipefail

API_BASE_URL="${API_BASE_URL:-http://localhost:${BACKEND_PORT:-8000}/api}"
EMAIL="smoke.$(date +%s).$RANDOM@example.com"
PASSWORD="Password123!"
PROJECT_ID=""
TASK_ID=""
TOKEN=""

cleanup() {
  if [ -n "${TOKEN:-}" ] && [ -n "${TASK_ID:-}" ]; then
    curl -sS -o /dev/null -X DELETE "${API_BASE_URL}/tasks/${TASK_ID}" \
      -H "Accept: application/json" \
      -H "Authorization: Bearer ${TOKEN}" || true
  fi

  if [ -n "${TOKEN:-}" ] && [ -n "${PROJECT_ID:-}" ]; then
    curl -sS -o /dev/null -X DELETE "${API_BASE_URL}/projects/${PROJECT_ID}" \
      -H "Accept: application/json" \
      -H "Authorization: Bearer ${TOKEN}" || true
  fi
}
trap cleanup EXIT

extract_json() {
  local key_path="$1"
  docker compose exec -T backend php -r '
    $data = json_decode(stream_get_contents(STDIN), true);
    if (!is_array($data)) {
      exit(1);
    }

    $path = explode(".", $argv[1]);
    $value = $data;
    foreach ($path as $segment) {
      if (!is_array($value) || !array_key_exists($segment, $value)) {
        exit(1);
      }
      $value = $value[$segment];
    }

    if ($value === null || $value === "") {
      exit(1);
    }

    echo $value;
  ' "$key_path"
}

expect_status() {
  local got="$1"
  local expected="$2"
  local step="$3"

  if [ "$got" != "$expected" ]; then
    echo "[smoke] ${step} failed: expected ${expected}, got ${got}" >&2
    exit 1
  fi
}

echo "[smoke] Checking backend availability"
BACKEND_STATUS=$(curl -sS -o /dev/null -w "%{http_code}" "${API_BASE_URL}/auth/me" -H "Accept: application/json")
expect_status "$BACKEND_STATUS" "401" "backend availability"

echo "[smoke] Registering test user"
REGISTER_RESPONSE=$(curl -sS -w "\n%{http_code}" -X POST "${API_BASE_URL}/auth/register" \
  -H "Accept: application/json" \
  -H "Content-Type: application/json" \
  -d "{\"name\":\"Smoke User\",\"email\":\"${EMAIL}\",\"password\":\"${PASSWORD}\",\"password_confirmation\":\"${PASSWORD}\"}")
REGISTER_STATUS=$(printf "%s" "$REGISTER_RESPONSE" | tail -n1)
REGISTER_BODY=$(printf "%s" "$REGISTER_RESPONSE" | sed '$d')
expect_status "$REGISTER_STATUS" "201" "register"

TOKEN=$(printf "%s" "$REGISTER_BODY" | extract_json "token")
if [ -z "$TOKEN" ]; then
  echo "[smoke] Failed to get access token" >&2
  exit 1
fi

echo "[smoke] Accessing protected endpoint"
ME_STATUS=$(curl -sS -o /dev/null -w "%{http_code}" "${API_BASE_URL}/auth/me" \
  -H "Accept: application/json" \
  -H "Authorization: Bearer ${TOKEN}")
expect_status "$ME_STATUS" "200" "auth me"

echo "[smoke] Creating project"
PROJECT_RESPONSE=$(curl -sS -w "\n%{http_code}" -X POST "${API_BASE_URL}/projects" \
  -H "Accept: application/json" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer ${TOKEN}" \
  -d '{"name":"Smoke Project","description":"Smoke"}')
PROJECT_STATUS=$(printf "%s" "$PROJECT_RESPONSE" | tail -n1)
PROJECT_BODY=$(printf "%s" "$PROJECT_RESPONSE" | sed '$d')
expect_status "$PROJECT_STATUS" "201" "project create"
PROJECT_ID=$(printf "%s" "$PROJECT_BODY" | extract_json "data.id")

echo "[smoke] Creating task"
TASK_RESPONSE=$(curl -sS -w "\n%{http_code}" -X POST "${API_BASE_URL}/tasks" \
  -H "Accept: application/json" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer ${TOKEN}" \
  -d "{\"project_id\":${PROJECT_ID},\"title\":\"Smoke Task\",\"description\":\"Smoke\",\"status\":\"pending\"}")
TASK_STATUS=$(printf "%s" "$TASK_RESPONSE" | tail -n1)
TASK_BODY=$(printf "%s" "$TASK_RESPONSE" | sed '$d')
expect_status "$TASK_STATUS" "201" "task create"
TASK_ID=$(printf "%s" "$TASK_BODY" | extract_json "data.id")

echo "[smoke] Fetching projects"
PROJECTS_STATUS=$(curl -sS -o /dev/null -w "%{http_code}" "${API_BASE_URL}/projects" \
  -H "Accept: application/json" \
  -H "Authorization: Bearer ${TOKEN}")
expect_status "$PROJECTS_STATUS" "200" "projects list"

echo "[smoke] Fetching tasks"
TASKS_STATUS=$(curl -sS -o /dev/null -w "%{http_code}" "${API_BASE_URL}/tasks" \
  -H "Accept: application/json" \
  -H "Authorization: Bearer ${TOKEN}")
expect_status "$TASKS_STATUS" "200" "tasks list"

echo "[smoke] SUCCESS: API smoke tests passed"
