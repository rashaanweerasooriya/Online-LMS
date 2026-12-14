import { createContext, useContext, useState } from 'react';
import api from '../services/api';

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

  const saveSession = (nextToken, nextUser) => {
    localStorage.setItem('lms_token', nextToken);
    localStorage.setItem('lms_user', JSON.stringify(nextUser));
    setToken(nextToken);
    setUser(nextUser);
  };

  const login = async (email, password) => {
    try {
      const { data } = await api.post('/auth/login', { email, password });
      const nextToken = data.token || data.accessToken;
      const nextUser = data.user;
      saveSession(nextToken, nextUser);
      return nextUser;
    } catch (error) {
      // Frontend-only fallback when backend server is offline
      if (!error.response) {
        const lower = email.toLowerCase();
        const role = lower.includes('instructor')
          ? 'INSTRUCTOR'
          : lower.includes('student')
          ? 'STUDENT'
          : 'ADMIN';

        const mockUser = {
          id: role === 'ADMIN' ? 1 : role === 'INSTRUCTOR' ? 2 : 3,
          name:
            role === 'ADMIN'
              ? 'Rashaan W.'
              : role === 'INSTRUCTOR'
              ? 'Yuwantha K.'
              : 'Eshan Silva',
          email,
          role,
        };
        saveSession(`demo-jwt-${role.toLowerCase()}`, mockUser);
        return mockUser;
      }
      throw new Error(error.response?.data?.message || 'Invalid email or password.');
    }
  };

  const demoLogin = (role) => {
    const profiles = {
      ADMIN: { id: 1, name: 'Rashaan W.', email: 'admin@lms.lk', role: 'ADMIN' },
      INSTRUCTOR: { id: 2, name: 'Yuwantha K.', email: 'instructor@lms.lk', role: 'INSTRUCTOR' },
      STUDENT: { id: 3, name: 'Eshan Silva', email: 'student@lms.lk', role: 'STUDENT' },
    };
    const selected = profiles[role] || profiles.STUDENT;
    saveSession(`demo-jwt-${role.toLowerCase()}`, selected);
    return selected;
  };

  const register = async (payload) => {
    try {
      const { data } = await api.post('/auth/register', payload);
      return data;
    } catch (error) {
      if (!error.response) {
        return { success: true, email: payload.email, role: payload.role };
      }
      throw new Error(error.response?.data?.message || 'Registration failed.');
    }
  };

  const logout = () => {
    localStorage.removeItem('lms_token');
    localStorage.removeItem('lms_user');
    setToken(null);
    setUser(null);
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
        isAuthenticated: Boolean(token && user),
        login,
        demoLogin,
        register,
        logout,
        getDashboardPath,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);