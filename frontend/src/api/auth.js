import { apiRequest, setToken } from './client.js';
import { state } from '../state.js';

export async function login(email, password) {
  const result = await apiRequest('/auth/login', {
    method: 'POST',
    body: { email, password },
  });

  setToken(result.token);
  state.user = result.user;
  return result;
}

export async function logout() {
  await apiRequest('/auth/logout', { method: 'POST' });
}

export async function fetchCurrentUser() {
  const result = await apiRequest('/auth/me');
  state.user = result.user;
  return result;
}
