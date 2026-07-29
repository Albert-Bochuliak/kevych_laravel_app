import { state } from '../state.js';
import { login as loginApi, logout as logoutApi, fetchCurrentUser } from '../api/auth.js';
import { showApiError } from '../ui/alerts.js';
import { setToken } from '../api/client.js';
import { loadProjects } from './projects.js';
import { loadTasks } from './tasks.js';
import { loadUsers } from './users.js';
import { renderApp } from '../ui/render.js';

export async function login(email, password) {
  state.authLoading = true;
  state.globalError = '';
  renderApp();

  try {
    await loginApi(email, password);
    state.globalInfo = 'Logged in successfully.';
    await Promise.all([loadProjects(), loadTasks(), loadUsers()]);
  } catch (error) {
    showApiError(error);
  } finally {
    state.authLoading = false;
    renderApp();
  }
}

export async function logout() {
  try {
    await logoutApi();
  } catch (error) {
    if (!(error?.status === 401)) {
      showApiError(error);
    }
  } finally {
    setToken('');
    state.user = null;
    state.projectSearch = '';
    state.projectsPage = 1;
    state.taskSearch = '';
    state.taskProjectId = '';
    state.taskStatus = '';
    state.tasksPage = 1;
    state.projects = [];
    state.tasks = [];
    state.users = [];
    state.selectedTask = null;
    state.selectedTaskId = '';
    state.globalInfo = 'Logged out.';
    renderApp();
  }
}

export async function restoreAuthState() {
  if (!state.token) {
    renderApp();
    return;
  }

  try {
    await fetchCurrentUser();
    await Promise.all([loadProjects(), loadTasks(), loadUsers()]);
  } catch (error) {
    if (!(error?.status === 401)) {
      showApiError(error);
    }
  } finally {
    renderApp();
  }
}
