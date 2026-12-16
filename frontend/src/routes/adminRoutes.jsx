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
import CourseManagement from '../pages/admin/CourseManagement';
import CreateCourse from '../pages/admin/CreateCourse';
import EditCourse from '../pages/admin/EditCourse';
import CourseDetails from '../pages/admin/CourseDetails';
import CategoryManagement from '../pages/admin/CategoryManagement';
import AddCategory from '../pages/admin/AddCategory';
import EditCategory from '../pages/admin/EditCategory';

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
  { path: 'courses', element: <CourseManagement /> },
  { path: 'courses/add', element: <CreateCourse /> },
  { path: 'courses/:id/edit', element: <EditCourse /> },
  { path: 'courses/:id', element: <CourseDetails /> },
  { path: 'categories', element: <CategoryManagement /> },
  { path: 'categories/add', element: <AddCategory /> },
  { path: 'categories/:id/edit', element: <EditCategory /> },
  { path: 'payments', element: <ModulePlaceholder taskId="FE-09" owner="Rashaan" title="Payment Management" /> },
  { path: 'settings', element: <ModulePlaceholder taskId="FE-10" owner="Rashaan" title="System Settings" /> },
];

export const adminStudentRoutes = [
  { path: 'payments', element: <ModulePlaceholder taskId="FE-09" owner="Rashaan" title="Student Payment History" /> },
];