import { apiRequest } from './client.js';

export function listUsers() {
  return apiRequest('/users');
}
