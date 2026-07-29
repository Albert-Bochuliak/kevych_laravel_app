import { ApiError } from '../utils.js';
import { state } from '../state.js';

export function showApiError(error) {
  if (!(error instanceof ApiError)) {
    state.globalError = 'Unexpected error. Try again.';
    return;
  }

  if (error.status === 403) state.globalError = 'You do not have access to this action.';
  else if (error.status === 404) state.globalError = 'Requested resource was not found.';
  else if (error.status === 422) {
    state.globalError = Object.keys(error.details || {}).length
      ? 'Please fix validation errors.'
      : (error.message || 'Please fix validation errors.');
  } else if (error.status >= 500) state.globalError = 'Server error. Please try later.';
  else state.globalError = error.message;
}

export function clearMessages() {
  state.globalError = '';
  state.globalInfo = '';
}
