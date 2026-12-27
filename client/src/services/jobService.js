import { api } from './api';
export const jobService = {
  list: () => api.get('/jobs').then(r => r.data),
  myJobs: () => api.get('/jobs/my-jobs').then(r => r.data),
  get: (id) => api.get(`/jobs/${id}`).then(r => r.data),
  create: (payload) => api.post('/jobs', payload).then(r => r.data),
  assign: (id,technicianId) => api.patch(`/jobs/${id}/assign`, { technicianId }).then(r => r.data),
  priority: (id,priority) => api.patch(`/jobs/${id}/priority`, { priority }).then(r => r.data),
  status: (id,status) => api.patch(`/jobs/${id}/status`, { status }).then(r => r.data),
  diagnosis: (id,payload) => api.post(`/jobs/${id}/diagnosis`, payload).then(r => r.data),
  complete: (id) => api.patch(`/jobs/${id}/complete`).then(r => r.data),
};
