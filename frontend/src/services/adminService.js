import api, { getApiErrorMessage, isDemoToken } from './api';

export const ORGANIZATION_OPTIONS = [
  'Horizon Tech Academy',
  'Colombo Business Institute',
  'Platform HQ',
  'Lanka Digital University',
];

const ROLE_TO_UI = {
  ADMIN: 'Administrator',
  INSTRUCTOR: 'Instructor',
  STUDENT: 'Student',
};

const ROLE_TO_API = {
  Administrator: 'ADMIN',
  ADMIN: 'ADMIN',
  Instructor: 'INSTRUCTOR',
  INSTRUCTOR: 'INSTRUCTOR',
  Student: 'STUDENT',
  STUDENT: 'STUDENT',
};

const STATUS_TO_UI = {
  ACTIVE: 'Active',
  INACTIVE: 'Inactive',
  PENDING: 'Pending',
  SUSPENDED: 'Suspended',
  APPROVED: 'Approved',
  REJECTED: 'Rejected',
  COMPLETED: 'Completed',
  PUBLISHED: 'Active',
  DRAFT: 'Pending',
  ARCHIVED: 'Inactive',
};

const STATUS_TO_API = {
  Active: 'ACTIVE',
  ACTIVE: 'ACTIVE',
  Inactive: 'INACTIVE',
  INACTIVE: 'INACTIVE',
  Pending: 'PENDING',
  PENDING: 'PENDING',
  Suspended: 'SUSPENDED',
  SUSPENDED: 'SUSPENDED',
};

const CATEGORY_COLORS = ['#16A34A', '#2563EB', '#F59E0B', '#0EA5E9', '#8B5CF6'];

const formatDate = (value) => {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
};

const formatDateTime = (value) => {
  if (!value) return 'Never';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Never';
  const datePart = date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
  const timePart = date.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
  });
  return `${datePart} • ${timePart}`;
};

const buildMonthlyChartData = (range, activeEnrollments, verifiedRevenue) => {
  const count = range === '12m' ? 12 : 6;
  const now = new Date();
  const points = [];

  for (let i = count - 1; i >= 0; i -= 1) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const month = d.toLocaleDateString('en-US', { month: 'short' });
    const isCurrent = i === 0;
    points.push({
      month,
      enrollments: isCurrent ? activeEnrollments : 0,
      revenue: isCurrent ? verifiedRevenue : 0,
      highlight: isCurrent,
    });
  }

  return points;
};

const mapApiUserToUi = (u) => {
  if (!u) return null;

  const uiRole = ROLE_TO_UI[u.role] || u.role || 'Student';
  const uiStatus = STATUS_TO_UI[u.status] || u.status || 'Active';

  const coursesFromInstructor = (u.instructedCourses || []).map((course) => ({
    id: course.code || `CRS-${course.id}`,
    title: course.title,
    category: course.category?.name || 'General',
    enrolledStudents: course._count?.enrollments ?? 0,
    completionRate: 0,
    status: STATUS_TO_UI[course.status] || 'Active',
  }));

  const coursesFromEnrollments = (u.enrollments || []).map((enr) => ({
    id: enr.course?.code || enr.enrollmentCode || `ENR-${enr.id}`,
    title: enr.course?.title || 'Enrolled Course',
    category: 'Enrolled Course',
    enrolledStudents: 1,
    completionRate: enr.progress ?? 0,
    status: STATUS_TO_UI[enr.status] || 'Active',
  }));

  return {
    id: u.id,
    fullName: u.name,
    email: u.email,
    phone: u.phone || '',
    role: uiRole,
    organization: u.organization?.name || 'Platform HQ',
    organizationId: u.organizationId ?? null,
    status: uiStatus,
    joinedDate: formatDate(u.createdAt),
    lastLogin: formatDateTime(u.updatedAt),
    emailVerified: Boolean(u.emailVerified),
    avatarUrl: u.avatarUrl || '',
    qualification: u.qualification || '',
    expertise: u.expertise || '',
    bio: '',
    totalStudents: u._count?.enrollments ?? 0,
    assignedCourses:
      uiRole === 'Student' ? coursesFromEnrollments : coursesFromInstructor,
  };
};

const resolveOrganizationId = async (organizationName, explicitOrgId) => {
  if (explicitOrgId) return Number(explicitOrgId);
  if (!organizationName || organizationName === 'Platform HQ') return null;

  try {
    const res = await api.get('/admin/organizations', { params: { page: 1, limit: 100 } });
    const orgs = res.data?.data?.organizations || [];
    const matched = orgs.find(
      (org) => org.name.toLowerCase() === String(organizationName).trim().toLowerCase()
    );
    return matched ? matched.id : null;
  } catch {
    return null;
  }
};

