import { state } from '../state.js';
import { escapeHtml, statusLabel } from '../utils.js';
import { getActions } from '../actions.js';

export function renderDashboard(container) {
  const projectRows = state.projects
    .map(
      (project) => `
      <tr>
        <td>${escapeHtml(project.name)}</td>
        <td>${escapeHtml(project.description || '-')}</td>
        <td class="actions">
          <button type="button" data-project-edit="${project.id}">Edit</button>
          <button type="button" data-project-delete="${project.id}">Delete</button>
        </td>
      </tr>
    `,
    )
    .join('');

  const taskRows = state.tasks
    .map(
      (task) => `
      <tr>
        <td>${escapeHtml(task.title)}</td>
        <td>${escapeHtml(statusLabel(task.status))}</td>
        <td>${escapeHtml(String(task.project_id))}</td>
        <td class="actions">
          <button type="button" data-task-view="${task.id}">Details</button>
          <button type="button" data-task-edit="${task.id}">Edit</button>
          <button type="button" data-task-delete="${task.id}">Delete</button>
        </td>
      </tr>
    `,
    )
    .join('');

  const taskModal = state.selectedTask ? `<div id="task-modal" class="modal" style="display: flex">${renderTaskDetails(state.selectedTask)}</div>` : '';

  container.innerHTML = `
    <main class="container">
      <header class="topbar card">
        <div>
          <h1>Task Management</h1>
          <p class="muted">Signed in as ${escapeHtml(state.user?.email || '')}</p>
        </div>
        <button id="logout-btn" type="button">Logout</button>
      </header>

      ${state.globalInfo ? `<p class="info" role="status">${escapeHtml(state.globalInfo)}</p>` : ''}
      ${state.globalError ? `<p class="error" role="alert">${escapeHtml(state.globalError)}</p>` : ''}

      <section class="grid">
        <section class="card">
          <h2>Projects</h2>
          <form id="project-search-form" class="inline-form">
            <label for="project-search">Search</label>
            <input id="project-search" name="search" type="text" value="${escapeHtml(state.projectSearch)}" />
            <button type="submit">Apply</button>
          </form>

          <form id="project-form" class="stack-form">
            <input type="hidden" name="id" value="${escapeHtml(state.projectForm.id)}" />
            <label for="project-name">Name</label>
            <input id="project-name" name="name" value="${escapeHtml(state.projectForm.name)}" required />
            ${state.projectFormErrors.name ? `<small class="error">${escapeHtml(state.projectFormErrors.name[0])}</small>` : ''}

            <label for="project-description">Description</label>
            <textarea id="project-description" name="description">${escapeHtml(state.projectForm.description)}</textarea>
            ${state.projectFormErrors.description ? `<small class="error">${escapeHtml(state.projectFormErrors.description[0])}</small>` : ''}

            <div class="actions">
              <button type="submit" ${state.projectFormLoading ? 'disabled' : ''}>${state.projectFormLoading ? 'Saving...' : state.projectForm.id ? 'Update Project' : 'Create Project'}</button>
              ${state.projectForm.id ? '<button type="button" id="project-cancel">Cancel</button>' : ''}
            </div>
          </form>

          ${state.projectsLoading ? '<p class="muted">Loading projects...</p>' : ''}
          ${!state.projectsLoading && !state.projects.length ? '<p class="muted">No projects found.</p>' : ''}
          ${state.projects.length ? `<table><thead><tr><th>Name</th><th>Description</th><th>Actions</th></tr></thead><tbody>${projectRows}</tbody></table>` : ''}

          <div class="pager">
            <button type="button" id="projects-prev" ${state.projectsMeta?.current_page <= 1 ? 'disabled' : ''}>Prev</button>
            <span>Page ${state.projectsMeta?.current_page || 1} / ${state.projectsMeta?.last_page || 1}</span>
            <button type="button" id="projects-next" ${state.projectsMeta?.current_page >= (state.projectsMeta?.last_page || 1) ? 'disabled' : ''}>Next</button>
          </div>
        </section>

        <section class="card">
          <h2>Tasks</h2>
          <form id="task-filter-form" class="stack-form">
            <label for="task-search">Search</label>
            <input id="task-search" name="search" type="text" value="${escapeHtml(state.taskSearch)}" />

            <label for="task-project-filter">Project</label>
            <select id="task-project-filter" name="project_id">
              <option value="">All projects</option>
              ${state.projects.map((project) => `<option value="${project.id}" ${String(state.taskProjectId) === String(project.id) ? 'selected' : ''}>${escapeHtml(project.name)}</option>`).join('')}
            </select>

            <label for="task-status-filter">Status</label>
            <select id="task-status-filter" name="status">
              <option value="">All statuses</option>
              <option value="pending" ${state.taskStatus === 'pending' ? 'selected' : ''}>Pending</option>
              <option value="in_progress" ${state.taskStatus === 'in_progress' ? 'selected' : ''}>In Progress</option>
              <option value="completed" ${state.taskStatus === 'completed' ? 'selected' : ''}>Completed</option>
            </select>

            <button type="submit">Apply Filters</button>
          </form>

          <form id="task-form" class="stack-form">
            <input type="hidden" name="id" value="${escapeHtml(state.taskForm.id)}" />

            <label for="task-project">Project</label>
            <select id="task-project" name="project_id" required>
              <option value="">Select project</option>
              ${state.projects.map((project) => `<option value="${project.id}" ${String(state.taskForm.project_id) === String(project.id) ? 'selected' : ''}>${escapeHtml(project.name)}</option>`).join('')}
            </select>
            ${state.taskFormErrors.project_id ? `<small class="error">${escapeHtml(state.taskFormErrors.project_id[0])}</small>` : ''}

            <label for="task-title">Title</label>
            <input id="task-title" name="title" value="${escapeHtml(state.taskForm.title)}" required />
            ${state.taskFormErrors.title ? `<small class="error">${escapeHtml(state.taskFormErrors.title[0])}</small>` : ''}

            <label for="task-description">Description</label>
            <textarea id="task-description" name="description">${escapeHtml(state.taskForm.description)}</textarea>

            <label for="task-status">Status</label>
            <select id="task-status" name="status">
              <option value="pending" ${state.taskForm.status === 'pending' ? 'selected' : ''}>Pending</option>
              <option value="in_progress" ${state.taskForm.status === 'in_progress' ? 'selected' : ''}>In Progress</option>
              <option value="completed" ${state.taskForm.status === 'completed' ? 'selected' : ''}>Completed</option>
            </select>
            ${state.taskFormErrors.status ? `<small class="error">${escapeHtml(state.taskFormErrors.status[0])}</small>` : ''}

            <div class="actions">
              <button type="submit" ${state.taskFormLoading ? 'disabled' : ''}>${state.taskFormLoading ? 'Saving...' : state.taskForm.id ? 'Update Task' : 'Create Task'}</button>
              ${state.taskForm.id ? '<button type="button" id="task-cancel">Cancel</button>' : ''}
            </div>
          </form>

          ${state.tasksLoading ? '<p class="muted">Loading tasks...</p>' : ''}
          ${!state.tasksLoading && !state.tasks.length ? '<p class="muted">No tasks found.</p>' : ''}
          ${state.tasks.length ? `<table><thead><tr><th>Title</th><th>Status</th><th>Project</th><th>Actions</th></tr></thead><tbody>${taskRows}</tbody></table>` : ''}

          <div class="pager">
            <button type="button" id="tasks-prev" ${state.tasksMeta?.current_page <= 1 ? 'disabled' : ''}>Prev</button>
            <span>Page ${state.tasksMeta?.current_page || 1} / ${state.tasksMeta?.last_page || 1}</span>
            <button type="button" id="tasks-next" ${state.tasksMeta?.current_page >= (state.tasksMeta?.last_page || 1) ? 'disabled' : ''}>Next</button>
          </div>
        </section>
      </section>

      ${taskModal}
    </main>
  `;

  bindDashboardEvents(container);
}

