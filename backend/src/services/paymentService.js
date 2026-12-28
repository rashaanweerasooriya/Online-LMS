const crypto = require('crypto');
const paymentRepository = require('../repositories/paymentRepository');
const { getPaginationParams, buildPaginationMeta } = require('../utils/pagination');
const AppError = require('../utils/appError');
const { PAYMENT_STATUS, ENROLLMENT_STATUS } = require('../constants/roles');

const VALID_STATUSES = Object.values(PAYMENT_STATUS);
const DEFAULT_FEE_RATE = 0.03;

const round2 = (value) => Math.round((Number(value) + Number.EPSILON) * 100) / 100;

const generateTransactionId = () => {
  const year = new Date().getFullYear();
  const suffix = crypto.randomInt(10000, 100000);
  return `TXN-${year}-${suffix}`;
};

const generateGatewayRef = () => {
  return `PH-GW-${crypto.randomInt(10000000, 99999999)}`;
};

const generateEnrollmentCode = () => {
  const year = new Date().getFullYear();
  const suffix = crypto.randomInt(1000, 10000);
  return `ENR-${year}-${suffix}`;
};

const formatPayment = (payment) => ({
  ...payment,
  amount: Number(payment.amount),
  discount: Number(payment.discount),
  gatewayFee: Number(payment.gatewayFee),
  netSettled: Number(payment.netSettled),
  course: payment.course
    ? {
        ...payment.course,
        price: Number(payment.course.price),
      }
    : null,
});

const buildPaymentFilters = (query = {}, scopedStudentId = null) => {
  const where = {};

  if (scopedStudentId) {
    where.studentId = scopedStudentId;
  }

  if (query.search && String(query.search).trim()) {
    const term = String(query.search).trim();
    where.OR = [
      { transactionId: { contains: term } },
      { gatewayRef: { contains: term } },
      { methodDisplay: { contains: term } },
      { course: { title: { contains: term } } },
      { course: { code: { contains: term } } },
    ];

    if (!scopedStudentId) {
      where.OR.push(
        { student: { name: { contains: term } } },
        { student: { email: { contains: term } } }
      );
    }
  }

  if (query.status && String(query.status).toUpperCase() !== 'ALL') {
    const normalizedStatus = String(query.status).toUpperCase();
    if (VALID_STATUSES.includes(normalizedStatus)) {
      where.status = normalizedStatus;
    }
  }

  if (query.methodType && String(query.methodType).toUpperCase() !== 'ALL') {
    where.methodType = { contains: String(query.methodType).trim() };
  }

  if (!scopedStudentId && query.organizationId && String(query.organizationId) !== 'ALL') {
    const orgId = Number.parseInt(query.organizationId, 10);
    if (!Number.isNaN(orgId) && orgId > 0) {
      where.organizationId = orgId;
    }
  }

  if (query.courseId && String(query.courseId) !== 'ALL') {
    const courseId = Number.parseInt(query.courseId, 10);
    if (!Number.isNaN(courseId) && courseId > 0) {
      where.courseId = courseId;
    }
  }

  if (query.from || query.to) {
    where.paidAt = {};
    if (query.from) {
      const fromDate = new Date(query.from);
      if (!Number.isNaN(fromDate.getTime())) {
        where.paidAt.gte = fromDate;
      }
    }
    if (query.to) {
      const toDate = new Date(query.to);
      if (!Number.isNaN(toDate.getTime())) {
        where.paidAt.lte = toDate;
      }
    }
    if (Object.keys(where.paidAt).length === 0) {
      delete where.paidAt;
    }
  }

  return where;
};

const computeAmounts = ({ basePrice, rawAmount, rawDiscount, rawGatewayFee }) => {
  const amount =
    rawAmount !== undefined && rawAmount !== null && rawAmount !== ''
      ? round2(rawAmount)
      : round2(basePrice);
  const discount =
    rawDiscount !== undefined && rawDiscount !== null && rawDiscount !== ''
      ? round2(rawDiscount)
      : 0;

  const payable = Math.max(0, round2(amount - discount));
  const gatewayFee =
    rawGatewayFee !== undefined && rawGatewayFee !== null && rawGatewayFee !== ''
      ? round2(rawGatewayFee)
      : round2(payable * DEFAULT_FEE_RATE);
  const netSettled = Math.max(0, round2(payable - gatewayFee));

  return { amount: payable, discount, gatewayFee, netSettled };
};

