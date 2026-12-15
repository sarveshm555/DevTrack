import { api, buildQueryString } from './http.js';

export const taskApi = {
  list: (params = {}) => api.get(`/api/tasks${buildQueryString(params)}`),
  get: (id) => api.get(`/api/tasks/${id}`),
  create: (data) => api.post('/api/tasks', data),
  update: (id, data) => api.put(`/api/tasks/${id}`, data),
  updateStatus: (id, status) => api.patch(`/api/tasks/${id}/status`, { status }),
  remove: (id) => api.del(`/api/tasks/${id}`),
};

export default taskApi;