function renderTaskDetails(task) {
  return `
    <section class="card modal-content task-details" role="dialog" aria-modal="true">
      <div class="modal-header">
        <h3>Task Details</h3>
        <button type="button" id="task-modal-close" class="modal-close" aria-label="Close">×</button>
      </div>
      <p><strong>Title:</strong> ${escapeHtml(task.title)}</p>
      <p><strong>Status:</strong> ${escapeHtml(statusLabel(task.status))}</p>
      <p><strong>Description:</strong> ${escapeHtml(task.description || '-')}</p>

      <h4>Assigned Users</h4>
      ${(task.assigned_users || []).length
        ? `<ul class="assigned-list">${task.assigned_users
            .map(
              (user) => `<li>
                  <span>${escapeHtml(user.name)} (${escapeHtml(user.email)})</span>
                  <button type="button" data-task-unassign="${task.id}" data-user-id="${user.id}">Unassign</button>
                </li>`,
            )
            .join('')}</ul>`
        : '<p class="muted">No assigned users.</p>'}

      <form id="assign-form" class="assign-form">
        <label for="assign-users">Assign users</label>
        <select id="assign-users" name="assign_users" multiple size="5">
          ${state.users
            .map((user) => {
              const already = (task.assigned_users || []).some((a) => String(a.id) === String(user.id));
              return `<option value="${user.id}" ${already ? 'disabled' : ''}>${escapeHtml(user.name)} (${escapeHtml(user.email)})${already ? ' - assigned' : ''}</option>`;
            })
            .join('')}
        </select>
        <button type="submit" ${state.assignLoading ? 'disabled' : ''}>${state.assignLoading ? 'Assigning...' : 'Assign selected users'}</button>
      </form>
    </section>
  `;
}

