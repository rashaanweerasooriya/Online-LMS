import api, { getApiErrorMessage } from './api';

export const PAYMENT_METHODS = [
  'Visa',
  'Mastercard',
  'Bank Transfer',
  'PayHere Wallet',
];

export const PAYMENT_ORGANIZATIONS = [
  'Horizon Tech Academy',
  'Colombo Business Institute',
  'NextGen IT Labs',
];

const PAYMENT_STATUS_TO_UI = {
  VERIFIED: 'Verified',
  PENDING: 'Pending',
  FAILED: 'Failed',
  REFUNDED: 'Refunded',
};

const ENROLLMENT_STATUS_TO_UI = {
  ACTIVE: 'Active',
  PENDING: 'Pending',
  REJECTED: 'Rejected',
  BLOCKED: 'Blocked',
  REVOKED: 'Revoked',
  COMPLETED: 'Completed',
};

const SYNC_BY_STATUS = {
  VERIFIED: 'Access Granted',
  PENDING: 'Awaiting Review',
  FAILED: 'Access Blocked',
  REFUNDED: 'Access Revoked',
};

const ACCESS_LABEL_BY_STATUS = {
  VERIFIED: 'Access Granted',
  PENDING: 'Awaiting Verification',
  FAILED: 'Payment Declined',
  REFUNDED: 'Refund Processed',
};

const formatDate = (value) => {
  if (!value) return '—';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
};

const formatTime = (value) => {
  if (!value) return '';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
  });
};

const isCurrentMonth = (value) => {
  if (!value) return false;
  const d = new Date(value);
  const now = new Date();
  return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth();
};

const mapApiPaymentToUi = (p) => {
  if (!p) return null;
  const dateStr = formatDate(p.paidAt || p.createdAt);
  const timeStr = formatTime(p.paidAt || p.createdAt);
  const rawStatus = String(p.status || 'PENDING').toUpperCase();

  return {
    id: p.transactionId || String(p.id),
    numericId: p.id,
    gatewayRef: p.gatewayRef || '—',
    studentName: p.student?.name || 'Student',
    studentEmail: p.student?.email || '',
    organization: p.organization?.name || 'Platform HQ',
    course: p.course?.title || 'Course',
    enrollmentId: p.enrollment?.enrollmentCode || '—',
    enrollmentStatus:
      ENROLLMENT_STATUS_TO_UI[p.enrollment?.status] ||
      (rawStatus === 'VERIFIED' ? 'Active' : 'Pending'),
    enrollmentSync: SYNC_BY_STATUS[rawStatus] || 'Awaiting Review',
    accessLabel: ACCESS_LABEL_BY_STATUS[rawStatus] || 'Awaiting Verification',
    methodType: p.methodType || 'Card',
    methodDisplay: p.methodDisplay || p.methodType || 'Card',
    methodFull: p.methodFull || p.methodDisplay || p.methodType || 'Card',
    gateway: p.gateway || 'PayHere',
    currency: p.currency === 'LKR' ? 'LKR (Sri Lankan Rupee)' : p.currency || 'LKR',
    amount: Number(p.amount ?? 0),
    discount: Number(p.discount ?? 0),
    gatewayFee: Number(p.gatewayFee ?? 0),
    netSettled: Number(p.netSettled ?? 0),
    date: dateStr,
    time: timeStr,
    dateTimeFull: timeStr ? `${dateStr} at ${timeStr}` : dateStr,
    period: isCurrentMonth(p.paidAt || p.createdAt) ? 'this_month' : 'older',
    status: PAYMENT_STATUS_TO_UI[rawStatus] || p.status || 'Pending',
    timeline: (p.timeline || []).map((event) => ({
      title: event.title,
      description: event.description,
      timestamp: `${formatDate(event.createdAt)} • ${formatTime(event.createdAt)}`,
      tone: event.tone === 'rose' ? 'red' : event.tone || 'emerald',
    })),
  };
};

