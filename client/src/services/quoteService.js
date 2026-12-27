import { api } from './api';
export const quoteService = {
  list: () => api.get('/quotes').then(r => r.data),
  get: (id) => api.get(`/quotes/${id}`).then(r => r.data),
  forRequest: (requestId) => api.get(`/quotes/request/${requestId}`).then(r => r.data),
  create: (payload) => api.post('/quotes', payload).then(r => r.data),
  update: (id,payload) => api.put(`/quotes/${id}`, payload).then(r => r.data),
  send: (id) => api.post(`/quotes/${id}/send`).then(r => r.data),
  approve: (id) => api.post(`/quotes/${id}/approve`).then(r => r.data),
  reject: (id) => api.post(`/quotes/${id}/reject`).then(r => r.data),
};
