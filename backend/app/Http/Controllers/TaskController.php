<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreTaskRequest;
use App\Http\Requests\TaskAssignmentRequest;
use App\Http\Requests\UpdateTaskRequest;
use App\Http\Resources\TaskResource;
use App\Models\Project;
use App\Models\Task;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Http\Response;

class TaskController extends Controller
{
    public function index(): AnonymousResourceCollection
    {
        $this->authorize('viewAny', Task::class);

        $search = request()->string('search')->toString();
        $projectId = request()->integer('project_id');
        $status = request()->string('status')->toString();

        $tasks = Task::query()
            ->with(['assignees:id,name,email'])
            ->where(function ($query) {
                $query->whereHas('project', fn ($q) => $q->where('owner_id', auth()->id()))
                    ->orWhereHas('assignees', fn ($q) => $q->where('users.id', auth()->id()));
            })
            ->when($search !== '', function ($query) use ($search) {
                $query->where(function ($q) use ($search) {
                    $q->where('title', 'like', "%{$search}%")
                        ->orWhere('description', 'like', "%{$search}%");
                });
            })
            ->when($projectId > 0, fn ($query) => $query->where('project_id', $projectId))
            ->when($status !== '', fn ($query) => $query->where('status', $status))
            ->latest()
            ->paginate(10)
            ->withQueryString();

        return TaskResource::collection($tasks);
    }

    public function store(StoreTaskRequest $request): JsonResponse
    {
        $project = Project::query()->findOrFail($request->integer('project_id'));
        abort_unless($project->owner_id === auth()->id(), 403);

        $this->authorize('create', Task::class);

        $task = Task::create([
            'project_id' => $project->id,
            'title' => $request->string('title')->toString(),
            'description' => $request->input('description'),
            'status' => $request->input('status', 'pending'),
            'created_by' => auth()->id(),
        ]);

        return (new TaskResource($task->load('assignees:id,name,email')))
            ->response()
            ->setStatusCode(201);
    }

    public function show(Task $task): TaskResource
    {
        $task->load('project');
        $this->authorize('view', $task);

        return new TaskResource($task->load('assignees:id,name,email'));
    }

    public function update(UpdateTaskRequest $request, Task $task): TaskResource
    {
        $task->load('project');
        $this->authorize('update', $task);

        if ($request->has('project_id')) {
            $project = Project::query()->findOrFail($request->integer('project_id'));
            abort_unless($project->owner_id === auth()->id(), 403);
        }

        $task->update($request->validated());

        return new TaskResource($task->fresh()->load('assignees:id,name,email'));
    }

    public function destroy(Task $task): Response
    {
        $task->load('project');
        $this->authorize('delete', $task);

        $task->delete();

        return response()->noContent();
    }

    public function assignUsers(TaskAssignmentRequest $request, Task $task): TaskResource
    {
        $task->load('project');
        $this->authorize('update', $task);

        $task->assignees()->syncWithoutDetaching($request->validated('user_ids'));

        return new TaskResource($task->fresh()->load('assignees:id,name,email'));
    }

    public function unassignUser(Task $task, int $userId): Response
    {
        $task->load('project');
        $this->authorize('update', $task);

        $task->assignees()->detach($userId);

        return response()->noContent();
    }
}
