import { api } from './api';
export const notificationService = {
  list: () => api.get('/notifications').then(r => r.data),
  read: (id) => api.patch(`/notifications/${id}/read`).then(r => r.data),
  readAll: () => api.patch('/notifications/read-all').then(r => r.data),
};
