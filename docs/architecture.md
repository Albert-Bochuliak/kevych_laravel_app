# Task Management App Architecture

## Scope
- Backend: Laravel REST API.
- Frontend: minimal web client that consumes API.
- Database: MySQL with Eloquent ORM.
- Deployment: Docker Compose (`backend`, `frontend`, `db`).

## Backend architecture
- HTTP layer: routes + controllers.
- Validation layer: Form Requests.
- Authorization layer: Policies/Gates.
- Presentation layer: API Resources.
- Domain model: Eloquent models and relationships.

## API domains
- Authentication: register, login, logout, current user.
- Projects: CRUD, search, pagination, ownership checks.
- Tasks: CRUD, filters (`project_id`, `status`), ownership checks.
- Assignments: assign/unassign users to task via pivot table.

## Database schema

### users
- `id` bigint PK
- `name` string
- `email` unique
- `password` string
- framework auth/session fields

### projects
- `id` bigint PK
- `name` string
- `description` text nullable
- `owner_id` FK -> `users.id`
- timestamps
- indexes: `owner_id`, `name`

### tasks
- `id` bigint PK
- `project_id` FK -> `projects.id`
- `title` string
- `description` text nullable
- `status` enum(`pending`,`in_progress`,`completed`) default `pending`
- `created_by` FK -> `users.id`
- timestamps
- indexes: `project_id`, `status`, `created_by`

### task_user
- `task_id` FK -> `tasks.id`
- `user_id` FK -> `users.id`
- timestamps
- composite unique: (`task_id`, `user_id`)

## Ownership rules (high-level)
- Project owner manages own project.
- Task operations require access to related project.
- Assignment is allowed only for users with access to the project.

## Assumptions for current phase
- For 1-day scope, one owner per project (`owner_id`).
- If project is deleted, related tasks and task-user assignments are deleted by cascade.
- If user is deleted, owned projects and created tasks are deleted by cascade.
