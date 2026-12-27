import { api } from './api';
export const inventoryService = {
  list: (params) => api.get('/parts', { params }).then(r => r.data),
  lowStock: () => api.get('/parts/low-stock').then(r => r.data),
  get: (id) => api.get(`/parts/${id}`).then(r => r.data),
  create: (payload) => api.post('/parts', payload).then(r => r.data),
  update: (id,payload) => api.put(`/parts/${id}`, payload).then(r => r.data),
  receive: (id,payload) => api.post(`/parts/${id}/receive`, payload).then(r => r.data),
  adjust: (id,payload) => api.post(`/parts/${id}/adjust`, payload).then(r => r.data),
  movements: (id) => api.get(`/parts/${id}/movements`).then(r => r.data),
};
