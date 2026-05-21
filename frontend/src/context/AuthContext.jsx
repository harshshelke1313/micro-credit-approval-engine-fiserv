import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { loginUser, registerUser, logoutUser, getMe } from '../api/authApi';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true); // starts true while we restore session

  // ── Restore session on mount ──────────────────────────────────────────────
  useEffect(() => {
    const restoreSession = async () => {
      const stored = localStorage.getItem('mcae_token');
      if (!stored) {
        setLoading(false);
        return;
      }

      try {
        const data = await getMe(stored);
        setUser(data.user);
        setToken(stored);
      } catch (err) {
        // Token invalid / expired — clear storage so the user gets a fresh login
        console.warn('[AuthContext] Session restore failed:', err.response?.data?.message || err.message);
        localStorage.removeItem('mcae_token');
        setToken(null);
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    restoreSession();
  }, []);

  // ── Login ─────────────────────────────────────────────────────────────────
  const login = useCallback(async (email, password) => {
    const data = await loginUser(email, password);
    if (!data.accessToken) throw new Error('No access token in response');
    localStorage.setItem('mcae_token', data.accessToken);
    setToken(data.accessToken);
    setUser(data.user);
    return data.user;
  }, []);

  // ── Register ──────────────────────────────────────────────────────────────
  const register = useCallback(async (payload) => {
    const data = await registerUser(payload);
    if (!data.accessToken) throw new Error('No access token in response');
    localStorage.setItem('mcae_token', data.accessToken);
    setToken(data.accessToken);
    setUser(data.user);
    return data.user;
  }, []);

  // ── Logout ────────────────────────────────────────────────────────────────
  const logout = useCallback(async () => {
    try {
      await logoutUser();
    } catch (err) {
      console.warn('[AuthContext] Logout API call failed:', err.message);
    } finally {
      localStorage.removeItem('mcae_token');
      setToken(null);
      setUser(null);
    }
  }, []);

  const value = {
    user,
    token,
    loading,
    login,
    register,
    logout,
    isAdmin: user?.role === 'admin',
    isAuthenticated: !!user,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside an <AuthProvider>');
  return ctx;
};
