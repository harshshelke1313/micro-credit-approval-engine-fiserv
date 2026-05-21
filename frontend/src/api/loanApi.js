import axios from 'axios';
import { refreshAccessToken } from './authApi';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' },
});

// Attach Bearer token to every request
apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('mcae_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Handle 401 — try refresh token, then redirect to login
let isRefreshing = false;
let failedQueue = [];

const processQueue = (error, token = null) => {
  failedQueue.forEach(({ resolve, reject }) => error ? reject(error) : resolve(token));
  failedQueue = [];
};

apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    if (error.response?.status === 401 && !originalRequest._retry) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        }).then((token) => {
          originalRequest.headers.Authorization = `Bearer ${token}`;
          return apiClient(originalRequest);
        });
      }
      originalRequest._retry = true;
      isRefreshing = true;
      try {
        const data = await refreshAccessToken();
        const newToken = data.accessToken;
        localStorage.setItem('mcae_token', newToken);
        processQueue(null, newToken);
        originalRequest.headers.Authorization = `Bearer ${newToken}`;
        return apiClient(originalRequest);
      } catch (refreshErr) {
        processQueue(refreshErr, null);
        localStorage.removeItem('mcae_token');
        window.location.href = '/login';
        return Promise.reject(refreshErr);
      } finally {
        isRefreshing = false;
      }
    }
    if (import.meta.env.DEV) {
      console.error('[API Error]', error.response?.status, error.message);
    }
    return Promise.reject(error);
  }
);

// ── Loan API ─────────────────────────────────────────────────────────────────

export const evaluateLoan = async (payload) => {
  const { data } = await apiClient.post('/api/loan/evaluate', payload);
  return data;
};

export const getLoanHistory = async () => {
  const { data } = await apiClient.get('/api/loan/history');
  return data;
};

export const getPortfolioStats = async () => {
  const { data } = await apiClient.get('/api/loan/portfolio/stats');
  return data;
};

export const getPDFReportUrl = (applicantId) =>
  `${API_BASE_URL}/api/loan/report/${applicantId}`;

// ── Admin API ─────────────────────────────────────────────────────────────────

export const getAdminAnalytics = async () => {
  const { data } = await apiClient.get('/api/admin/analytics');
  return data;
};

export const getAdminUsers = async () => {
  const { data } = await apiClient.get('/api/admin/users');
  return data;
};

export const getAdminApplications = async (params = {}) => {
  const { data } = await apiClient.get('/api/admin/applications', { params });
  return data;
};

export const getUserApplications = async (userId) => {
  const { data } = await apiClient.get(`/api/admin/users/${userId}/applications`);
  return data;
};

export default apiClient;
