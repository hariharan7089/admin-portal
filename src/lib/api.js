export const API_URL = (import.meta.env.VITE_API_URL || 'https://api.hariharank.online').replace(/\/$/, '');

const TOKEN_KEY = 'portfolio_admin_token';

export const tokenStore = {
  get() {
    try {
      const raw = JSON.parse(localStorage.getItem(TOKEN_KEY) || 'null');
      if (!raw || raw.expiresAt < Date.now()) return null;
      return raw.token;
    } catch {
      return null;
    }
  },
  set(token, expiresAt) {
    localStorage.setItem(TOKEN_KEY, JSON.stringify({ token, expiresAt }));
  },
  clear() {
    localStorage.removeItem(TOKEN_KEY);
  },
};

export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.status = status;
  }
}

let onUnauthorized = () => {};
export const setUnauthorizedHandler = (fn) => { onUnauthorized = fn; };

export async function request(path, { method = 'GET', body, headers = {}, raw = false } = {}) {
  const token = tokenStore.get();
  const init = { method, headers: { ...headers } };
  if (token) init.headers.Authorization = `Bearer ${token}`;
  if (body !== undefined) {
    if (raw) init.body = body;
    else {
      init.headers['Content-Type'] = 'application/json';
      init.body = JSON.stringify(body);
    }
  }

  let res;
  try {
    res = await fetch(`${API_URL}${path}`, init);
  } catch {
    throw new ApiError('Cannot reach the API server. Check your connection or the server status.', 0);
  }

  if (res.status === 204) return null;
  const isJson = (res.headers.get('content-type') || '').includes('application/json');
  const data = isJson ? await res.json().catch(() => null) : await res.text();

  if (!res.ok) {
    if (res.status === 401 && path !== '/api/auth/login') onUnauthorized();
    const msg = (isJson && data?.error) || (res.status === 404
      ? `Endpoint not found (${path}). Is the latest backend deployed?`
      : `Request failed (${res.status})`);
    throw new ApiError(msg, res.status);
  }
  return data;
}

export const api = {
  health: () => request('/health'),
  login: (password) => request('/api/auth/login', { method: 'POST', body: { password } }),
  me: () => request('/api/auth/me'),
  stats: () => request('/api/admin/stats'),
  portfolio: () => request('/api/portfolio'),

  getProfile: () => request('/api/profile'),
  saveProfile: (data) => request('/api/admin/profile', { method: 'PUT', body: data }),

  list: (entity) => request(`/api/admin/${entity}`),
  create: (entity, data) => request(`/api/admin/${entity}`, { method: 'POST', body: data }),
  update: (entity, id, data) => request(`/api/admin/${entity}/${id}`, { method: 'PUT', body: data }),
  remove: (entity, id) => request(`/api/admin/${entity}/${id}`, { method: 'DELETE' }),
  reorder: (entity, ids) => request(`/api/admin/${entity}/reorder`, { method: 'PUT', body: { ids } }),

  listMedia: () => request('/api/admin/media'),
  deleteMedia: (id) => request(`/api/admin/media/${id}`, { method: 'DELETE' }),
  async upload(file, { maxSize = 1600, quality = 0.86 } = {}) {
    const prepared = await compressImage(file, maxSize, quality);
    return request('/api/admin/media', {
      method: 'POST',
      raw: true,
      body: prepared,
      headers: {
        'Content-Type': prepared.type || 'application/octet-stream',
        'X-Filename': encodeURIComponent(prepared.name || file.name || 'upload'),
      },
    });
  },
};

/** Resize + re-encode large raster images in the browser so uploads stay small. */
async function compressImage(file, maxSize, quality) {
  const raster = ['image/jpeg', 'image/png', 'image/webp'];
  if (!raster.includes(file.type) || file.size < 300 * 1024) return file;
  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, maxSize / Math.max(bitmap.width, bitmap.height));
    const w = Math.round(bitmap.width * scale);
    const h = Math.round(bitmap.height * scale);
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    canvas.getContext('2d').drawImage(bitmap, 0, 0, w, h);
    const blob = await new Promise((r) => canvas.toBlob(r, 'image/webp', quality));
    if (!blob || blob.size >= file.size) return file;
    const name = (file.name || 'image').replace(/\.\w+$/, '') + '.webp';
    return new File([blob], name, { type: 'image/webp' });
  } catch {
    return file;
  }
}

export const formatBytes = (n = 0) => {
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
  return `${(n / 1024 / 1024).toFixed(1)} MB`;
};

export const formatMonth = (d) =>
  d ? new Date(d).toLocaleDateString('en-US', { month: 'short', year: 'numeric', timeZone: 'UTC' }) : '';

export const toDateInput = (d) => (d ? String(d).slice(0, 10) : '');
