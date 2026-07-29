# API Quick Reference

Base URL: `http://localhost:8000/api`

Auth: Bearer token via header `Authorization: Bearer <token>`.

## Authentication

- `POST /auth/register`
- `POST /auth/login`
- `GET /auth/me`
- `POST /auth/logout`

## Projects

- `GET /projects` — list, query: `search`, `page`
- `POST /projects` — create
- `GET /projects/{id}` — details
- `PUT /projects/{id}` — update
- `DELETE /projects/{id}` — delete

## Tasks

- `GET /tasks` — list, query: `search`, `project_id`, `status`, `page`
- `POST /tasks` — create
- `GET /tasks/{id}` — details
- `PUT /tasks/{id}` — update
- `DELETE /tasks/{id}` — delete

## Assignments

- `POST /tasks/{id}/assign-users` — body: `{ "user_ids": [1,2] }`
- `DELETE /tasks/{id}/assign-users/{userId}` — unassign single user

## Users

- `GET /users` — list, query: `search`, `page`

## Unified error format

API errors return JSON in shape:

```json
{
  "error": {
    "code": 422,
    "message": "Validation failed.",
    "details": {
      "field": ["message"]
    }
  }
}
```

Status codes used by API: `401`, `403`, `404`, `422`, `500`.
