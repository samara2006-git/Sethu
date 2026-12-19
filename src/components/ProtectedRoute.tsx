import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth, ROLE_ROUTE_MAP } from '../context/AuthContext';
import type { UserRole } from '../services/previewBackendEngine';

interface ProtectedRouteProps {
  allowedRole: UserRole;
  children: React.ReactNode;
}

export default function ProtectedRoute({ allowedRole, children }: ProtectedRouteProps) {
  const { user } = useAuth();

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (user.role !== allowedRole) {
    return <Navigate to={ROLE_ROUTE_MAP[user.role]} replace />;
  }

  return <>{children}</>;
}