const paymentService = {
  // ---------------- ADMIN PAYMENT MANAGEMENT (FE-08) ----------------

  async listAdminPayments(query = {}) {
    const { page, limit, skip } = getPaginationParams(query, 10, 100);
    const where = buildPaymentFilters(query);

    const [{ payments, total }, summary] = await Promise.all([
      paymentRepository.findPayments({ where, skip, take: limit }),
      paymentRepository.getAdminSummary(),
    ]);

    return {
      payments: payments.map(formatPayment),
      summary,
      pagination: buildPaginationMeta(total, page, limit),
    };
  },

  async getAdminPaymentDetails(identifier) {
    const payment = await paymentRepository.findByIdentifier(identifier);
    if (!payment) {
      throw new AppError('Payment transaction not found.', 404);
    }

    return { payment: formatPayment(payment) };
  },

  async createAdminPayment(payload, adminUser) {
    const studentId = Number(payload.studentId);
    const courseId = Number(payload.courseId);

    const [student, course] = await Promise.all([
      paymentRepository.findStudentById(studentId),
      paymentRepository.findCourseById(courseId),
    ]);

    if (!student) {
      throw new AppError('Selected student was not found.', 404);
    }
    if (!course) {
      throw new AppError('Selected course was not found.', 404);
    }

    const status = payload.status
      ? String(payload.status).toUpperCase()
      : PAYMENT_STATUS.PENDING;

    const { amount, discount, gatewayFee, netSettled } = computeAmounts({
      basePrice: Number(course.price),
      rawAmount: payload.amount,
      rawDiscount: payload.discount,
      rawGatewayFee: payload.gatewayFee,
    });

    const methodType = payload.methodType ? String(payload.methodType).trim() : 'Bank Transfer';
    const methodDisplay = payload.methodDisplay
      ? String(payload.methodDisplay).trim()
      : methodType;
    const methodFull = payload.methodFull ? String(payload.methodFull).trim() : methodDisplay;
    const gateway = payload.gateway
      ? String(payload.gateway).trim()
      : 'Manual / Direct Settlement';

    const timelineEntries = [
      {
        title: 'Payment Recorded',
        description: `Recorded by ${adminUser.name} for ${course.title} (${methodDisplay}).`,
        tone: status === PAYMENT_STATUS.VERIFIED ? 'emerald' : 'amber',
      },
    ];

    if (status === PAYMENT_STATUS.VERIFIED) {
      timelineEntries.push({
        title: 'Course Access Granted',
        description: `Payment verified immediately and course access activated for ${student.name}.`,
        tone: 'emerald',
      });
    }

    const payment = await paymentRepository.createWithEnrollmentAndTimeline({
      enrollmentData: {
        enrollmentCode: generateEnrollmentCode(),
        studentId,
        courseId,
        status:
          status === PAYMENT_STATUS.VERIFIED
            ? ENROLLMENT_STATUS.ACTIVE
            : ENROLLMENT_STATUS.PENDING,
        forceActive: status === PAYMENT_STATUS.VERIFIED,
      },
      paymentData: {
        transactionId: generateTransactionId(),
        gatewayRef: payload.gatewayRef ? String(payload.gatewayRef).trim() : generateGatewayRef(),
        studentId,
        courseId,
        organizationId: course.organizationId || student.organizationId || null,
        amount,
        discount,
        gatewayFee,
        netSettled,
        currency: payload.currency ? String(payload.currency).trim().toUpperCase() : 'LKR',
        methodType,
        methodDisplay,
        methodFull,
        gateway,
        status,
      },
      timelineEntries,
    });

    return { payment: formatPayment(payment) };
  },

  async verifyPayment(identifier, payload = {}, adminUser) {
    const existing = await paymentRepository.findByIdentifier(identifier);
    if (!existing) {
      throw new AppError('Payment transaction not found.', 404);
    }

    if (existing.status === PAYMENT_STATUS.VERIFIED) {
      throw new AppError('This payment is already verified.', 400);
    }

    if (existing.status === PAYMENT_STATUS.REFUNDED) {
      throw new AppError('A refunded payment cannot be verified.', 400);
    }

    const note = payload.note && String(payload.note).trim()
      ? String(payload.note).trim()
      : `Payment verified by ${adminUser.name} and course enrollment activated.`;

    const payment = await paymentRepository.verifyPaymentTransaction({
      paymentId: existing.id,
      studentId: existing.studentId,
      courseId: existing.courseId,
      existingEnrollmentId: existing.enrollmentId,
      enrollmentCode: generateEnrollmentCode(),
      timelineEntry: {
        title: 'Payment Verified & Access Activated',
        description: note,
        tone: 'emerald',
      },
    });

    return { payment: formatPayment(payment) };
  },

  async refundPayment(identifier, payload, adminUser) {
    const existing = await paymentRepository.findByIdentifier(identifier);
    if (!existing) {
      throw new AppError('Payment transaction not found.', 404);
    }

    if (existing.status !== PAYMENT_STATUS.VERIFIED) {
      throw new AppError('Only verified payments can be refunded.', 400);
    }

    const refundReason = String(payload.reason).trim();
    const revokeAccess = payload.revokeAccess !== false;

    const payment = await paymentRepository.refundPaymentTransaction({
      paymentId: existing.id,
      enrollmentId: existing.enrollmentId,
      refundReason,
      revokeAccess,
      timelineEntry: {
        title: 'Refund Issued',
        description: `Refund processed by ${adminUser.name}. Reason: ${refundReason}${
          revokeAccess && existing.enrollmentId ? ' (Course access revoked).' : '.'
        }`,
        tone: 'rose',
      },
    });

    return { payment: formatPayment(payment) };
  },

  async updatePaymentStatus(identifier, payload, adminUser) {
    const existing = await paymentRepository.findByIdentifier(identifier);
    if (!existing) {
      throw new AppError('Payment transaction not found.', 404);
    }

    const nextStatus = String(payload.status).toUpperCase();

    if (nextStatus === PAYMENT_STATUS.VERIFIED) {
      return this.verifyPayment(identifier, payload, adminUser);
    }

    if (nextStatus === PAYMENT_STATUS.REFUNDED) {
      if (!payload.reason || String(payload.reason).trim().length < 3) {
        throw new AppError('Please provide a refund reason to mark a payment as REFUNDED.', 422);
      }
      return this.refundPayment(identifier, payload, adminUser);
    }

    const note = payload.note && String(payload.note).trim()
      ? String(payload.note).trim()
      : `Status updated from ${existing.status} to ${nextStatus} by ${adminUser.name}.`;

    const tone = nextStatus === PAYMENT_STATUS.FAILED ? 'rose' : 'amber';

    const payment = await paymentRepository.updateStatusWithTimeline({
      paymentId: existing.id,
      status: nextStatus,
      timelineEntry: {
        title: `Status Changed to ${nextStatus}`,
        description: note,
        tone,
      },
    });

    return { payment: formatPayment(payment) };
  },

  // ---------------- STUDENT PAYMENT HISTORY (FE-09) ----------------

  async listStudentPayments(studentId, query = {}) {
    const { page, limit, skip } = getPaginationParams(query, 10, 100);
    const where = buildPaymentFilters(query, studentId);

    const [{ payments, total }, summary] = await Promise.all([
      paymentRepository.findPayments({ where, skip, take: limit }),
      paymentRepository.getStudentSummary(studentId),
    ]);

    return {
      payments: payments.map(formatPayment),
      summary,
      pagination: buildPaginationMeta(total, page, limit),
    };
  },

  async getStudentPaymentReceipt(studentId, identifier) {
    const payment = await paymentRepository.findByIdentifier(identifier);
    if (!payment || payment.studentId !== studentId) {
      throw new AppError('Payment receipt not found.', 404);
    }

    return { payment: formatPayment(payment) };
  },

  async createStudentCheckout(studentUser, payload) {
    const courseId = Number(payload.courseId);
    const course = await paymentRepository.findCourseById(courseId);

    if (!course) {
      throw new AppError('Selected course was not found.', 404);
    }

    const { amount, discount, gatewayFee, netSettled } = computeAmounts({
      basePrice: Number(course.price),
      rawDiscount: payload.discount,
    });

    const methodType = payload.methodType ? String(payload.methodType).trim() : 'Visa';
    const methodDisplay = payload.methodDisplay
      ? String(payload.methodDisplay).trim()
      : `${methodType} Checkout`;
    const methodFull = payload.methodFull ? String(payload.methodFull).trim() : methodDisplay;
    const gateway = payload.gateway
      ? String(payload.gateway).trim()
      : 'Integrated Card Gateway (PayHere)';

    const payment = await paymentRepository.createWithEnrollmentAndTimeline({
      enrollmentData: {
        enrollmentCode: generateEnrollmentCode(),
        studentId: studentUser.id,
        courseId,
        status: ENROLLMENT_STATUS.PENDING,
        forceActive: false,
      },
      paymentData: {
        transactionId: generateTransactionId(),
        gatewayRef: generateGatewayRef(),
        studentId: studentUser.id,
        courseId,
        organizationId: course.organizationId || studentUser.organizationId || null,
        amount,
        discount,
        gatewayFee,
        netSettled,
        currency: 'LKR',
        methodType,
        methodDisplay,
        methodFull,
        gateway,
        status: PAYMENT_STATUS.PENDING,
      },
      timelineEntries: [
        {
          title: 'Checkout Initiated',
          description: `${studentUser.name} initiated payment for ${course.title} via ${methodDisplay}.`,
          tone: 'amber',
        },
      ],
    });

    return { payment: formatPayment(payment) };
  },
};

module.exports = paymentService;