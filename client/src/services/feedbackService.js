import { api } from './api';
export const feedbackService = {
  list: () => api.get('/feedback').then(r => r.data),
  submit: (payload) => api.post('/feedback', payload).then(r => r.data),
  summary: () => api.get('/feedback/summary').then(r => r.data),
};
