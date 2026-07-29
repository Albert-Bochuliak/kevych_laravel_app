import { state } from '../state.js';
import * as api from '../api/tasks.js';
import { showApiError } from '../ui/alerts.js';
import { renderApp } from '../ui/render.js';

export async function loadTasks() {
  state.tasksLoading = true;
  renderApp();

  try {
    const result = await api.listTasks({
      search: state.taskSearch,
      projectId: state.taskProjectId,
      status: state.taskStatus,
      page: state.tasksPage,
    });

    state.tasks = result.data || [];
    state.tasksMeta = result.meta || null;

    if (state.selectedTaskId) {
      const exists = state.tasks.find((task) => String(task.id) === String(state.selectedTaskId));
      if (exists) {
        state.selectedTask = exists;
      }
    }
  } catch (error) {
    showApiError(error);
  } finally {
    state.tasksLoading = false;
    renderApp();
  }
}

export async function submitTaskForm() {
  state.taskFormLoading = true;
  state.taskFormErrors = {};
  state.globalError = '';
  renderApp();

  try {
    const isEdit = Boolean(state.taskForm.id);
    const body = {
      project_id: Number(state.taskForm.project_id),
      title: state.taskForm.title,
      description: state.taskForm.description,
      status: state.taskForm.status,
    };

    if (isEdit) {
      await api.updateTask(state.taskForm.id, body);
    } else {
      await api.createTask(body);
    }

    state.taskForm = { id: '', project_id: '', title: '', description: '', status: 'pending' };
    state.globalInfo = isEdit ? 'Task updated.' : 'Task created.';
    await loadTasks();
  } catch (error) {
    if (error?.status === 422) {
      state.taskFormErrors = error.details || {};
    }
    showApiError(error);
  } finally {
    state.taskFormLoading = false;
    renderApp();
  }
}

export async function deleteTask(taskId) {
  if (!confirm('Delete this task?')) return;

  try {
    await api.deleteTask(taskId);
    if (String(state.selectedTaskId) === String(taskId)) {
      state.selectedTaskId = '';
      state.selectedTask = null;
    }
    state.globalInfo = 'Task deleted.';
    await loadTasks();
  } catch (error) {
    showApiError(error);
    renderApp();
  }
}

export async function loadTaskDetails(taskId) {
  state.selectedTaskId = String(taskId);
  state.selectedTask = null;
  renderApp();

  try {
    const result = await api.getTask(taskId);
    state.selectedTask = result.data;
  } catch (error) {
    showApiError(error);
  } finally {
    renderApp();
  }
}

export function changeTaskPage(delta) {
  const current = state.tasksMeta?.current_page || 1;
  const last = state.tasksMeta?.last_page || 1;
  const next = current + delta;

  if (next < 1 || next > last) return;

  state.tasksPage = next;
  loadTasks();
}

export function closeTaskDetails() {
  state.selectedTaskId = '';
  state.selectedTask = null;
  renderApp();
}
