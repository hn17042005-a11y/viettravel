import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || (import.meta.env.DEV ? 'http://localhost:5000/api' : '/api'),
  withCredentials: true
});

// Interceptor to automatically add Auth token and Security Mode header
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('travel_token');
  const securityMode = localStorage.getItem('security_mode') || 'vulnerable';

  if (token) {
    config.headers['Authorization'] = `Bearer ${token}`;
  }

  // Security mode header (vulnerable vs secure)
  config.headers['X-Security-Mode'] = securityMode;

  // Anti-CSRF header applied in secure mode
  if (securityMode === 'secure') {
    config.headers['X-Requested-With'] = 'XMLHttpRequest';
  }

  return config;
}, (error) => {
  return Promise.reject(error);
});

export default api;
