
import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { authService } from '../services/authService';
import { ROLES } from '../utils/constants';

const AuthContext = createContext(null);

function readStoredUser() {
  try {
    const stored = localStorage.getItem('jobconnect_user');
    return stored ? JSON.parse(stored) : null;
  } catch {
    return null;
  }
}

const storedToken = localStorage.getItem('jobconnect_token');
const cachedUser = readStoredUser();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(cachedUser);
  const [token, setToken] = useState(storedToken);

  // Cached session irundha page validation response wait panna vendam.
  const [loading, setLoading] = useState(
    Boolean(storedToken && !cachedUser)
  );

  const saveSession = useCallback((authData) => {
    localStorage.setItem('jobconnect_token', authData.accessToken);
    localStorage.setItem('jobconnect_user', JSON.stringify(authData.user));

    setToken(authData.accessToken);
    setUser(authData.user);
    setLoading(false);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('jobconnect_token');
    localStorage.removeItem('jobconnect_user');

    setToken(null);
    setUser(null);
    setLoading(false);
  }, []);

  const refreshUser = useCallback(async () => {
    const currentToken = localStorage.getItem('jobconnect_token');

    if (!currentToken) {
      setLoading(false);
      return;
    }

    try {
      const res = await authService.getCurrentUser();

      if (res?.data) {
        setUser(res.data);
        localStorage.setItem(
          'jobconnect_user',
          JSON.stringify(res.data)
        );
      }
    } catch (error) {
      // Invalid token mattum logout trigger pannum.
      if (error?.response?.status === 401) {
        logout();
      }
      // Network/server error-na cached session retain pannuvom.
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

  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider');
  }

  return ctx;
}
