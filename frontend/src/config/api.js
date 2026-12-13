/**
 * Central API client for Skey Store frontend.
 *
 * Base URL comes from VITE_API_URL at build time (production) or falls back
 * to '/api/v1' which the dev proxy rewrites to the backend (see vite.config).
 *
 * Every response from the backend follows the envelope:
 *   { success: boolean, data?: any, meta?: any, error?: { code, message } }
 *
 * Session continuity: access tokens expire after 15m. On a 401 (non-auth
 * endpoints), a single-flight silent refresh via POST /auth/refresh renews
 * the pair and retries the original request once — no screen cut to /login
 * while the refresh session is still valid.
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

export function getRefreshToken() {
  return localStorage.getItem('refreshToken');
}

export function setTokens({ token, refreshToken }) {
  if (token) localStorage.setItem('token', token);
  if (refreshToken) localStorage.setItem('refreshToken', refreshToken);
}

export function clearAuth() {
  localStorage.removeItem('token');
  localStorage.removeItem('refreshToken');
  localStorage.removeItem('user');
}

const AUTH_PATHS = ['/auth/login', '/auth/register', '/auth/refresh', '/auth/logout'];
let refreshInFlight = null;
let loginRedirectScheduled = false;

const redirectToLogin = () => {
  if (loginRedirectScheduled) return;
  loginRedirectScheduled = true;
  clearAuth();
  if (!window.location.pathname.startsWith('/login')) {
    window.location.href = '/login';
  }
};

const performFetch = async (path, { method, body, token }) => {
  const headers = {};
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (token) headers['Authorization'] = `Bearer ${token}`;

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
  return { res, payload };
};

const refreshSession = () => {
  if (refreshInFlight) return refreshInFlight;
  refreshInFlight = (async () => {
    const refreshToken = getRefreshToken();
    if (!refreshToken) return null;
    try {
      const { res, payload } = await performFetch('/auth/refresh', {
        method: 'POST',
        body: { refreshToken },
      });
      if (!res.ok || !payload?.data?.token) return null;
      setTokens(payload.data);
      return payload.data.token;
    } catch {
      return null;
    } finally {
      refreshInFlight = null;
    }
  })();
  return refreshInFlight;
};

/**
 * Low-level fetch wrapper. Throws ApiError on failure.
 * Silently refreshes an expired access token once on 401 before falling back
 * to the login screen only when the refresh session itself is invalid.
 */
export async function apiFetch(path, { method = 'GET', body, auth = true, _retried = false } = {}) {
  const isAuthEndpoint = AUTH_PATHS.some((p) => path.startsWith(p));
  let { res, payload } = await performFetch(path, {
    method,
    body,
    token: auth ? getToken() : null,
  });

  if (res.status === 401 && auth && !isAuthEndpoint && !_retried) {
    const newToken = await refreshSession();
    if (newToken) {
      ({ res, payload } = await performFetch(path, { method, body, token: newToken, _retried: true }));
    }
  }

  if (!res.ok) {
    if (res.status === 401 && auth && !isAuthEndpoint) {
      redirectToLogin();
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
