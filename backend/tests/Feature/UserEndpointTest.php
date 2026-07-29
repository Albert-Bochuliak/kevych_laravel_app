<?php

namespace Tests\Feature;

use App\Models\Project;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Route;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class UserEndpointTest extends TestCase
{
    use RefreshDatabase;

    public function test_guest_gets_401_on_users_list(): void
    {
        $this->getJson('/api/users')
            ->assertStatus(401)
            ->assertJsonPath('error.code', 401)
            ->assertJsonPath('error.message', 'Unauthenticated.');
    }

    public function test_users_list_returns_safe_fields_only(): void
    {
        $authUser = User::factory()->create();
        User::factory()->create();

        Sanctum::actingAs($authUser);

        $response = $this->getJson('/api/users');

        $response
            ->assertOk()
            ->assertJsonStructure(['data', 'links', 'meta'])
            ->assertJsonStructure([
                'data' => [
                    '*' => ['id', 'name', 'email'],
                ],
            ]);

        $first = $response->json('data.0');

        $this->assertArrayNotHasKey('password', $first);
        $this->assertArrayNotHasKey('remember_token', $first);
        $this->assertArrayNotHasKey('tokens', $first);
    }

    public function test_users_search_works_by_name_or_email(): void
    {
        $authUser = User::factory()->create();
        User::factory()->create(['name' => 'Alice Search', 'email' => 'alice@example.com']);
        User::factory()->create(['name' => 'Bob Normal', 'email' => 'bob@example.com']);

        Sanctum::actingAs($authUser);

        $this->getJson('/api/users?search=Alice')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.name', 'Alice Search');

        $this->getJson('/api/users?search=bob@example.com')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.email', 'bob@example.com');
    }

    public function test_users_pagination_works(): void
    {
        $authUser = User::factory()->create();
        User::factory()->count(12)->create();

        Sanctum::actingAs($authUser);

        $this->getJson('/api/users')
            ->assertOk()
            ->assertJsonCount(10, 'data')
            ->assertJsonPath('meta.per_page', 10);
    }

    public function test_unified_403_response_format(): void
    {
        $user = User::factory()->create();
        $otherOwner = User::factory()->create();
        $project = Project::factory()->create(['owner_id' => $otherOwner->id]);

        Sanctum::actingAs($user);

        $this->getJson("/api/projects/{$project->id}")
            ->assertStatus(403)
            ->assertJsonPath('error.code', 403)
            ->assertJsonPath('error.message', 'Forbidden.');
    }

    public function test_unified_404_response_format(): void
    {
        $user = User::factory()->create();
        Sanctum::actingAs($user);

        $this->getJson('/api/tasks/999999')
            ->assertStatus(404)
            ->assertJsonPath('error.code', 404)
            ->assertJsonPath('error.message', 'Resource not found.');
    }

    public function test_unified_422_response_format(): void
    {
        $user = User::factory()->create();
        Sanctum::actingAs($user);

        $this->postJson('/api/projects', [
            'description' => 'missing required name',
        ])
            ->assertStatus(422)
            ->assertJsonPath('error.code', 422)
            ->assertJsonPath('error.message', 'Validation failed.')
            ->assertJsonStructure([
                'error' => [
                    'code',
                    'message',
                    'details',
                ],
            ]);
    }

    public function test_unified_500_response_format(): void
    {
        Route::middleware('auth:sanctum')->get('/api/test-force-500', function (): void {
            throw new \RuntimeException('forced error');
        });

        $user = User::factory()->create();
        Sanctum::actingAs($user);

        $this->getJson('/api/test-force-500')
            ->assertStatus(500)
            ->assertJsonPath('error.code', 500)
            ->assertJsonPath('error.message', 'Server error.');
    }
}
