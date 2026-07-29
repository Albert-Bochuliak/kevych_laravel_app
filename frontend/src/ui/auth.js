import { state } from '../state.js';
import { escapeHtml } from '../utils.js';
import { getActions } from '../actions.js';

export function renderLogin(container) {
  container.innerHTML = `
    <main class="container auth">
      <section class="card">
        <h1>Task Management App</h1>
        <p class="muted">Login to continue</p>
        ${state.globalError ? `<p class="error" role="alert">${escapeHtml(state.globalError)}</p>` : ''}
        <form id="login-form" novalidate>
          <label for="email">Email</label>
          <input id="email" name="email" type="email" required autocomplete="email" />

          <label for="password">Password</label>
          <input id="password" name="password" type="password" required autocomplete="current-password" />

          <button type="submit" ${state.authLoading ? 'disabled' : ''}>
            ${state.authLoading ? 'Signing in...' : 'Login'}
          </button>
        </form>
      </section>
    </main>
  `;

  const form = container.querySelector('#login-form');
  form?.addEventListener('submit', (event) => {
    event.preventDefault();
    if (state.authLoading) return;

    const formData = new FormData(form);
    const { login } = getActions();
    login(String(formData.get('email') || ''), String(formData.get('password') || ''));
  });
}
