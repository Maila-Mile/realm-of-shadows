// In development the Vite proxy handles /api, so the base is empty.
// After deploying, VITE_API_URL points at the Express server.
const BASE = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');

async function request(path, { method = 'GET', body, token } = {}) {
  let res;
  try {
    res = await fetch(`${BASE}/api${path}`, {
      method,
      headers: {
        ...(body ? { 'Content-Type': 'application/json' } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error('Cannot reach the server. Check your connection and try again.');
  }

  let data = null;
  try {
    data = await res.json();
  } catch {
    /* empty body */
  }

  if (!res.ok) {
    const err = new Error(data?.message || `Request failed (${res.status}).`);
    err.status = res.status;
    throw err;
  }
  return data;
}

export const api = {
  list: (params = {}) => {
    const clean = Object.fromEntries(Object.entries(params).filter(([, v]) => v));
    const qs = new URLSearchParams(clean).toString();
    return request(`/characters${qs ? `?${qs}` : ''}`);
  },
  get: (id) => request(`/characters/${id}`),
  random: () => request('/characters/random'),
  create: (data, token) => request('/characters', { method: 'POST', body: data, token }),
  update: (id, data, token) => request(`/characters/${id}`, { method: 'PUT', body: data, token }),
  remove: (id, token) => request(`/characters/${id}`, { method: 'DELETE', token }),
  login: (username, password) =>
    request('/auth/login', { method: 'POST', body: { username, password } }),
};
