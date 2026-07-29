import { state } from '../state.js';
import * as api from '../api/tasks.js';
import { assignUsers as assignApi, unassignUser as unassignApi } from '../api/assignments.js';
import { showApiError } from '../ui/alerts.js';
import { renderApp } from '../ui/render.js';
import { loadTasks } from './tasks.js';

export async function assignUsers(taskId, selectedUserIds) {
  const task = state.selectedTask;
  if (!task || !selectedUserIds.length) return;

  const existing = new Set((task.assigned_users || []).map((user) => String(user.id)));
  const toAssign = selectedUserIds
    .filter((userId) => !existing.has(String(userId)))
    .map(Number);

  if (!toAssign.length) {
    state.globalInfo = 'Selected users already assigned.';
    renderApp();
    return;
  }

  state.assignLoading = true;
  renderApp();

  try {
    const result = await assignApi(taskId, toAssign);
    state.selectedTask = result.data;
    state.assignSelection = [];
    state.globalInfo = 'Users assigned.';
    await loadTasks();
  } catch (error) {
    showApiError(error);
  } finally {
    state.assignLoading = false;
    renderApp();
  }
}

export async function unassignUser(taskId, userId) {
  try {
    await unassignApi(taskId, userId);
    state.globalInfo = 'User unassigned.';
    await loadTaskDetails(taskId);
    await loadTasks();
  } catch (error) {
    showApiError(error);
    renderApp();
  }
}

async function loadTaskDetails(taskId) {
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