export function getInitials(name = '') {
  const cleaned = name
    .replace(/^(Dr\.|Mr\.|Ms\.|Mrs\.|Prof\.)\s+/i, '')
    .trim();
  const parts = cleaned.split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'U';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

const adminService = {
  // FE-03: Admin Dashboard
  async getDashboardOverview(range = '6m') {
    if (isDemoToken()) {
      return {
        stats: {
          totalStudents: 0,
          studentsTrend: 'Demo',
          studentsSubtext: 'Sign in with a real account for live DB stats',
          totalInstructors: 0,
          instructorsTrend: '',
          instructorsSubtext: 'verified lecturers',
          totalCourses: 0,
          coursesSubtext: '0 published',
          activeEnrollments: 0,
          pendingApprovals: 0,
          completionRate: 0,
          completionTrend: '',
          completionSubtext: 'average progress',
          totalRevenue: 0,
          revenueTrend: '',
          revenueSubtext: 'verified payments',
        },
        chartData: buildMonthlyChartData(range, 0, 0),
        completionStats: [],
        recentEnrollments: [],
        recentActivities: [],
      };
    }

    try {
      const [dashboardRes, categoriesRes] = await Promise.all([
        api.get('/admin/dashboard', { params: { range } }),
        api.get('/admin/categories', { params: { page: 1, limit: 5 } }).catch(() => null),
      ]);

      const payload = dashboardRes.data?.data || {};
      const kpis = payload.kpis || {};
      const recent = payload.recentActivity || {};
      const categories = categoriesRes?.data?.data?.categories || [];

      const enrollments = recent.enrollments || [];
      const avgProgress = enrollments.length
        ? Math.round(
            enrollments.reduce((sum, e) => sum + Number(e.progress || 0), 0) /
              enrollments.length
          )
        : 0;

      const totalCourses = kpis.totalCourses ?? 0;
      const publishedCourses = kpis.publishedCourses ?? 0;
      const draftOrOther = Math.max(0, totalCourses - publishedCourses);

      const recentEnrollments = enrollments.map((enr) => ({
        id: enr.enrollmentCode || `ENR-${enr.id}`,
        student: enr.student?.name || 'Student',
        course: enr.course?.title || 'Course',
        date: formatDate(enr.enrolledAt),
        status: STATUS_TO_UI[enr.status] || enr.status || 'Pending',
      }));

      const paymentActivities = (recent.payments || []).slice(0, 2).map((pay) => ({
        id: `PAY-${pay.id}`,
        title: `Payment ${STATUS_TO_UI[pay.status] || pay.status}:`,
        description: `${pay.currency || 'LKR'} ${Number(pay.amount || 0).toLocaleString()} from ${
          pay.student?.name || 'Student'
        } for ${pay.course?.title || 'Course'}.`,
        time: formatDateTime(pay.paidAt),
        dotColor:
          pay.status === 'VERIFIED'
            ? 'bg-emerald-500'
            : pay.status === 'PENDING'
            ? 'bg-amber-500'
            : 'bg-red-500',
      }));

      const userActivities = (recent.users || []).slice(0, 2).map((u) => ({
        id: `USR-${u.id}`,
        title: 'User Account:',
        description: `${u.name} (${ROLE_TO_UI[u.role] || u.role}) joined the platform.`,
        time: formatDateTime(u.createdAt),
        dotColor: 'bg-blue-600',
      }));

      const completionStats =
        categories.length > 0
          ? categories.map((cat, idx) => {
              const courseCount = cat._count?.courses ?? 0;
              const rate = totalCourses
                ? Math.min(100, Math.round((courseCount / totalCourses) * 100))
                : 0;
              return {
                category: cat.name,
                rate,
                color: CATEGORY_COLORS[idx % CATEGORY_COLORS.length],
              };
            })
          : [
              {
                category: 'Active Enrollments',
                rate: avgProgress,
                color: '#2563EB',
              },
            ];

      return {
        stats: {
          totalStudents: kpis.totalStudents ?? 0,
          studentsTrend: `${kpis.totalUsers ?? 0}`,
          studentsSubtext: 'total registered users',
          totalInstructors: kpis.totalInstructors ?? 0,
          instructorsTrend: `${kpis.totalOrganizations ?? 0}`,
          instructorsSubtext: 'registered organizations',
          totalCourses,
          coursesSubtext: `${publishedCourses} published • ${draftOrOther} draft/archived`,
          activeEnrollments: kpis.activeEnrollments ?? 0,
          pendingApprovals: kpis.pendingEnrollments ?? 0,
          completionRate: avgProgress,
          completionTrend: `${kpis.totalEnrollments ?? 0}`,
          completionSubtext: 'total enrollments tracked',
          totalRevenue: Number(kpis.verifiedRevenue ?? 0),
          revenueTrend: `${kpis.verifiedPaymentsCount ?? 0}`,
          revenueSubtext: `verified • ${kpis.pendingPaymentsCount ?? 0} pending`,
        },
        chartData: buildMonthlyChartData(
          range,
          kpis.totalEnrollments ?? 0,
          Number(kpis.verifiedRevenue ?? 0)
        ),
        completionStats,
        recentEnrollments,
        recentActivities: [...paymentActivities, ...userActivities],
      };
    } catch (error) {
      throw new Error(getApiErrorMessage(error, 'Failed to load dashboard overview.'));
    }
  },

  // FE-04: User Management
  async getUsers(params = {}) {
    try {
      const response = await api.get('/admin/users', {
        params: { page: 1, limit: 100, ...params },
      });
      const payload = response.data?.data || {};
      const apiUsers = payload.users || [];
      const s = payload.summary || {};

      const totalUsers = s.total ?? apiUsers.length;
      const activeUsers = s.active ?? 0;
      const inactivePending = Math.max(0, totalUsers - activeUsers);

      return {
        users: apiUsers.map(mapApiUserToUi),
        summary: {
          totalUsers,
          activeUsers,
          activePercent: totalUsers
            ? ((activeUsers / totalUsers) * 100).toFixed(1)
            : '0.0',
          instructors: s.instructors ?? 0,
          inactivePending,
        },
      };
    } catch (error) {
      throw new Error(getApiErrorMessage(error, 'Failed to load users.'));
    }
  },

  async getUserById(id) {
    try {
      const response = await api.get(`/admin/users/${id}`);
      const apiUser = response.data?.data?.user;
      if (!apiUser) throw new Error('User not found.');
      return mapApiUserToUi(apiUser);
    } catch (error) {
      throw new Error(getApiErrorMessage(error, 'Unable to load user details.'));
    }
  },

  async createUser(payload) {
    try {
      const organizationId = await resolveOrganizationId(
        payload.organization,
        payload.organizationId
      );

      const response = await api.post('/admin/users', {
        name: payload.fullName.trim(),
        email: payload.email.trim(),
        password: payload.password,
        phone: payload.phone?.trim() || null,
        role: ROLE_TO_API[payload.role] || 'STUDENT',
        status: payload.activateImmediately ? 'ACTIVE' : 'PENDING',
        emailVerified: Boolean(payload.activateImmediately),
        organizationId,
        qualification: payload.qualification?.trim() || null,
        expertise: payload.expertise?.trim() || null,
        avatarUrl: payload.avatarUrl || null,
      });

      return mapApiUserToUi(response.data?.data?.user);
    } catch (error) {
      throw new Error(getApiErrorMessage(error, 'Failed to create user account.'));
    }
  },

  async updateUser(id, payload) {
    try {
      const organizationId = await resolveOrganizationId(
        payload.organization,
        payload.organizationId
      );

      const response = await api.put(`/admin/users/${id}`, {
        name: payload.fullName.trim(),
        email: payload.email.trim(),
        phone: payload.phone?.trim() || null,
        role: ROLE_TO_API[payload.role] || 'STUDENT',
        status: payload.isActive ? 'ACTIVE' : 'INACTIVE',
        organizationId,
        qualification: payload.qualification?.trim() || null,
        expertise: payload.expertise?.trim() || null,
        avatarUrl: payload.avatarUrl || null,
      });

      return mapApiUserToUi(response.data?.data?.user);
    } catch (error) {
      throw new Error(getApiErrorMessage(error, 'Failed to update user.'));
    }
  },

  async toggleUserStatus(id, nextStatus) {
    try {
      const response = await api.patch(`/admin/users/${id}/status`, {
        status: STATUS_TO_API[nextStatus] || String(nextStatus).toUpperCase(),
      });
      return mapApiUserToUi(response.data?.data?.user);
    } catch (error) {
      throw new Error(getApiErrorMessage(error, 'Failed to update account status.'));
    }
  },

  async deleteUser(id) {
    try {
      await api.delete(`/admin/users/${id}`);
      return { success: true };
    } catch (error) {
      throw new Error(getApiErrorMessage(error, 'Failed to delete user.'));
    }
  },

  async sendPasswordReset(id, email) {
    try {
      const response = await api.post('/auth/forgot-password', { email });
      const devOtp = response.data?.data?.devOtp;
      return {
        success: true,
        message: devOtp
          ? `Password reset code sent to ${email} (Dev OTP: ${devOtp}).`
          : `Password reset email sent to ${email}.`,
      };
    } catch (error) {
      throw new Error(getApiErrorMessage(error, 'Failed to send password reset email.'));
    }
  },
};

export default adminService;