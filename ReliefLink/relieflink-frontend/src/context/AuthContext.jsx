import React, { createContext, useContext, useState } from 'react';
import { authService } from '../services/authService';

const AuthContext = createContext(null);

export const ROLE_ROUTE_MAP = {
  ADMIN: '/admin',
  ORGANIZATION: '/organization',
  MAIN_COORDINATOR: '/main-coordinator',
  FIELD_COORDINATOR: '/field-coordinator',
  VOLUNTEER: '/volunteer',
  COMMUNITY_USER: '/community',
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);

  const login = async (email, password) => {
    const session = await authService.login(email, password);
    setUser(session);
    return session;
  };

  const logout = () => {
    authService.logout();
    setUser(null);
  };

  const refreshUser = async () => {
    if (!user) return;
    const latest = await authService.me();
    setUser((prev) => (prev ? { ...latest, token: prev.token } : null));
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
