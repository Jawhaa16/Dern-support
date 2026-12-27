import { api } from './api';
export const appointmentService = {
  list: () => api.get('/appointments').then(r => r.data),
  available: (date) => api.get('/appointments/available', { params:{date} }).then(r => r.data),
  schedule: (date) => api.get('/appointments/schedule', { params:{date} }).then(r => r.data),
  create: (payload) => api.post('/appointments', payload).then(r => r.data),
  confirm: (id) => api.patch(`/appointments/${id}/confirm`).then(r => r.data),
  cancel: (id) => api.patch(`/appointments/${id}/cancel`).then(r => r.data),
};
