import { renderApp } from './ui/render.js';
import { registerActions } from './actions.js';
import { restoreAuthState } from './modules/auth.js';
import * as auth from './modules/auth.js';
import * as projects from './modules/projects.js';
import * as tasks from './modules/tasks.js';
import * as assignments from './modules/assignments.js';

const app = document.getElementById('app');

if (!app) {
  throw new Error('Application root element #app not found.');
}

registerActions({
  login: auth.login,
  logout: auth.logout,
  loadProjects: projects.loadProjects,
  submitProjectForm: projects.submitProjectForm,
  deleteProject: projects.deleteProject,
  changeProjectPage: projects.changeProjectPage,
  loadTasks: tasks.loadTasks,
  submitTaskForm: tasks.submitTaskForm,
  deleteTask: tasks.deleteTask,
  loadTaskDetails: tasks.loadTaskDetails,
  closeTaskDetails: tasks.closeTaskDetails,
  changeTaskPage: tasks.changeTaskPage,
  assignUsers: assignments.assignUsers,
  unassignUser: assignments.unassignUser,
});

renderApp();
restoreAuthState();
