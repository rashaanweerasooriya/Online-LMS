import api from './api';

const MOCK_DASHBOARD_DATA = {
  stats: {
    totalStudents: 1284,
    studentsTrend: '+12.4%',
    studentsSubtext: 'vs last month',
    totalInstructors: 64,
    instructorsTrend: '+4',
    instructorsSubtext: 'joined this month',
    totalCourses: 48,
    coursesSubtext: '34 paid • 14 free courses',
    activeEnrollments: 2910,
    pendingApprovals: 18,
    completionRate: 78.5,
    completionTrend: '+3.2%',
    completionSubtext: 'certificates issued',
    totalRevenue: 1425000,
    revenueTrend: '+18.6%',
    revenueSubtext: 'verified payments',
  },
  monthlyEnrollments: {
    '6m': [
      { month: 'Jul', enrollments: 285, revenue: 740000 },
      { month: 'Aug', enrollments: 350, revenue: 895000 },
      { month: 'Sep', enrollments: 410, revenue: 1020000 },
      { month: 'Oct', enrollments: 465, revenue: 1180000 },
      { month: 'Nov', enrollments: 525, revenue: 1310000 },
      { month: 'Dec', enrollments: 580, revenue: 1425000, highlight: true },
    ],
    '12m': [
      { month: 'Jan', enrollments: 160, revenue: 410000 },
      { month: 'Feb', enrollments: 185, revenue: 470000 },
      { month: 'Mar', enrollments: 210, revenue: 545000 },
      { month: 'Apr', enrollments: 230, revenue: 600000 },
      { month: 'May', enrollments: 255, revenue: 660000 },
      { month: 'Jun', enrollments: 270, revenue: 705000 },
      { month: 'Jul', enrollments: 285, revenue: 740000 },
      { month: 'Aug', enrollments: 350, revenue: 895000 },
      { month: 'Sep', enrollments: 410, revenue: 1020000 },
      { month: 'Oct', enrollments: 465, revenue: 1180000 },
      { month: 'Nov', enrollments: 525, revenue: 1310000 },
      { month: 'Dec', enrollments: 580, revenue: 1425000, highlight: true },
    ],
  },
  completionStats: [
    { category: 'Software Engineering', rate: 86, color: '#16A34A' },
    { category: 'Data Science & Analytics', rate: 79, color: '#2563EB' },
    { category: 'Business & Management', rate: 74, color: '#2563EB' },
    { category: 'UI/UX & Product Design', rate: 68, color: '#F59E0B' },
    { category: 'Cybersecurity Basics', rate: 81, color: '#16A34A' },
  ],
  recentEnrollments: [
    {
      id: 'ENR-1041',
      student: 'Kavindi Perera',
      course: 'Full-Stack React & Node.js',
      date: 'Dec 5, 2026',
      status: 'Pending',
    },
    {
      id: 'ENR-1040',
      student: 'Kasun Jayasinghe',
      course: 'Applied Data Analytics',
      date: 'Dec 5, 2026',
      status: 'Approved',
    },
    {
      id: 'ENR-1039',
      student: 'Nimali Fernando',
      course: 'UI/UX Design Systems',
      date: 'Dec 4, 2026',
      status: 'Active',
    },
    {
      id: 'ENR-1038',
      student: 'Dinuka Silva',
      course: 'Database Design with Prisma',
      date: 'Dec 4, 2026',
      status: 'Rejected',
    },
  ],
  recentActivities: [
    {
      id: 'ACT-1',
      title: 'Payment Verified:',
      description: 'LKR 25,000 received from Kasun Jayasinghe for Applied Data Analytics.',
      time: '12 minutes ago',
      dotColor: 'bg-emerald-500',
    },
    {
      id: 'ACT-2',
      title: 'New Course Published:',
      description: 'Dr. Nimal Perera published "Enterprise Cloud Architecture".',
      time: '1 hour ago',
      dotColor: 'bg-blue-600',
    },
    {
      id: 'ACT-3',
      title: 'Organization Registered:',
      description: 'Horizon Tech Academy submitted registration details.',
      time: '3 hours ago',
      dotColor: 'bg-amber-500',
    },
    {
      id: 'ACT-4',
      title: 'Certificates Issued:',
      description: '14 completion certificates generated for Batch 04.',
      time: 'Yesterday, 5:40 PM',
      dotColor: 'bg-emerald-500',
    },
  ],
};

export const ORGANIZATION_OPTIONS = [
  'Horizon Tech Academy',
  'Colombo Business Institute',
  'Platform HQ',
  'Lanka Digital University',
];

