import { Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import ProtectedRoute from './ProtectedRoute';
import { useAuth } from '../context/AuthContext';
import Login from '../pages/auth/Login';
import Register from '../pages/auth/Register';
import VerifyEmail from '../pages/auth/VerifyEmail';
import ForgotPassword from '../pages/auth/ForgotPassword';
import ResetPassword from '../pages/auth/ResetPassword';
import { adminRoutes, adminStudentRoutes } from './adminRoutes';
import {
  learningAdminRoutes,
  learningInstructorRoutes,
  learningStudentRoutes,
} from './learningRoutes';
import {
  assessmentAdminRoutes,
  assessmentInstructorRoutes,
  assessmentStudentRoutes,
} from './assessmentRoutes';

function RootRedirect() {
  const { isAuthenticated, user, getDashboardPath } = useAuth();
  if (isAuthenticated && user?.role) {
    return <Navigate to={getDashboardPath(user.role)} replace />;
  }
  return <Navigate to="/login" replace />;
}

function UnauthorizedPage() {
  const navigate = useNavigate();
  const { user, getDashboardPath } = useAuth();

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F8FAFC] p-6">
      <div className="bg-white border border-[#E2E8F0] rounded-[10px] p-8 text-center max-w-md w-full space-y-4 shadow-sm">
        <div className="w-12 h-12 rounded-full bg-[#FEE2E2] text-[#DC2626] flex items-center justify-center mx-auto">
          <ShieldAlert className="w-6 h-6" />
        </div>
        <h1 className="text-[22px] font-semibold text-[#0F172A]">403 — Access Denied</h1>
        <p className="text-[14px] text-[#64748B]">
          Your role (<strong>{user?.role || 'Guest'}</strong>) does not have permission to access
          this portal.
        </p>
        <button
          type="button"
          onClick={() => navigate(user ? getDashboardPath(user.role) : '/login')}
          className="h-[40px] px-5 rounded-[6px] bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-[14px] font-medium cursor-pointer"
        >
          Go to My Dashboard
        </button>
      </div>
    </div>
  );
}

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<RootRedirect />} />

      {/* Public Authentication Routes (FE-01) */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/verify-email" element={<VerifyEmail />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password" element={<ResetPassword />} />

      {/* Protected Admin Portal */}
      <Route
        path="/admin"
        element={
          <ProtectedRoute allowedRoles={['ADMIN']}>
            <DashboardLayout role="ADMIN" />
          </ProtectedRoute>
        }
      >
        {adminRoutes.map((r) => (
          <Route key={r.path} path={r.path} element={r.element} />
        ))}
        {learningAdminRoutes.map((r) => (
          <Route key={r.path} path={r.path} element={r.element} />
        ))}
        {assessmentAdminRoutes.map((r) => (
          <Route key={r.path} path={r.path} element={r.element} />
        ))}
      </Route>

      {/* Protected Instructor Portal */}
      <Route
        path="/instructor"
        element={
          <ProtectedRoute allowedRoles={['INSTRUCTOR']}>
            <DashboardLayout role="INSTRUCTOR" />
          </ProtectedRoute>
        }
      >
        {learningInstructorRoutes.map((r) => (
          <Route key={r.path} path={r.path} element={r.element} />
        ))}
        {assessmentInstructorRoutes.map((r) => (
          <Route key={r.path} path={r.path} element={r.element} />
        ))}
      </Route>

      {/* Protected Student Portal */}
      <Route
        path="/student"
        element={
          <ProtectedRoute allowedRoles={['STUDENT']}>
            <DashboardLayout role="STUDENT" />
          </ProtectedRoute>
        }
      >
        {learningStudentRoutes.map((r) => (
          <Route key={r.path} path={r.path} element={r.element} />
        ))}
        {assessmentStudentRoutes.map((r) => (
          <Route key={r.path} path={r.path} element={r.element} />
        ))}
        {adminStudentRoutes.map((r) => (
          <Route key={r.path} path={r.path} element={r.element} />
        ))}
      </Route>

      <Route path="/unauthorized" element={<UnauthorizedPage />} />
      <Route path="*" element={<RootRedirect />} />
    </Routes>
  );
}
