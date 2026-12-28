const prisma = require('../config/database');
const { PAYMENT_STATUS } = require('../constants/roles');

const PAYMENT_BASE_INCLUDE = {
  student: {
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
    },
  },
  course: {
    select: {
      id: true,
      code: true,
      title: true,
      price: true,
    },
  },
  organization: {
    select: {
      id: true,
      code: true,
      name: true,
    },
  },
  enrollment: {
    select: {
      id: true,
      enrollmentCode: true,
      status: true,
      progress: true,
    },
  },
};

const PAYMENT_DETAIL_INCLUDE = {
  ...PAYMENT_BASE_INCLUDE,
  timeline: {
    orderBy: { createdAt: 'asc' },
  },
};

const buildIdentifierWhere = (identifier) => {
  const clean = String(identifier).trim();
  if (/^\d+$/.test(clean)) {
    return { id: Number.parseInt(clean, 10) };
  }
  return { transactionId: clean };
};

const paymentRepository = {
  async findPayments({ where, skip, take }) {
    const [payments, total] = await Promise.all([
      prisma.payment.findMany({
        where,
        skip,
        take,
        orderBy: { paidAt: 'desc' },
        include: PAYMENT_BASE_INCLUDE,
      }),
      prisma.payment.count({ where }),
    ]);

    return { payments, total };
  },

  async getAdminSummary() {
    const [totalCount, verifiedAgg, pendingAgg, failedCount, refundedAgg] = await Promise.all([
      prisma.payment.count(),
      prisma.payment.aggregate({
        where: { status: PAYMENT_STATUS.VERIFIED },
        _sum: { amount: true, gatewayFee: true, netSettled: true },
        _count: { id: true },
      }),
      prisma.payment.aggregate({
        where: { status: PAYMENT_STATUS.PENDING },
        _sum: { amount: true },
        _count: { id: true },
      }),
      prisma.payment.count({ where: { status: PAYMENT_STATUS.FAILED } }),
      prisma.payment.aggregate({
        where: { status: PAYMENT_STATUS.REFUNDED },
        _sum: { amount: true },
        _count: { id: true },
      }),
    ]);

    return {
      totalTransactions: totalCount,
      verifiedCount: verifiedAgg._count.id || 0,
      verifiedRevenue: Number(verifiedAgg._sum.amount || 0),
      totalGatewayFees: Number(verifiedAgg._sum.gatewayFee || 0),
      totalNetSettled: Number(verifiedAgg._sum.netSettled || 0),
      pendingCount: pendingAgg._count.id || 0,
      pendingAmount: Number(pendingAgg._sum.amount || 0),
      failedCount,
      refundedCount: refundedAgg._count.id || 0,
      refundedAmount: Number(refundedAgg._sum.amount || 0),
    };
  },

  async getStudentSummary(studentId) {
    const [totalTransactions, verifiedAgg, pendingCount, failedCount, refundedAgg] =
      await Promise.all([
        prisma.payment.count({ where: { studentId } }),
        prisma.payment.aggregate({
          where: { studentId, status: PAYMENT_STATUS.VERIFIED },
          _sum: { amount: true },
          _count: { id: true },
        }),
        prisma.payment.count({
          where: { studentId, status: PAYMENT_STATUS.PENDING },
        }),
        prisma.payment.count({
          where: { studentId, status: PAYMENT_STATUS.FAILED },
        }),
        prisma.payment.aggregate({
          where: { studentId, status: PAYMENT_STATUS.REFUNDED },
          _sum: { amount: true },
          _count: { id: true },
        }),
      ]);

    return {
      totalTransactions,
      verifiedCount: verifiedAgg._count.id || 0,
      totalSpent: Number(verifiedAgg._sum.amount || 0),
      pendingCount,
      failedCount,
      refundedCount: refundedAgg._count.id || 0,
      refundedAmount: Number(refundedAgg._sum.amount || 0),
    };
  },

  findByIdentifier(identifier) {
    return prisma.payment.findUnique({
      where: buildIdentifierWhere(identifier),
      include: PAYMENT_DETAIL_INCLUDE,
    });
  },

  findStudentById(id) {
    return prisma.user.findUnique({
      where: { id },
      select: { id: true, name: true, email: true, role: true, organizationId: true },
    });
  },

  findCourseById(id) {
    return prisma.course.findUnique({
      where: { id },
      select: {
        id: true,
        code: true,
        title: true,
        price: true,
        isFree: true,
        organizationId: true,
      },
    });
  },

  findEnrollmentByStudentAndCourse(studentId, courseId) {
    return prisma.enrollment.findUnique({
      where: {
        studentId_courseId: { studentId, courseId },
      },
    });
  },

  createWithEnrollmentAndTimeline({ enrollmentData, paymentData, timelineEntries }) {
    return prisma.$transaction(async (tx) => {
      let enrollmentId = paymentData.enrollmentId || null;

      if (!enrollmentId && enrollmentData) {
        const existingEnrollment = await tx.enrollment.findUnique({
          where: {
            studentId_courseId: {
              studentId: enrollmentData.studentId,
              courseId: enrollmentData.courseId,
            },
          },
        });

        if (existingEnrollment) {
          enrollmentId = existingEnrollment.id;
          if (enrollmentData.forceActive && existingEnrollment.status !== 'ACTIVE') {
            await tx.enrollment.update({
              where: { id: existingEnrollment.id },
              data: { status: 'ACTIVE' },
            });
          }
        } else {
          const createdEnrollment = await tx.enrollment.create({
            data: {
              enrollmentCode: enrollmentData.enrollmentCode,
              studentId: enrollmentData.studentId,
              courseId: enrollmentData.courseId,
              status: enrollmentData.status,
            },
          });
          enrollmentId = createdEnrollment.id;
        }
      }

      return tx.payment.create({
        data: {
          ...paymentData,
          enrollmentId,
          timeline: {
            create: timelineEntries,
          },
        },
        include: PAYMENT_DETAIL_INCLUDE,
      });
    });
  },

  verifyPaymentTransaction({ paymentId, studentId, courseId, existingEnrollmentId, enrollmentCode, timelineEntry }) {
    return prisma.$transaction(async (tx) => {
      let enrollmentId = existingEnrollmentId;

      if (enrollmentId) {
        await tx.enrollment.update({
          where: { id: enrollmentId },
          data: { status: 'ACTIVE' },
        });
      } else {
        const existingEnrollment = await tx.enrollment.findUnique({
          where: {
            studentId_courseId: { studentId, courseId },
          },
        });

        if (existingEnrollment) {
          const updated = await tx.enrollment.update({
            where: { id: existingEnrollment.id },
            data: { status: 'ACTIVE' },
          });
          enrollmentId = updated.id;
        } else {
          const created = await tx.enrollment.create({
            data: {
              enrollmentCode,
              studentId,
              courseId,
              status: 'ACTIVE',
            },
          });
          enrollmentId = created.id;
        }
      }

      return tx.payment.update({
        where: { id: paymentId },
        data: {
          status: PAYMENT_STATUS.VERIFIED,
          enrollmentId,
          timeline: {
            create: timelineEntry,
          },
        },
        include: PAYMENT_DETAIL_INCLUDE,
      });
    });
  },

  refundPaymentTransaction({ paymentId, enrollmentId, refundReason, revokeAccess, timelineEntry }) {
    return prisma.$transaction(async (tx) => {
      if (revokeAccess && enrollmentId) {
        await tx.enrollment.update({
          where: { id: enrollmentId },
          data: { status: 'REVOKED' },
        });
      }

      return tx.payment.update({
        where: { id: paymentId },
        data: {
          status: PAYMENT_STATUS.REFUNDED,
          refundReason,
          refundedAt: new Date(),
          timeline: {
            create: timelineEntry,
          },
        },
        include: PAYMENT_DETAIL_INCLUDE,
      });
    });
  },

  updateStatusWithTimeline({ paymentId, status, timelineEntry }) {
    return prisma.payment.update({
      where: { id: paymentId },
      data: {
        status,
        timeline: {
          create: timelineEntry,
        },
      },
      include: PAYMENT_DETAIL_INCLUDE,
    });
  },
};

module.exports = paymentRepository;