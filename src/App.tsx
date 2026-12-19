import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import LandingPage from './pages/LandingPage';
import Login from './pages/Login';
import Register from './pages/Register';
import AdminDashboard from './pages/AdminDashboard';
import OrganizationDashboard from './pages/OrganizationDashboard';
import CommunityDashboard from './pages/CommunityDashboard';
import FieldCoordinatorDashboard from './pages/FieldCoordinatorDashboard';
import MainCoordinatorDashboard from './pages/MainCoordinatorDashboard';
import VolunteerDashboard from './pages/VolunteerDashboard';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          <Route
            path="/admin"
            element={
              <ProtectedRoute allowedRole="ADMIN">
                <AdminDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/organization"
            element={
              <ProtectedRoute allowedRole="ORGANIZATION">
                <OrganizationDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/community"
            element={
              <ProtectedRoute allowedRole="COMMUNITY_USER">
                <CommunityDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/field-coordinator"
            element={
              <ProtectedRoute allowedRole="FIELD_COORDINATOR">
                <FieldCoordinatorDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/main-coordinator"
            element={
              <ProtectedRoute allowedRole="MAIN_COORDINATOR">
                <MainCoordinatorDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/volunteer"
            element={
              <ProtectedRoute allowedRole="VOLUNTEER">
                <VolunteerDashboard />
              </ProtectedRoute>
            }
          />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
