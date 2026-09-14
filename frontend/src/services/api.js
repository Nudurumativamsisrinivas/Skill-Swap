import axios from 'axios';

const rawUrl = import.meta.env.VITE_API_URL || '';
const cleanUrl = rawUrl.endsWith('/') ? rawUrl.slice(0, -1) : rawUrl;
const API_BASE_URL = `${cleanUrl}/api/v1`;

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 15000,
});

// Request Interceptor: Attach JWT Token if present in localStorage
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('skillswap_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Helper to transform user-facing timeout error message
const formatErrorMessage = (msg) => {
  if (typeof msg === 'string') {
    const lower = msg.toLowerCase();
    if (lower.includes('time limit exceeded') || (lower.includes('timeout') && lower.includes('exceeded'))) {
      return 'Something went wrong. Please try again.';
    }
  }
  return msg;
};

// Response Interceptor: Global Exception & Token Expired Handler
api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    if (error.response) {
      if (error.response.status === 401) {
        localStorage.removeItem('skillswap_token');
        localStorage.removeItem('skillswap_user');
      }
      const errData = error.response.data;
      if (errData && typeof errData === 'object') {
        const rawMessage = errData.message || 'An unexpected server error occurred';
        return Promise.reject({ ...errData, message: formatErrorMessage(rawMessage) });
      }
      return Promise.reject({ message: formatErrorMessage(errData) || 'An unexpected server error occurred' });
    }
    let msg = error.message;
    if (error.code === 'ECONNABORTED' || (msg && (msg.toLowerCase().includes('time limit exceeded') || (msg.toLowerCase().includes('timeout') && msg.toLowerCase().includes('exceeded'))))) {
      msg = 'Something went wrong. Please try again.';
    }
    return Promise.reject({ message: formatErrorMessage(msg) || 'Network connectivity issue' });
  }
);

export default api;
