import React, { createContext, useContext, useState } from 'react';
import { authService } from '../services/authService';
import type { UserRole, UserSession } from '../services/previewBackendEngine';

interface AuthContextValue {
  user: UserSession | null;
  login: (email: string, password: string) => Promise<UserSession>;
  logout: () => void;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export const ROLE_ROUTE_MAP: Record<UserRole, string> = {
  ADMIN: '/admin',
  ORGANIZATION: '/organization',
  MAIN_COORDINATOR: '/main-coordinator',
  FIELD_COORDINATOR: '/field-coordinator',
  VOLUNTEER: '/volunteer',
  COMMUNITY_USER: '/community',
};

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserSession | null>(null);

  const login = async (email: string, password: string) => {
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
