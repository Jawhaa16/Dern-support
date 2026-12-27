import { api } from './api';
export const requestService = {
  list: () => api.get('/requests').then(r => r.data),
  get: (id) => api.get(`/requests/${id}`).then(r => r.data),
  create: (payload) => api.post('/requests', payload).then(r => r.data),
  update: (id,payload) => api.put(`/requests/${id}`, payload).then(r => r.data),
  cancel: (id) => api.patch(`/requests/${id}/cancel`).then(r => r.data),
  history: (id) => api.get(`/requests/${id}/history`).then(r => r.data),
};
