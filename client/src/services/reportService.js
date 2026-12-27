import { api } from './api';
export const reportService = {
  dashboard: (params) => api.get('/reports/dashboard', { params }).then(r => r.data),
  requests: (params) => api.get('/reports/requests', { params }).then(r => r.data),
  commonIssues: (params) => api.get('/reports/common-issues', { params }).then(r => r.data),
  repairTime: (params) => api.get('/reports/repair-time', { params }).then(r => r.data),
  satisfaction: (params) => api.get('/reports/satisfaction', { params }).then(r => r.data),
  locations: (params) => api.get('/reports/locations', { params }).then(r => r.data),
  technicians: (params) => api.get('/reports/technicians', { params }).then(r => r.data),
  inventory: () => api.get('/reports/inventory').then(r => r.data),
  knowledgeBase: () => api.get('/reports/knowledge-base').then(r => r.data),
};
