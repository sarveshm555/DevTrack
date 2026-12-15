const API_BASE_URL = (import.meta.env.VITE_API_URL || '').trim().replace(/\/+$/, '');

export const buildQueryString = (params = {}) => {
  const entries = Object.entries(params).filter(
    ([, value]) => value !== undefined && value !== null && value !== ''
  );
  if (entries.length === 0) return '';
  return `?${new URLSearchParams(entries).toString()}`;
};

const request = async (path, options = {}) => {
  const url = `${API_BASE_URL}${path}`;
  let res;
  try {
    res = await fetch(url, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...(options.headers || {}),
      },
    });
  } catch {
    throw new Error('Unable to reach the server. Please verify the API is running.');
  }

  const body = await res.json().catch(() => ({}));
  if (!res.ok || body.success === false) {
    const msg = body.error?.message || `Request failed (${res.status})`;
    throw new Error(msg);
  }
  return body.data;
};

export const api = {
  get(url) {
    return request(url);
  },
  post(url, data) {
    return request(url, { method: 'POST', body: JSON.stringify(data) });
  },
  put(url, data) {
    return request(url, { method: 'PUT', body: JSON.stringify(data) });
  },
  patch(url, data) {
    return request(url, { method: 'PATCH', body: JSON.stringify(data) });
  },
  del(url) {
    return request(url, { method: 'DELETE' });
  },
};

export default api;
