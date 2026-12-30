const dashboardRepository = require('../repositories/dashboardRepository');

const dashboardService = {
  async getAdminDashboard() {
    const metrics = await dashboardRepository.getDashboardMetrics();

    return {
      kpis: {
        totalUsers: metrics.totalUsers,
        totalStudents: metrics.totalStudents,
        totalInstructors: metrics.totalInstructors,
        totalAdmins: metrics.totalAdmins,
        totalOrganizations: metrics.totalOrganizations,
        totalCourses: metrics.totalCourses,
        publishedCourses: metrics.publishedCourses,
        totalEnrollments: metrics.totalEnrollments,
        activeEnrollments: metrics.activeEnrollments,
        pendingEnrollments: metrics.pendingEnrollments,
        verifiedRevenue: Number(metrics.verifiedRevenueAgg._sum.amount || 0),
        verifiedNetRevenue: Number(metrics.verifiedRevenueAgg._sum.netSettled || 0),
        verifiedPaymentsCount: metrics.verifiedRevenueAgg._count.id || 0,
        pendingPaymentsCount: metrics.pendingPaymentsCount,
      },
      charts: {
        usersByRole: metrics.usersByRoleRaw.map((item) => ({
          role: item.role,
          count: item._count.id,
        })),
        enrollmentsByStatus: metrics.enrollmentsByStatusRaw.map((item) => ({
          status: item.status,
          count: item._count.id,
        })),
      },
      recentActivity: {
        users: metrics.recentUsers,
        enrollments: metrics.recentEnrollments.map((enr) => ({
          id: enr.id,
          enrollmentCode: enr.enrollmentCode,
          status: enr.status,
          progress: enr.progress,
          enrolledAt: enr.enrolledAt,
          student: enr.student,
          course: enr.course,
        })),
        payments: metrics.recentPayments.map((pay) => ({
          id: pay.id,
          transactionId: pay.transactionId,
          amount: Number(pay.amount),
          currency: pay.currency,
          methodDisplay: pay.methodDisplay,
          status: pay.status,
          paidAt: pay.paidAt,
          student: pay.student,
          course: pay.course,
        })),
      },
    };
  },
};

module.exports = dashboardService;