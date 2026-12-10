import axios from 'axios';
import { STORAGE_KEYS } from '../constants/storage.constant';
import { SECURITY_HEADERS, SECURITY_MODE_EVENT } from '../constants/security.constant';

export const API_BASE_URL =
  import.meta.env.VITE_API_URL ||
  (import.meta.env.DEV ? 'http://localhost:5000/api/v1' : '/api/v1');

const axiosClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true,
});

// The server tells every response which security mode the system is running in
// (the mode is controlled by the admin). Broadcast changes so the UI stays in sync.
const syncSecurityMode = (headers) => {
  const mode = headers?.[SECURITY_HEADERS.MODE];
  if (mode) {
    window.dispatchEvent(new CustomEvent(SECURITY_MODE_EVENT, { detail: mode }));
  }
};

// Request Interceptor: Injects Auth token and the anti-CSRF header (sent by the real app on every call)
axiosClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem(STORAGE_KEYS.TOKEN);

    if (token) {
      config.headers['Authorization'] = `Bearer ${token}`;
    }

    config.headers[SECURITY_HEADERS.CSRF] = 'XMLHttpRequest';

    return config;
  },
  (error) => Promise.reject(error)
);

// Response Interceptor: Normalizes responses and handles standardized error shapes
axiosClient.interceptors.response.use(
  (response) => {
    syncSecurityMode(response.headers);
    // If standard ApiResponse wrapper is returned, pass response.data
    return response.data;
  },
  (error) => {
    syncSecurityMode(error.response?.headers);
    const customError = {
      message: error.response?.data?.message || error.message || 'Đã có lỗi mạng xảy ra',
      statusCode: error.response?.status || 500,
      errors: error.response?.data?.errors || null,
      raw: error.response?.data || null,
    };
    return Promise.reject(customError);
  }
);

export default axiosClient;
