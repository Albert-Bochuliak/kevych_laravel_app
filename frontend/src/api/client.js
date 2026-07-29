import { API_BASE_URL, TOKEN_KEY } from '../config.js';
import { state } from '../state.js';
import { ApiError } from '../utils.js';

export function setToken(token) {
  state.token = token || '';
  if (state.token) {
    localStorage.setItem(TOKEN_KEY, state.token);
  } else {
    localStorage.removeItem(TOKEN_KEY);
  }
}

export async function apiRequest(path, options = {}) {
  const method = options.method || 'GET';
  const headers = { Accept: 'application/json' };

  if (options.body) {
    headers['Content-Type'] = 'application/json';
  }

  if (state.token) {
    headers.Authorization = `Bearer ${state.token}`;
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    method,
    headers,
    body: options.body ? JSON.stringify(options.body) : undefined,
  });

  const contentType = response.headers.get('content-type') || '';
  const payload = contentType.includes('application/json') ? await response.json() : null;

  if (!response.ok) {
    if (response.status === 401) {
      setToken('');
      state.user = null;
      throw new ApiError(401, 'Unauthenticated.');
    }

    const message = payload?.error?.message || payload?.message || 'Request failed.';
    const details = payload?.error?.details || {};
    throw new ApiError(response.status, message, details);
  }

  return payload;
}
