const request = async (path, options = {}) => {
  const res = await fetch(path, {
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options,
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok || body.success === false) {
    const msg = body.error?.message || `Request failed (${res.status})`;
    throw new Error(msg);
  }
  return body.data;
};

export const api = {
  get(url) { return request(url); },
  post(url, data) { return request(url, { method: 'POST', body: JSON.stringify(data) }); },
  put(url, data) { return request(url, { method: 'PUT', body: JSON.stringify(data) }); },
  patch(url, data) { return request(url, { method: 'PATCH', body: JSON.stringify(data) }); },
  del(url) { return request(url, { method: 'DELETE' }); },
};

export default api;
