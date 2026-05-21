import axios from 'axios';

// VITE_API_BASE_URL is set at build-time by Vite from the .env file.
// On Vercel, set this in Project Settings > Environment Variables.
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: { 'Content-Type': 'application/json' },
});

// Response interceptor: log errors in development for easier debugging
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (import.meta.env.DEV) {
      console.error('[API Error]', error.response?.status, error.message);
    }
    return Promise.reject(error);
  }
);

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

// Returns a URL — browser opens it to trigger PDF download
export const getPDFReportUrl = (applicantId) =>
  `${API_BASE_URL}/api/loan/report/${applicantId}`;

export default apiClient;
