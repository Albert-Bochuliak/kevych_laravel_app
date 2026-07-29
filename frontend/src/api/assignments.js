import { apiRequest } from './client.js';

export function assignUsers(taskId, userIds) {
  return apiRequest(`/tasks/${taskId}/assign-users`, {
    method: 'POST',
    body: { user_ids: userIds },
  });
}

export function unassignUser(taskId, userId) {
  return apiRequest(`/tasks/${taskId}/assign-users/${userId}`, { method: 'DELETE' });
}
