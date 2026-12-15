import { api, buildQueryString } from './http.js';

export const projectApi = {
  list: (params = {}) => api.get(`/api/projects${buildQueryString(params)}`),
  stats: () => api.get('/api/projects/stats'),
  get: (id) => api.get(`/api/projects/${id}`),
  create: (data) => api.post('/api/projects', data),
  update: (id, data) => api.put(`/api/projects/${id}`, data),
  remove: (id) => api.del(`/api/projects/${id}`),
};

export default projectApi;
