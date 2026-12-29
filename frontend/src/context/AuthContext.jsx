import { createContext, useContext, useEffect, useState } from 'react';
import api, { getApiErrorMessage, isDemoToken } from '../services/api';

const AuthContext = createContext(null);

const getStoredUser = () => {
  try {
    const raw = localStorage.getItem('lms_user');
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(getStoredUser);
  const [token, setToken] = useState(() => localStorage.getItem('lms_token'));
  const [authLoading, setAuthLoading] = useState(() => {
    const saved = localStorage.getItem('lms_token');
    return Boolean(saved && !isDemoToken(saved));
  });

  const saveSession = (nextToken, nextUser) => {
    localStorage.setItem('lms_token', nextToken);
    localStorage.setItem('lms_user', JSON.stringify(nextUser));
    setToken(nextToken);
    setUser(nextUser);
  };

  const clearSession = () => {
    localStorage.removeItem('lms_token');
    localStorage.removeItem('lms_user');
    setToken(null);
    setUser(null);
  };

  // Validate stored JWT against /auth/me on initial load
  useEffect(() => {
    if (!token || isDemoToken(token)) {
      setAuthLoading(false);
      return;
    }

    let cancelled = false;
    api
      .get('/auth/me')
      .then((res) => {
        if (cancelled) return;
        const freshUser = res.data?.data?.user;
        if (freshUser) {
          localStorage.setItem('lms_user', JSON.stringify(freshUser));
          setUser(freshUser);
        }
      })
      .catch(() => {
        if (!cancelled) {
          clearSession();
        }
      })
      .finally(() => {
        if (!cancelled) {
          setAuthLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [token]);

  const login = async (email, password) => {
    try {
      const res = await api.post('/auth/login', { email, password });
      const payload = res.data?.data || {};
      const nextToken = payload.token;
      const nextUser = payload.user;

      if (!nextToken || !nextUser) {
        throw new Error('Unexpected login response from server.');
      }

      saveSession(nextToken, nextUser);
      return nextUser;
    } catch (error) {
      throw new Error(getApiErrorMessage(error, 'Invalid email or password.'));
    }
  };

  const demoLogin = (role) => {
    const profiles = {
      ADMIN: { id: 1, name: 'Rashaan W.', email: 'admin@onlinelms.lk', role: 'ADMIN' },
      INSTRUCTOR: { id: 2, name: 'Yuwantha K.', email: 'instructor@onlinelms.lk', role: 'INSTRUCTOR' },
      STUDENT: { id: 3, name: 'Eshan Silva', email: 'student@onlinelms.lk', role: 'STUDENT' },
    };
    const selected = profiles[role] || profiles.STUDENT;
    saveSession(`demo-jwt-${role.toLowerCase()}`, selected);
    return selected;
  };

  const register = async (payload) => {
    try {
      const res = await api.post('/auth/register', {
        name: payload.name,
        email: payload.email,
        password: payload.password,
        role: payload.role,
        qualification: payload.qualification || undefined,
        expertise: payload.expertise || undefined,
        organization: payload.organization || undefined,
      });
      return res.data?.data || {};
    } catch (error) {
      throw new Error(getApiErrorMessage(error, 'Registration failed.'));
    }
  };

  const verifyEmail = async (email, code) => {
    try {
      const res = await api.post('/auth/verify-email', { email, code });
      return res.data?.data || {};
    } catch (error) {
      throw new Error(getApiErrorMessage(error, 'Invalid or expired verification code.'));
    }
  };

  const resendOtp = async (email) => {
    try {
      const res = await api.post('/auth/resend-otp', { email });
      return res.data?.data || {};
    } catch (error) {
      throw new Error(getApiErrorMessage(error, 'Could not resend verification code.'));
    }
  };

  const forgotPassword = async (email) => {
    try {
      const res = await api.post('/auth/forgot-password', { email });
      return res.data?.data || {};
    } catch (error) {
      throw new Error(getApiErrorMessage(error, 'Could not send reset code.'));
    }
  };

  const verifyResetCode = async (email, code) => {
    try {
      const res = await api.post('/auth/verify-reset-code', { email, code });
      return res.data?.data || {};
    } catch (error) {
      throw new Error(getApiErrorMessage(error, 'Invalid or expired reset code.'));
    }
  };

  const resetPassword = async (email, code, newPassword) => {
    try {
      const res = await api.post('/auth/reset-password', { email, code, newPassword });
      return res.data?.data || {};
    } catch (error) {
      throw new Error(getApiErrorMessage(error, 'Failed to reset password.'));
    }
  };

  const logout = () => {
    clearSession();
  };

  const getDashboardPath = (role) => {
    if (role === 'ADMIN') return '/admin/dashboard';
    if (role === 'INSTRUCTOR') return '/instructor/dashboard';
    return '/student/dashboard';
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        authLoading,
        isAuthenticated: Boolean(token && user),
        login,
        demoLogin,
        register,
        verifyEmail,
        resendOtp,
        forgotPassword,
        verifyResetCode,
        resetPassword,
        logout,
        getDashboardPath,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);