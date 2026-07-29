import { apiRequest } from './client.js';

export function listProjects(search = '', page = 1) {
  const params = new URLSearchParams();
  if (search.trim()) params.set('search', search.trim());
  params.set('page', String(page));
  return apiRequest(`/projects?${params.toString()}`);
}

export function createProject(body) {
  return apiRequest('/projects', { method: 'POST', body });
}

export function updateProject(id, body) {
  return apiRequest(`/projects/${id}`, { method: 'PUT', body });
}

export function deleteProject(id) {
  return apiRequest(`/projects/${id}`, { method: 'DELETE' });
}