let MOCK_USERS = [
  {
    id: 'USR-1042',
    fullName: 'Dr. Nimal Perera',
    email: 'nimal.perera@lms.lk',
    phone: '+94 77 458 2190',
    role: 'Instructor',
    organization: 'Horizon Tech Academy',
    status: 'Active',
    joinedDate: 'Nov 12, 2026',
    lastLogin: 'Dec 5, 2026 • 11:20 AM',
    emailVerified: true,
    avatarUrl: '',
    qualification: 'PhD in Computer Science',
    expertise: 'Full-Stack Web & Cloud Systems',
    bio: 'Senior lecturer with 8+ years of experience teaching software engineering, relational database design, and cloud-native web applications.',
    totalStudents: 184,
    assignedCourses: [
      {
        id: 'CRS-101',
        title: 'Full-Stack React & Node.js',
        category: 'Software Engineering',
        enrolledStudents: 78,
        completionRate: 84,
        status: 'Active',
      },
      {
        id: 'CRS-102',
        title: 'Database Design with MySQL & Prisma',
        category: 'Software Engineering',
        enrolledStudents: 62,
        completionRate: 79,
        status: 'Active',
      },
      {
        id: 'CRS-103',
        title: 'Enterprise Cloud Architecture',
        category: 'Cloud Computing',
        enrolledStudents: 44,
        completionRate: 68,
        status: 'Active',
      },
    ],
  },
  {
    id: 'USR-1043',
    fullName: 'Kavindi Perera',
    email: 'kavindi.p@student.lk',
    phone: '+94 71 324 8812',
    role: 'Student',
    organization: 'Horizon Tech Academy',
    status: 'Active',
    joinedDate: 'Nov 18, 2026',
    lastLogin: 'Dec 5, 2026 • 09:45 AM',
    emailVerified: true,
    avatarUrl: '',
    qualification: 'BSc (Hons) Undergraduate',
    expertise: 'Web Development',
    bio: 'Final-year IT student specializing in modern JavaScript frameworks and REST APIs.',
    totalStudents: 0,
    assignedCourses: [
      {
        id: 'CRS-101',
        title: 'Full-Stack React & Node.js',
        category: 'Software Engineering',
        enrolledStudents: 78,
        completionRate: 72,
        status: 'Active',
      },
    ],
  },
  {
    id: 'USR-1044',
    fullName: 'Sarah Fernando',
    email: 'sarah.f@edu.lk',
    phone: '+94 76 890 1120',
    role: 'Instructor',
    organization: 'Colombo Business Institute',
    status: 'Pending',
    joinedDate: 'Nov 25, 2026',
    lastLogin: 'Never',
    emailVerified: false,
    avatarUrl: '',
    qualification: 'MBA in Business Analytics',
    expertise: 'Data Analytics & Visualization',
    bio: 'Business analytics consultant and lecturer focusing on Power BI and Python.',
    totalStudents: 52,
    assignedCourses: [
      {
        id: 'CRS-104',
        title: 'Applied Data Analytics',
        category: 'Data Science & Analytics',
        enrolledStudents: 52,
        completionRate: 75,
        status: 'Pending',
      },
    ],
  },
  {
    id: 'USR-1045',
    fullName: 'Dinuka Silva',
    email: 'dinuka.s@student.lk',
    phone: '+94 77 611 4302',
    role: 'Student',
    organization: 'Colombo Business Institute',
    status: 'Inactive',
    joinedDate: 'Nov 28, 2026',
    lastLogin: 'Dec 1, 2026 • 06:15 PM',
    emailVerified: true,
    avatarUrl: '',
    qualification: 'Diploma in Software Engineering',
    expertise: 'Backend Systems',
    bio: 'Student enrolled in relational database and backend engineering courses.',
    totalStudents: 0,
    assignedCourses: [],
  },
  {
    id: 'USR-1046',
    fullName: 'Amal Rajapaksa',
    email: 'amal.admin@lms.lk',
    phone: '+94 77 100 9900',
    role: 'Administrator',
    organization: 'Platform HQ',
    status: 'Active',
    joinedDate: 'Dec 1, 2026',
    lastLogin: 'Dec 5, 2026 • 12:05 PM',
    emailVerified: true,
    avatarUrl: '',
    qualification: 'MSc in Information Security',
    expertise: 'Platform Governance & Access Control',
    bio: 'Platform administrator overseeing organization onboarding and security compliance.',
    totalStudents: 0,
    assignedCourses: [],
  },
  {
    id: 'USR-1047',
    fullName: 'Kasun Jayasinghe',
    email: 'kasun.j@student.lk',
    phone: '+94 70 442 7811',
    role: 'Student',
    organization: 'Horizon Tech Academy',
    status: 'Active',
    joinedDate: 'Dec 2, 2026',
    lastLogin: 'Dec 5, 2026 • 08:30 AM',
    emailVerified: true,
    avatarUrl: '',
    qualification: 'BSc Data Science Undergraduate',
    expertise: 'Machine Learning & Python',
    bio: 'Data analytics learner focused on applied statistical modeling.',
    totalStudents: 0,
    assignedCourses: [
      {
        id: 'CRS-104',
        title: 'Applied Data Analytics',
        category: 'Data Science & Analytics',
        enrolledStudents: 52,
        completionRate: 90,
        status: 'Active',
      },
    ],
  },
  {
    id: 'USR-1048',
    fullName: 'Nimali Fernando',
    email: 'nimali.f@student.lk',
    phone: '+94 75 918 3321',
    role: 'Student',
    organization: 'Colombo Business Institute',
    status: 'Active',
    joinedDate: 'Dec 3, 2026',
    lastLogin: 'Dec 4, 2026 • 04:50 PM',
    emailVerified: true,
    avatarUrl: '',
    qualification: 'BA in Digital Design',
    expertise: 'UI/UX Design Systems',
    bio: 'Product designer expanding skills in Figma design systems and React.',
    totalStudents: 0,
    assignedCourses: [
      {
        id: 'CRS-105',
        title: 'UI/UX Design Systems',
        category: 'UI/UX & Product Design',
        enrolledStudents: 41,
        completionRate: 68,
        status: 'Active',
      },
    ],
  },
];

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
    try {
      const response = await api.get('/admin/dashboard', { params: { range } });
      return response.data;
    } catch {
      return {
        ...MOCK_DASHBOARD_DATA,
        chartData:
          MOCK_DASHBOARD_DATA.monthlyEnrollments[range] ||
          MOCK_DASHBOARD_DATA.monthlyEnrollments['6m'],
      };
    }
  },

  // FE-04: User Management
  async getUsers(params = {}) {
    try {
      const response = await api.get('/admin/users', { params });
      return response.data;
    } catch {
      const activeCount = MOCK_USERS.filter((u) => u.status === 'Active').length;
      const instructorCount = MOCK_USERS.filter((u) => u.role === 'Instructor').length;
      const inactiveOrPendingCount = MOCK_USERS.filter(
        (u) => u.status === 'Inactive' || u.status === 'Pending'
      ).length;

      return {
        users: [...MOCK_USERS],
        summary: {
          totalUsers: MOCK_USERS.length,
          activeUsers: activeCount,
          activePercent: MOCK_USERS.length
            ? ((activeCount / MOCK_USERS.length) * 100).toFixed(1)
            : '0.0',
          instructors: instructorCount,
          inactivePending: inactiveOrPendingCount,
        },
      };
    }
  },

  async getUserById(id) {
    try {
      const response = await api.get(`/admin/users/${id}`);
      return response.data;
    } catch {
      const found = MOCK_USERS.find((u) => String(u.id) === String(id));
      if (!found) {
        throw new Error('User not found.');
      }
      return { ...found };
    }
  },

  async createUser(payload) {
    try {
      const response = await api.post('/admin/users', payload);
      return response.data;
    } catch {
      const nextNum = 1042 + MOCK_USERS.length + 1;
      const today = new Date().toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      });

      const newUser = {
        id: `USR-${nextNum}`,
        fullName: payload.fullName.trim(),
        email: payload.email.trim(),
        phone: payload.phone?.trim() || '—',
        role: payload.role,
        organization: payload.organization,
        status: payload.activateImmediately ? 'Active' : 'Pending',
        joinedDate: today,
        lastLogin: 'Never',
        emailVerified: Boolean(payload.activateImmediately),
        avatarUrl: payload.avatarUrl || '',
        qualification: payload.qualification?.trim() || '',
        expertise: payload.expertise?.trim() || '',
        bio: payload.bio?.trim() || '',
        totalStudents: 0,
        assignedCourses: [],
      };

      MOCK_USERS = [newUser, ...MOCK_USERS];
      return newUser;
    }
  },

  async updateUser(id, payload) {
    try {
      const response = await api.put(`/admin/users/${id}`, payload);
      return response.data;
    } catch {
      let updated = null;
      MOCK_USERS = MOCK_USERS.map((user) => {
        if (String(user.id) !== String(id)) return user;
        updated = {
          ...user,
          fullName: payload.fullName.trim(),
          email: payload.email.trim(),
          phone: payload.phone?.trim() || '',
          role: payload.role,
          organization: payload.organization,
          status: payload.isActive ? 'Active' : 'Inactive',
          avatarUrl: payload.avatarUrl ?? user.avatarUrl,
          qualification: payload.qualification?.trim() || '',
          expertise: payload.expertise?.trim() || '',
          bio: payload.bio?.trim() || '',
        };
        return updated;
      });

      if (!updated) throw new Error('User not found.');
      return updated;
    }
  },

  async toggleUserStatus(id, nextStatus) {
    try {
      const response = await api.patch(`/admin/users/${id}/status`, {
        status: nextStatus,
      });
      return response.data;
    } catch {
      let updated = null;
      MOCK_USERS = MOCK_USERS.map((user) => {
        if (String(user.id) !== String(id)) return user;
        updated = { ...user, status: nextStatus };
        return updated;
      });
      if (!updated) throw new Error('User not found.');
      return updated;
    }
  },

  async deleteUser(id) {
    try {
      await api.delete(`/admin/users/${id}`);
      return { success: true };
    } catch {
      MOCK_USERS = MOCK_USERS.filter((u) => String(u.id) !== String(id));
      return { success: true };
    }
  },

  async sendPasswordReset(id, email) {
    try {
      const response = await api.post(`/admin/users/${id}/reset-password`, { email });
      return response.data;
    } catch {
      return {
        success: true,
        message: `Password reset email sent to ${email}.`,
      };
    }
  },
};

export default adminService;