import ModulePlaceholder from '../components/project-specific/ModulePlaceholder';
import AdminDashboard from '../pages/admin/AdminDashboard';

export const adminRoutes = [
  { path: 'dashboard', element: <AdminDashboard /> },
  { path: 'users', element: <ModulePlaceholder taskId="FE-04" owner="Rashaan" title="User Management" /> },
  { path: 'organizations', element: <ModulePlaceholder taskId="FE-05" owner="Rashaan" title="Organization Management" /> },
  { path: 'courses', element: <ModulePlaceholder taskId="FE-06 & FE-08" owner="Rashaan" title="Course Management & Instructor Assignment" /> },
  { path: 'categories', element: <ModulePlaceholder taskId="FE-07" owner="Rashaan" title="Category Management" /> },
  { path: 'payments', element: <ModulePlaceholder taskId="FE-09" owner="Rashaan" title="Payment Management" /> },
  { path: 'settings', element: <ModulePlaceholder taskId="FE-10" owner="Rashaan" title="System Settings" /> },
];

export const adminStudentRoutes = [
  { path: 'payments', element: <ModulePlaceholder taskId="FE-09" owner="Rashaan" title="Student Payment History" /> },
];