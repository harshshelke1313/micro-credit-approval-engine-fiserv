import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';

const authClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  withCredentials: true, // for httpOnly refresh token cookie
  headers: { 'Content-Type': 'application/json' },
});

export const loginUser = async (email, password) => {
  const { data } = await authClient.post('/api/auth/login', { email, password });
  return data;
};

export const registerUser = async ({ full_name, email, password, phone_number }) => {
  const { data } = await authClient.post('/api/auth/register', { full_name, email, password, phone_number });
  return data;
};

export const logoutUser = async () => {
  const { data } = await authClient.post('/api/auth/logout');
  return data;
};

export const getMe = async (token) => {
  const { data } = await authClient.get('/api/auth/me', {
    headers: { Authorization: `Bearer ${token}` },
  });
  return data;
};

export const refreshAccessToken = async () => {
  const { data } = await authClient.post('/api/auth/refresh');
  return data; // { accessToken, user }
};
