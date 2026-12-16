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

const adminService = {
  async getDashboardOverview(range = '6m') {
    try {
      const response = await api.get('/admin/dashboard', { params: { range } });
      return response.data;
    } catch {
      // Offline / pre-backend fallback
      return {
        ...MOCK_DASHBOARD_DATA,
        chartData:
          MOCK_DASHBOARD_DATA.monthlyEnrollments[range] ||
          MOCK_DASHBOARD_DATA.monthlyEnrollments['6m'],
      };
    }
  },
};

export default adminService;