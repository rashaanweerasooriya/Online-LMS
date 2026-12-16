import ModulePlaceholder from '../components/project-specific/ModulePlaceholder';
import AdminDashboard from '../pages/admin/AdminDashboard';
import UserManagement from '../pages/admin/UserManagement';
import AddUser from '../pages/admin/AddUser';
import EditUser from '../pages/admin/EditUser';
import UserDetails from '../pages/admin/UserDetails';
import OrganizationManagement from '../pages/admin/OrganizationManagement';
import AddOrganization from '../pages/admin/AddOrganization';
import EditOrganization from '../pages/admin/EditOrganization';
import OrganizationDetails from '../pages/admin/OrganizationDetails';

export const adminRoutes = [
  { path: 'dashboard', element: <AdminDashboard /> },
  { path: 'users', element: <UserManagement /> },
  { path: 'users/add', element: <AddUser /> },
  { path: 'users/:id/edit', element: <EditUser /> },
  { path: 'users/:id', element: <UserDetails /> },
  { path: 'organizations', element: <OrganizationManagement /> },
  { path: 'organizations/add', element: <AddOrganization /> },
  { path: 'organizations/:id/edit', element: <EditOrganization /> },
  { path: 'organizations/:id', element: <OrganizationDetails /> },
  { path: 'courses', element: <ModulePlaceholder taskId="FE-06 & FE-08" owner="Rashaan" title="Course Management & Instructor Assignment" /> },
  { path: 'categories', element: <ModulePlaceholder taskId="FE-07" owner="Rashaan" title="Category Management" /> },
  { path: 'payments', element: <ModulePlaceholder taskId="FE-09" owner="Rashaan" title="Payment Management" /> },
  { path: 'settings', element: <ModulePlaceholder taskId="FE-10" owner="Rashaan" title="System Settings" /> },
];

export const adminStudentRoutes = [
  { path: 'payments', element: <ModulePlaceholder taskId="FE-09" owner="Rashaan" title="Student Payment History" /> },
];