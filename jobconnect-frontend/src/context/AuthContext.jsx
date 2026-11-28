import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { authService } from '../services/authService';
import { ROLES } from '../utils/constants';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const stored = localStorage.getItem('jobconnect_user');
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  });
  const [token, setToken] = useState(() => localStorage.getItem('jobconnect_token'));
  const [loading, setLoading] = useState(Boolean(localStorage.getItem('jobconnect_token')));

  const saveSession = useCallback((authData) => {
    localStorage.setItem('jobconnect_token', authData.accessToken);
    localStorage.setItem('jobconnect_user', JSON.stringify(authData.user));
    setToken(authData.accessToken);
    setUser(authData.user);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('jobconnect_token');
    localStorage.removeItem('jobconnect_user');
    setToken(null);
    setUser(null);
  }, []);

  const refreshUser = useCallback(async () => {
    if (!localStorage.getItem('jobconnect_token')) {
      setLoading(false);
      return;
    }
    try {
      const res = await authService.getCurrentUser();
      if (res?.data) {
        setUser(res.data);
        localStorage.setItem('jobconnect_user', JSON.stringify(res.data));
      }
    } catch {
      logout();
    } finally {
      setLoading(false);
    }
  }, [logout]);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const login = async (credentials) => {
    const res = await authService.login(credentials);
    saveSession(res.data);
    return res.data.user;
  };

  const register = async (payload) => {
    const res = await authService.register(payload);
    saveSession(res.data);
    return res.data.user;
  };

  const getDashboardPath = (role = user?.role) => {
    if (role === ROLES.JOB_SEEKER) return '/job-seeker/dashboard';
    if (role === ROLES.RECRUITER) return '/recruiter/dashboard';
    if (role === ROLES.ADMIN) return '/admin/dashboard';
    return '/';
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isAuthenticated: Boolean(token && user),
        login,
        register,
        logout,
        refreshUser,
        getDashboardPath,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
