const API_BASE_URL = (
  import.meta.env?.VITE_API_BASE_URL || 'http://localhost:5000'
).replace(/\/+$/, '');

const AUTH_TOKEN_KEY = 'edumanage_auth_token';

export function getStoredToken() {
  try {
    return window.sessionStorage.getItem(AUTH_TOKEN_KEY) || '';
  } catch {
    return '';
  }
}

export function setStoredToken(token) {
  try {
    if (token) {
      window.sessionStorage.setItem(AUTH_TOKEN_KEY, token);
    } else {
      window.sessionStorage.removeItem(AUTH_TOKEN_KEY);
    }
  } catch {
    // Ignore sessionStorage availability errors
  }
}

export async function loginUser({ email, password }) {
  let response;
  try {
    response = await fetch(`${API_BASE_URL}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
  } catch {
    throw new Error(
      `Unable to connect to the backend server at ${API_BASE_URL}. Please ensure the Express server is running.`
    );
  }

  let payload = null;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }

  if (!response.ok) {
    throw new Error(payload?.message || 'Sign in failed. Please check your credentials.');
  }

  setStoredToken(payload.token);
  return payload;
}

export async function fetchCurrentUser() {
  const token = getStoredToken();
  if (!token) {
    return null;
  }

  let response;
  try {
    response = await fetch(`${API_BASE_URL}/api/auth/me`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
  } catch {
    throw new Error(`Unable to connect to the backend server at ${API_BASE_URL}.`);
  }

  if (response.status === 401) {
    setStoredToken('');
    return null;
  }

  const payload = await response.json();
  if (!response.ok) {
    throw new Error(payload?.message || 'Failed to verify user session.');
  }

  return payload.user;
}

export function logoutUser() {
  setStoredToken('');
}