function bindDashboardEvents(container) {
  const {
    logout,
    loadProjects,
    submitProjectForm,
    deleteProject,
    changeProjectPage,
    loadTasks,
    submitTaskForm,
    deleteTask,
    loadTaskDetails,
    closeTaskDetails,
    changeTaskPage,
    assignUsers,
    unassignUser,
  } = getActions();

  container.querySelector('#logout-btn')?.addEventListener('click', logout);

  container.querySelector('#project-search-form')?.addEventListener('submit', (event) => {
    event.preventDefault();
    state.projectSearch = new FormData(event.currentTarget).get('search')?.toString() || '';
    state.projectsPage = 1;
    loadProjects();
  });

  container.querySelector('#project-form')?.addEventListener('submit', (event) => {
    event.preventDefault();
    if (state.projectFormLoading) return;
    const formData = new FormData(event.currentTarget);
    state.projectForm = {
      id: String(formData.get('id') || ''),
      name: String(formData.get('name') || ''),
      description: String(formData.get('description') || ''),
    };
    submitProjectForm();
  });

  container.querySelector('#project-cancel')?.addEventListener('click', () => {
    state.projectForm = { id: '', name: '', description: '' };
    state.projectFormErrors = {};
    renderDashboard(container);
  });

  container.querySelector('#projects-prev')?.addEventListener('click', () => changeProjectPage(-1));
  container.querySelector('#projects-next')?.addEventListener('click', () => changeProjectPage(1));

  container.querySelectorAll('[data-project-edit]').forEach((button) => {
    button.addEventListener('click', () => {
      const project = state.projects.find((item) => String(item.id) === button.dataset.projectEdit);
      if (!project) return;
      state.projectForm = {
        id: String(project.id),
        name: project.name,
        description: project.description || '',
      };
      state.projectFormErrors = {};
      renderDashboard(container);
    });
  });

  container.querySelectorAll('[data-project-delete]').forEach((button) => {
    button.addEventListener('click', () => deleteProject(button.dataset.projectDelete));
  });

  container.querySelector('#task-filter-form')?.addEventListener('submit', (event) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    state.taskSearch = String(formData.get('search') || '');
    state.taskProjectId = String(formData.get('project_id') || '');
    state.taskStatus = String(formData.get('status') || '');
    state.tasksPage = 1;
    loadTasks();
  });

  container.querySelector('#task-form')?.addEventListener('submit', (event) => {
    event.preventDefault();
    if (state.taskFormLoading) return;
    const formData = new FormData(event.currentTarget);
    state.taskForm = {
      id: String(formData.get('id') || ''),
      project_id: String(formData.get('project_id') || ''),
      title: String(formData.get('title') || ''),
      description: String(formData.get('description') || ''),
      status: String(formData.get('status') || 'pending'),
    };
    submitTaskForm();
  });

  container.querySelector('#task-cancel')?.addEventListener('click', () => {
    state.taskForm = { id: '', project_id: '', title: '', description: '', status: 'pending' };
    state.taskFormErrors = {};
    renderDashboard(container);
  });

  container.querySelector('#tasks-prev')?.addEventListener('click', () => changeTaskPage(-1));
  container.querySelector('#tasks-next')?.addEventListener('click', () => changeTaskPage(1));

  container.querySelectorAll('[data-task-view]').forEach((button) => {
    button.addEventListener('click', () => loadTaskDetails(button.dataset.taskView));
  });

  container.querySelector('#task-modal')?.addEventListener('click', (event) => {
    if (event.target === event.currentTarget) {
      closeTaskDetails();
    }
  });

  container.querySelector('#task-modal-close')?.addEventListener('click', closeTaskDetails);

  container.querySelectorAll('[data-task-edit]').forEach((button) => {
    button.addEventListener('click', () => {
      const task = state.tasks.find((item) => String(item.id) === button.dataset.taskEdit);
      if (!task) return;
      state.taskForm = {
        id: String(task.id),
        project_id: String(task.project_id),
        title: task.title,
        description: task.description || '',
        status: task.status,
      };
      state.taskFormErrors = {};
      renderDashboard(container);
    });
  });

  container.querySelectorAll('[data-task-delete]').forEach((button) => {
    button.addEventListener('click', () => deleteTask(button.dataset.taskDelete));
  });

  container.querySelector('#assign-form')?.addEventListener('submit', (event) => {
    event.preventDefault();
    const selected = Array.from(container.querySelector('#assign-users')?.selectedOptions || []).map((option) => option.value);
    state.assignSelection = selected;
    assignUsers(state.selectedTask.id, selected);
  });

  container.querySelectorAll('[data-task-unassign]').forEach((button) => {
    button.addEventListener('click', () => {
      unassignUser(button.dataset.taskUnassign, button.dataset.userId);
    });
  });
}
