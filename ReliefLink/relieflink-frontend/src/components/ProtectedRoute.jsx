import { Navigate } from 'react-router-dom';
import { useAuth, ROLE_ROUTE_MAP } from '../context/AuthContext.jsx';

export default function ProtectedRoute({ allowedRole, children }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== allowedRole) return <Navigate to={ROLE_ROUTE_MAP[user.role]} replace />;
  return children;
}
