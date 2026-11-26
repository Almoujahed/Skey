/**
 * Central API client for Skey Store frontend.
 *
 * Base URL comes from VITE_API_URL at build time (production) or falls back
 * to '/api/v1' which the dev proxy rewrites to the backend (see vite.config).
 *
 * Every response from the backend follows the envelope:
 *   { success: boolean, data?: any, meta?: any, error?: { code, message } }
 */

const API_BASE = (import.meta.env.VITE_API_URL || '/api/v1').replace(/\/$/, '');

export class ApiError extends Error {
  constructor(status, code, message) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

export function getToken() {
  return localStorage.getItem('token');
}

export function clearAuth() {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
}

/**
 * Low-level fetch wrapper. Throws ApiError on failure.
 * On 401 the token is cleared and the user is redirected to /login.
 */
export async function apiFetch(path, { method = 'GET', body, auth = true } = {}) {
  const headers = {};
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (auth) {
    const token = getToken();
    if (token) headers['Authorization'] = `Bearer ${token}`;
  }

  let res;
  try {
    res = await fetch(`${API_BASE}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch (networkErr) {
    throw new ApiError(0, 'NETWORK_ERROR', 'تعذر الاتصال بالخادم. تحقق من اتصالك بالإنترنت.');
  }

  let payload = null;
  try {
    payload = await res.json();
  } catch (parseErr) {
    payload = null;
  }

  if (!res.ok) {
    if (res.status === 401 && auth) {
      clearAuth();
      if (!window.location.pathname.startsWith('/login')) {
        window.location.href = '/login';
        return payload;
      }
    }
    const err = (payload && payload.error) || {};
    const message = err.message || (res.status === 403 ? 'غير مصرح لك بهذه العملية' : `حدث خطأ (${res.status})`);
    throw new ApiError(res.status, err.code || 'ERROR', message);
  }

  return payload;
}

/** Returns payload.data (and payload.meta via out param if needed). */
export async function apiGet(path) {
  const payload = await apiFetch(path);
  return payload ? payload.data : null;
}

export async function apiPost(path, body) {
  const payload = await apiFetch(path, { method: 'POST', body });
  return payload ? payload.data : null;
}

export async function apiPatch(path, body) {
  const payload = await apiFetch(path, { method: 'PATCH', body });
  return payload ? payload.data : null;
}

export async function apiDelete(path) {
  const payload = await apiFetch(path, { method: 'DELETE' });
  return payload ? payload.data : null;
}
