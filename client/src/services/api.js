import axios from 'axios';

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  const csrfCookie = document.cookie.split('; ').find((row) => row.startsWith('csrfToken='));
  if (csrfCookie && ['post','put','patch','delete'].includes(config.method?.toLowerCase())) {
    config.headers['X-CSRF-Token'] = decodeURIComponent(csrfCookie.split('=')[1]);
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => Promise.reject(error.response?.data || { success:false, message:'Unable to reach the server' }),
);
