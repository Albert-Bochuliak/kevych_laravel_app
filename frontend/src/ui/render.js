import { state } from '../state.js';
import { renderLogin } from './auth.js';
import { renderDashboard } from './dashboard.js';

const app = document.getElementById('app');

export function renderApp() {
  if (!state.token) {
    renderLogin(app);
    return;
  }

  renderDashboard(app);
}
