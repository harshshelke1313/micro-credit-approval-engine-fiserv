import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { loginUser, registerUser, logoutUser, getMe } from '../api/authApi';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem('mcae_token'));
  const [loading, setLoading] = useState(true);

  // On mount, verify the stored token by fetching the current user profile
  useEffect(() => {
    const restoreSession = async () => {
      const stored = localStorage.getItem('mcae_token');
      if (!stored) { setLoading(false); return; }
      try {
        const data = await getMe(stored);
        setUser(data.user);
        setToken(stored);
      } catch {
        // Token invalid or expired — clear it
        localStorage.removeItem('mcae_token');
        setToken(null);
      } finally {
        setLoading(false);
      }
    };
    restoreSession();
  }, []);

  const login = useCallback(async (email, password) => {
    const data = await loginUser(email, password);
    localStorage.setItem('mcae_token', data.accessToken);
    setToken(data.accessToken);
    setUser(data.user);
    return data.user;
  }, []);

  const register = useCallback(async (payload) => {
    const data = await registerUser(payload);
    localStorage.setItem('mcae_token', data.accessToken);
    setToken(data.accessToken);
    setUser(data.user);
    return data.user;
  }, []);

  const logout = useCallback(async () => {
    try { await logoutUser(); } catch { /* ignore */ }
    localStorage.removeItem('mcae_token');
    setToken(null);
    setUser(null);
  }, []);

  const value = { user, token, loading, login, register, logout, isAdmin: user?.role === 'admin' };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
