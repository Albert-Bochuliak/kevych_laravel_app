import { apiRequest } from './client.js';

export function listTasks({ search = '', projectId = '', status = '', page = 1 } = {}) {
  const params = new URLSearchParams();
  if (search.trim()) params.set('search', search.trim());
  if (projectId) params.set('project_id', projectId);
  if (status) params.set('status', status);
  params.set('page', String(page));
  return apiRequest(`/tasks?${params.toString()}`);
}

export function getTask(id) {
  return apiRequest(`/tasks/${id}`);
}

export function createTask(body) {
  return apiRequest('/tasks', { method: 'POST', body });
}

export function updateTask(id, body) {
  return apiRequest(`/tasks/${id}`, { method: 'PUT', body });
}

export function deleteTask(id) {
  return apiRequest(`/tasks/${id}`, { method: 'DELETE' });
}