export function exportPaymentsCsv(rows, filename = 'online-lms-payments.csv') {
  const header = [
    'Transaction ID',
    'Gateway Ref',
    'Student',
    'Email',
    'Organization',
    'Course',
    'Method',
    'Amount (LKR)',
    'Date',
    'Enrollment Sync',
    'Status',
  ];

  const csvRows = [
    header,
    ...rows.map((r) => [
      r.id,
      r.gatewayRef,
      r.studentName,
      r.studentEmail,
      r.organization,
      r.course,
      r.methodDisplay,
      r.amount,
      `${r.date} ${r.time}`,
      r.enrollmentSync,
      r.status,
    ]),
  ];

  const csvContent = csvRows
    .map((line) =>
      line.map((cell) => `"${String(cell ?? '').replace(/"/g, '""')}"`).join(',')
    )
    .join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

const paymentService = {
  async getPayments(params = {}) {
    try {
      const response = await api.get('/admin/payments', {
        params: { page: 1, limit: 100, ...params },
      });
      const payload = response.data?.data || {};
      const payments = (payload.payments || []).map(mapApiPaymentToUi);
      const s = payload.summary || {};

      const failedRefundedAmount = payments
        .filter((p) => p.status === 'Failed' || p.status === 'Refunded')
        .reduce((sum, p) => sum + p.amount, 0);

      const grossVolume = payments.reduce((sum, p) => sum + p.amount, 0);

      return {
        payments,
        summary: {
          totalRecords: s.totalTransactions ?? payments.length,
          verifiedRevenue: Number(s.verifiedRevenue ?? 0),
          verifiedCount: s.verifiedCount ?? 0,
          pendingCount: s.pendingCount ?? 0,
          pendingAmount: Number(s.pendingAmount ?? 0),
          failedCount: s.failedCount ?? 0,
          grossVolume,
          verifiedNet: Number(s.totalNetSettled ?? 0),
          failedRefundedAmount,
        },
      };
    } catch (error) {
      throw new Error(getApiErrorMessage(error, 'Failed to load payment records.'));
    }
  },

  async getPaymentById(id) {
    try {
      const response = await api.get(`/admin/payments/${id}`);
      const payment = response.data?.data?.payment;
      if (!payment) throw new Error('Payment record not found.');
      return mapApiPaymentToUi(payment);
    } catch (error) {
      throw new Error(getApiErrorMessage(error, 'Unable to load payment details.'));
    }
  },

  async verifyPayment(id, note = '') {
    try {
      const response = await api.patch(`/admin/payments/${id}/verify`, { note });
      return mapApiPaymentToUi(response.data?.data?.payment);
    } catch (error) {
      throw new Error(getApiErrorMessage(error, 'Failed to verify payment.'));
    }
  },

  async issueRefund(id, reason = 'Requested by administrator') {
    try {
      const response = await api.patch(`/admin/payments/${id}/refund`, {
        reason,
        revokeAccess: true,
      });
      return mapApiPaymentToUi(response.data?.data?.payment);
    } catch (error) {
      throw new Error(getApiErrorMessage(error, 'Failed to process refund.'));
    }
  },

  async getStudentPayments(params = {}) {
    try {
      const response = await api.get('/student/payments', {
        params: { page: 1, limit: 100, ...params },
      });
      const payload = response.data?.data || {};
      const payments = (payload.payments || []).map(mapApiPaymentToUi);
      const s = payload.summary || {};

      const pendingAmount = payments
        .filter((p) => p.status === 'Pending')
        .reduce((sum, p) => sum + p.amount, 0);

      return {
        payments,
        summary: {
          totalPaid: Number(s.totalSpent ?? 0),
          verifiedCount: s.verifiedCount ?? 0,
          pendingCount: s.pendingCount ?? 0,
          pendingAmount,
          failedRefundedCount: (s.failedCount ?? 0) + (s.refundedCount ?? 0),
        },
      };
    } catch (error) {
      throw new Error(getApiErrorMessage(error, 'Failed to load your payment history.'));
    }
  },
};

export default paymentService;