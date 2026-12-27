import { api } from './api';
export const articleService = {
  list: (params) => api.get('/articles', { params }).then(r => r.data),
  get: (id) => api.get(`/articles/${id}`).then(r => r.data),
  feedback: (id,isHelpful) => api.post(`/articles/${id}/feedback`, { isHelpful }).then(r => r.data),
};
