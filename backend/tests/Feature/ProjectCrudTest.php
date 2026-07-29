<?php

namespace Tests\Feature;

use App\Models\Project;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class ProjectCrudTest extends TestCase
{
    use RefreshDatabase;

    public function test_guest_cannot_access_projects_endpoints(): void
    {
        $response = $this->getJson('/api/projects');

        $response->assertStatus(401);
    }

    public function test_user_can_create_project(): void
    {
        $user = User::factory()->create();
        Sanctum::actingAs($user);

        $response = $this->postJson('/api/projects', [
            'name' => 'Alpha',
            'description' => 'First project',
        ]);

        $response
            ->assertStatus(201)
            ->assertJsonPath('data.name', 'Alpha')
            ->assertJsonPath('data.owner_id', $user->id);

        $this->assertDatabaseHas('projects', [
            'name' => 'Alpha',
            'owner_id' => $user->id,
        ]);
    }

    public function test_validation_error_on_create_project(): void
    {
        $user = User::factory()->create();
        Sanctum::actingAs($user);

        $response = $this->postJson('/api/projects', [
            'description' => 'Missing name',
        ]);

        $response->assertStatus(422);
    }

    public function test_user_sees_only_own_projects_and_can_search_with_pagination(): void
    {
        $user = User::factory()->create();
        $otherUser = User::factory()->create();

        Project::factory()->count(11)->create([
            'owner_id' => $user->id,
            'name' => 'Common project',
        ]);

        Project::factory()->create([
            'owner_id' => $user->id,
            'name' => 'Searchable token',
        ]);

        Project::factory()->create([
            'owner_id' => $otherUser->id,
            'name' => 'Searchable token',
        ]);

        Sanctum::actingAs($user);

        $response = $this->getJson('/api/projects?search=Searchable');

        $response
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.owner_id', $user->id)
            ->assertJsonStructure(['meta', 'links']);

        $pageResponse = $this->getJson('/api/projects');
        $pageResponse
            ->assertOk()
            ->assertJsonCount(10, 'data')
            ->assertJsonPath('meta.per_page', 10);
    }

    public function test_user_cannot_view_other_users_project(): void
    {
        $user = User::factory()->create();
        $project = Project::factory()->create();
        Sanctum::actingAs($user);

        $response = $this->getJson("/api/projects/{$project->id}");

        $response->assertStatus(403);
    }

    public function test_user_can_update_own_project(): void
    {
        $user = User::factory()->create();
        $project = Project::factory()->create([
            'owner_id' => $user->id,
            'name' => 'Old',
        ]);

        Sanctum::actingAs($user);

        $response = $this->putJson("/api/projects/{$project->id}", [
            'name' => 'Updated',
        ]);

        $response
            ->assertOk()
            ->assertJsonPath('data.name', 'Updated');

        $this->assertDatabaseHas('projects', [
            'id' => $project->id,
            'name' => 'Updated',
        ]);
    }

    public function test_user_can_delete_own_project(): void
    {
        $user = User::factory()->create();
        $project = Project::factory()->create([
            'owner_id' => $user->id,
        ]);

        Sanctum::actingAs($user);

        $response = $this->deleteJson("/api/projects/{$project->id}");

        $response->assertNoContent();
        $this->assertDatabaseMissing('projects', ['id' => $project->id]);
    }
}
