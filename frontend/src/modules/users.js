import { state } from '../state.js';
import { listUsers } from '../api/users.js';
import { showApiError } from '../ui/alerts.js';
import { renderApp } from '../ui/render.js';

export async function loadUsers() {
  state.usersLoading = true;
  renderApp();

  try {
    const result = await listUsers();
    state.users = result.data || [];
  } catch (error) {
    showApiError(error);
  } finally {
    state.usersLoading = false;
    renderApp();
  }
}
