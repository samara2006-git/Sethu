import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import LandingPage from './pages/LandingPage.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import AdminDashboard from './pages/AdminDashboard.jsx';
import OrganizationDashboard from './pages/OrganizationDashboard.jsx';
import CommunityDashboard from './pages/CommunityDashboard.jsx';
import FieldCoordinatorDashboard from './pages/FieldCoordinatorDashboard.jsx';
import MainCoordinatorDashboard from './pages/MainCoordinatorDashboard.jsx';
import VolunteerDashboard from './pages/VolunteerDashboard.jsx';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/admin" element={<ProtectedRoute allowedRole="ADMIN"><AdminDashboard /></ProtectedRoute>} />
          <Route path="/organization" element={<ProtectedRoute allowedRole="ORGANIZATION"><OrganizationDashboard /></ProtectedRoute>} />
          <Route path="/community" element={<ProtectedRoute allowedRole="COMMUNITY_USER"><CommunityDashboard /></ProtectedRoute>} />
          <Route path="/field-coordinator" element={<ProtectedRoute allowedRole="FIELD_COORDINATOR"><FieldCoordinatorDashboard /></ProtectedRoute>} />
          <Route path="/main-coordinator" element={<ProtectedRoute allowedRole="MAIN_COORDINATOR"><MainCoordinatorDashboard /></ProtectedRoute>} />
          <Route path="/volunteer" element={<ProtectedRoute allowedRole="VOLUNTEER"><VolunteerDashboard /></ProtectedRoute>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
