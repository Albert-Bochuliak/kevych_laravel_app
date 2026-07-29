<?php

namespace Tests\Feature;

use App\Models\Project;
use App\Models\Task;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class TaskCrudAssignmentTest extends TestCase
{
    use RefreshDatabase;

    public function test_guest_gets_401_for_tasks_endpoints(): void
    {
        $task = Task::factory()->create();

        $this->getJson('/api/tasks')->assertStatus(401);
        $this->postJson('/api/tasks', [])->assertStatus(401);
        $this->postJson("/api/tasks/{$task->id}/assign-users", [])->assertStatus(401);
    }

    public function test_owner_can_create_view_update_delete_task(): void
    {
        $owner = User::factory()->create();
        $project = Project::factory()->create(['owner_id' => $owner->id]);
        Sanctum::actingAs($owner);

        $create = $this->postJson('/api/tasks', [
            'project_id' => $project->id,
            'title' => 'My Task',
            'description' => 'Desc',
            'status' => 'pending',
        ]);

        $create->assertStatus(201)->assertJsonPath('data.title', 'My Task');
        $taskId = $create->json('data.id');

        $this->getJson("/api/tasks/{$taskId}")
            ->assertOk()
            ->assertJsonPath('data.project_id', $project->id);

        $this->putJson("/api/tasks/{$taskId}", [
            'title' => 'Updated Task',
            'status' => 'in_progress',
        ])->assertOk()->assertJsonPath('data.status', 'in_progress');

        $this->deleteJson("/api/tasks/{$taskId}")->assertNoContent();
        $this->assertDatabaseMissing('tasks', ['id' => $taskId]);
    }

    public function test_foreign_user_gets_403(): void
    {
        $owner = User::factory()->create();
        $other = User::factory()->create();
        $project = Project::factory()->create(['owner_id' => $owner->id]);
        $task = Task::factory()->create([
            'project_id' => $project->id,
            'created_by' => $owner->id,
        ]);

        Sanctum::actingAs($other);

        $this->getJson("/api/tasks/{$task->id}")->assertStatus(403);
    }

    public function test_non_existing_task_or_project_returns_404(): void
    {
        $user = User::factory()->create();
        Sanctum::actingAs($user);

        $this->getJson('/api/tasks/999999')->assertStatus(404);

        $this->postJson('/api/tasks', [
            'project_id' => 999999,
            'title' => 'Task',
        ])->assertStatus(404);
    }

    public function test_invalid_data_returns_422(): void
    {
        $owner = User::factory()->create();
        $project = Project::factory()->create(['owner_id' => $owner->id]);
        $task = Task::factory()->create([
            'project_id' => $project->id,
            'created_by' => $owner->id,
        ]);

        Sanctum::actingAs($owner);

        $this->postJson('/api/tasks', [
            'project_id' => $project->id,
            'title' => '',
            'status' => 'bad_status',
        ])->assertStatus(422);

        $this->postJson("/api/tasks/{$task->id}/assign-users", [
            'user_ids' => [999999],
        ])->assertStatus(422);
    }

    public function test_search_filter_and_pagination_work(): void
    {
        $owner = User::factory()->create();
        $projectA = Project::factory()->create(['owner_id' => $owner->id]);
        $projectB = Project::factory()->create(['owner_id' => $owner->id]);

        Task::factory()->count(10)->create([
            'project_id' => $projectA->id,
            'created_by' => $owner->id,
            'status' => 'pending',
            'title' => 'Common Task',
        ]);

        Task::factory()->create([
            'project_id' => $projectA->id,
            'created_by' => $owner->id,
            'status' => 'completed',
            'title' => 'Search token',
        ]);

        Task::factory()->create([
            'project_id' => $projectB->id,
            'created_by' => $owner->id,
            'status' => 'in_progress',
            'title' => 'Other project task',
        ]);

        Sanctum::actingAs($owner);

        $this->getJson('/api/tasks?search=Search token')
            ->assertOk()
            ->assertJsonCount(1, 'data');

        $this->getJson('/api/tasks?project_id='.$projectB->id)
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.project_id', $projectB->id);

        $this->getJson('/api/tasks?status=completed')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.status', 'completed');

        $this->getJson('/api/tasks')
            ->assertOk()
            ->assertJsonCount(10, 'data')
            ->assertJsonPath('meta.per_page', 10);
    }

    public function test_can_assign_one_or_many_users_and_return_assigned_users(): void
    {
        $owner = User::factory()->create();
        $assigneeA = User::factory()->create();
        $assigneeB = User::factory()->create();

        $project = Project::factory()->create(['owner_id' => $owner->id]);
        $task = Task::factory()->create([
            'project_id' => $project->id,
            'created_by' => $owner->id,
        ]);

        Sanctum::actingAs($owner);

        $this->postJson("/api/tasks/{$task->id}/assign-users", [
            'user_ids' => [$assigneeA->id],
        ])->assertOk()->assertJsonCount(1, 'data.assigned_users');

        $this->postJson("/api/tasks/{$task->id}/assign-users", [
            'user_ids' => [$assigneeA->id, $assigneeB->id],
        ])->assertOk()->assertJsonCount(2, 'data.assigned_users');
    }

    public function test_duplicate_assignment_does_not_create_duplicate_pivot_rows(): void
    {
        $owner = User::factory()->create();
        $assignee = User::factory()->create();

        $project = Project::factory()->create(['owner_id' => $owner->id]);
        $task = Task::factory()->create([
            'project_id' => $project->id,
            'created_by' => $owner->id,
        ]);

        Sanctum::actingAs($owner);

        $this->postJson("/api/tasks/{$task->id}/assign-users", [
            'user_ids' => [$assignee->id],
        ])->assertOk();

        $this->postJson("/api/tasks/{$task->id}/assign-users", [
            'user_ids' => [$assignee->id],
        ])->assertOk();

        $this->assertDatabaseCount('task_user', 1);
    }

    public function test_user_can_be_unassigned_from_task(): void
    {
        $owner = User::factory()->create();
        $assignee = User::factory()->create();

        $project = Project::factory()->create(['owner_id' => $owner->id]);
        $task = Task::factory()->create([
            'project_id' => $project->id,
            'created_by' => $owner->id,
        ]);
        $task->assignees()->attach($assignee->id);

        Sanctum::actingAs($owner);

        $this->deleteJson("/api/tasks/{$task->id}/assign-users/{$assignee->id}")
            ->assertNoContent();

        $this->assertDatabaseMissing('task_user', [
            'task_id' => $task->id,
            'user_id' => $assignee->id,
        ]);
    }
}
