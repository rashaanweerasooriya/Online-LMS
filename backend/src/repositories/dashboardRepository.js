const prisma = require('../config/database');
const { ROLES, COURSE_STATUS, ENROLLMENT_STATUS, PAYMENT_STATUS } = require('../constants/roles');

const dashboardRepository = {
  async getDashboardMetrics() {
    const [
      totalUsers,
      totalStudents,
      totalInstructors,
      totalAdmins,
      totalOrganizations,
      totalCourses,
      publishedCourses,
      totalEnrollments,
      activeEnrollments,
      pendingEnrollments,
      verifiedRevenueAgg,
      pendingPaymentsCount,
      usersByRoleRaw,
      enrollmentsByStatusRaw,
      recentUsers,
      recentEnrollments,
      recentPayments,
    ] = await Promise.all([
      prisma.user.count(),
      prisma.user.count({ where: { role: ROLES.STUDENT } }),
      prisma.user.count({ where: { role: ROLES.INSTRUCTOR } }),
      prisma.user.count({ where: { role: ROLES.ADMIN } }),
      prisma.organization.count(),
      prisma.course.count(),
      prisma.course.count({ where: { status: COURSE_STATUS.PUBLISHED } }),
      prisma.enrollment.count(),
      prisma.enrollment.count({ where: { status: ENROLLMENT_STATUS.ACTIVE } }),
      prisma.enrollment.count({ where: { status: ENROLLMENT_STATUS.PENDING } }),
      prisma.payment.aggregate({
        where: { status: PAYMENT_STATUS.VERIFIED },
        _sum: { amount: true, netSettled: true },
        _count: { id: true },
      }),
      prisma.payment.count({ where: { status: PAYMENT_STATUS.PENDING } }),
      prisma.user.groupBy({
        by: ['role'],
        _count: { id: true },
      }),
      prisma.enrollment.groupBy({
        by: ['status'],
        _count: { id: true },
      }),
      prisma.user.findMany({
        take: 5,
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          status: true,
          createdAt: true,
        },
      }),
      prisma.enrollment.findMany({
        take: 5,
        orderBy: { enrolledAt: 'desc' },
        include: {
          student: { select: { id: true, name: true, email: true } },
          course: { select: { id: true, code: true, title: true } },
        },
      }),
      prisma.payment.findMany({
        take: 5,
        orderBy: { paidAt: 'desc' },
        include: {
          student: { select: { id: true, name: true, email: true } },
          course: { select: { id: true, code: true, title: true } },
        },
      }),
    ]);

    return {
      totalUsers,
      totalStudents,
      totalInstructors,
      totalAdmins,
      totalOrganizations,
      totalCourses,
      publishedCourses,
      totalEnrollments,
      activeEnrollments,
      pendingEnrollments,
      verifiedRevenueAgg,
      pendingPaymentsCount,
      usersByRoleRaw,
      enrollmentsByStatusRaw,
      recentUsers,
      recentEnrollments,
      recentPayments,
    };
  },
};

module.exports = dashboardRepository;