import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1',
  headers: { 'Content-Type': 'application/json' },
});

export const isDemoToken = (token = localStorage.getItem('lms_token')) =>
  typeof token === 'string' && token.startsWith('demo-jwt-');

export const getApiErrorMessage = (error, fallback = 'Something went wrong. Please try again.') => {
  if (!error) return fallback;
  if (!error.response) {
    return 'Cannot connect to the backend server. Make sure the API is running on http://localhost:5000.';
  }
  const data = error.response.data;
  if (Array.isArray(data?.errors) && data.errors.length > 0 && data.errors[0]?.message) {
    return data.errors[0].message;
  }
  return data?.message || error.message || fallback;
};

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('lms_token');
  if (token && !isDemoToken(token)) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const token = localStorage.getItem('lms_token');
    if (error.response?.status === 401 && token && !isDemoToken(token)) {
      localStorage.removeItem('lms_token');
      localStorage.removeItem('lms_user');
    }
    return Promise.reject(error);
  }
);

export default api;