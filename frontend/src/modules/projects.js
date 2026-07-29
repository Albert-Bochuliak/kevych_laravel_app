import { state } from '../state.js';
import * as api from '../api/projects.js';
import { showApiError } from '../ui/alerts.js';
import { renderApp } from '../ui/render.js';
import { loadTasks } from './tasks.js';

export async function loadProjects() {
  state.projectsLoading = true;
  renderApp();

  try {
    const result = await api.listProjects(state.projectSearch, state.projectsPage);
    state.projects = result.data || [];
    state.projectsMeta = result.meta || null;
  } catch (error) {
    showApiError(error);
  } finally {
    state.projectsLoading = false;
    renderApp();
  }
}

export async function submitProjectForm() {
  state.projectFormLoading = true;
  state.projectFormErrors = {};
  state.globalError = '';
  renderApp();

  try {
    const isEdit = Boolean(state.projectForm.id);
    const body = {
      name: state.projectForm.name,
      description: state.projectForm.description,
    };

    if (isEdit) {
      await api.updateProject(state.projectForm.id, body);
    } else {
      await api.createProject(body);
    }

    state.projectForm = { id: '', name: '', description: '' };
    state.globalInfo = isEdit ? 'Project updated.' : 'Project created.';
    await loadProjects();
    await loadTasks();
  } catch (error) {
    if (error?.status === 422) {
      state.projectFormErrors = error.details || {};
    }
    showApiError(error);
  } finally {
    state.projectFormLoading = false;
    renderApp();
  }
}

export async function deleteProject(projectId) {
  if (!confirm('Delete this project?')) return;

  try {
    await api.deleteProject(projectId);
    state.globalInfo = 'Project deleted.';
    await loadProjects();
    await loadTasks();
  } catch (error) {
    showApiError(error);
    renderApp();
  }
}

export function changeProjectPage(delta) {
  const current = state.projectsMeta?.current_page || 1;
  const last = state.projectsMeta?.last_page || 1;
  const next = current + delta;

  if (next < 1 || next > last) return;

  state.projectsPage = next;
  loadProjects();
}
