import api from './api';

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

let MOCK_PAYMENTS = [
  {
    id: 'TXN-2026-88421',
    gatewayRef: 'PH-GW-99402184',
    studentName: 'Kasun Jayasinghe',
    studentEmail: 'kasun.j@student.lk',
    organization: 'Horizon Tech Academy',
    course: 'Full-Stack React & Node.js',
    enrollmentId: 'ENR-2026-3094',
    enrollmentStatus: 'Active',
    enrollmentSync: 'Access Granted',
    methodType: 'Visa',
    methodDisplay: 'Visa •••• 4242',
    methodFull: 'Visa Debit •••• 4242',
    gateway: 'Integrated Card Gateway (PayHere)',
    currency: 'LKR (Sri Lankan Rupee)',
    amount: 25000,
    discount: 0,
    gatewayFee: 750,
    netSettled: 24250,
    date: 'Dec 6, 2026',
    time: '10:42 AM',
    dateTimeFull: 'Dec 6, 2026 at 10:42 AM',
    period: 'this_month',
    status: 'Verified',
    timeline: [
      {
        title: 'Course Access Granted',
        description:
          'Enrollment ENR-2026-3094 updated from Pending to Active; confirmation notification sent to student.',
        timestamp: 'Dec 6, 2026 • 10:42:19 AM',
        tone: 'emerald',
      },
      {
        title: 'Webhook Signature Verified',
        description:
          'Backend verified gateway hash and confirmed LKR 25,000.00 settlement securely.',
        timestamp: 'Dec 6, 2026 • 10:42:18 AM',
        tone: 'emerald',
      },
      {
        title: 'Gateway Payment Authorized',
        description:
          'Card authorization succeeded via PayHere (Ref: PH-GW-99402184).',
        timestamp: 'Dec 6, 2026 • 10:42:14 AM',
        tone: 'emerald',
      },
      {
        title: 'Checkout Initiated',
        description:
          'Student requested paid enrollment for Full-Stack React & Node.js and reviewed fee breakdown.',
        timestamp: 'Dec 6, 2026 • 10:41:02 AM',
        tone: 'emerald',
      },
    ],
  },
  {
    id: 'TXN-2026-88419',
    gatewayRef: 'BNK-SL-7710293',
    studentName: 'Kavindi Perera',
    studentEmail: 'kavindi.p@student.lk',
    organization: 'Horizon Tech Academy',
    course: 'Applied Data Analytics',
    enrollmentId: 'ENR-2026-3091',
    enrollmentStatus: 'Pending',
    enrollmentSync: 'Awaiting Review',
    methodType: 'Bank Transfer',
    methodDisplay: 'Bank Transfer',
    methodFull: 'Direct Bank Transfer (Commercial Bank)',
    gateway: 'Manual Bank Slip Verification',
    currency: 'LKR (Sri Lankan Rupee)',
    amount: 18500,
    discount: 0,
    gatewayFee: 0,
    netSettled: 18500,
    date: 'Dec 6, 2026',
    time: '09:15 AM',
    dateTimeFull: 'Dec 6, 2026 at 09:15 AM',
    period: 'this_month',
    status: 'Pending',
    timeline: [
      {
        title: 'Awaiting Admin Verification',
        description:
          'Bank transfer slip uploaded by student. Paid course access remains locked until confirmed.',
        timestamp: 'Dec 6, 2026 • 09:15:30 AM',
        tone: 'amber',
      },
      {
        title: 'Checkout Initiated',
        description:
          'Student selected Bank Transfer for Applied Data Analytics.',
        timestamp: 'Dec 6, 2026 • 09:12:05 AM',
        tone: 'emerald',
      },
    ],
  },
  {
    id: 'TXN-2026-88415',
    gatewayRef: 'PH-GW-99401822',
    studentName: 'Nimali Fernando',
    studentEmail: 'nimali.f@student.lk',
    organization: 'Colombo Business Institute',
    course: 'Enterprise Cloud Architecture',
    enrollmentId: 'ENR-2026-3085',
    enrollmentStatus: 'Active',
    enrollmentSync: 'Access Granted',
    methodType: 'Mastercard',
    methodDisplay: 'Mastercard •••• 8810',
    methodFull: 'Mastercard Credit •••• 8810',
    gateway: 'Integrated Card Gateway (PayHere)',
    currency: 'LKR (Sri Lankan Rupee)',
    amount: 32000,
    discount: 0,
    gatewayFee: 960,
    netSettled: 31040,
    date: 'Dec 5, 2026',
    time: '04:50 PM',
    dateTimeFull: 'Dec 5, 2026 at 04:50 PM',
    period: 'this_month',
    status: 'Verified',
    timeline: [
      {
        title: 'Course Access Granted',
        description:
          'Enrollment ENR-2026-3085 activated automatically after gateway confirmation.',
        timestamp: 'Dec 5, 2026 • 04:50:12 PM',
        tone: 'emerald',
      },
      {
        title: 'Gateway Payment Authorized',
        description:
          'Mastercard settlement confirmed via PayHere (Ref: PH-GW-99401822).',
        timestamp: 'Dec 5, 2026 • 04:50:08 PM',
        tone: 'emerald',
      },
    ],
  },
  {
    id: 'TXN-2026-88412',
    gatewayRef: 'PH-GW-99401501',
    studentName: 'Dinuka Silva',
    studentEmail: 'dinuka.s@student.lk',
    organization: 'Horizon Tech Academy',
    course: 'Full-Stack React & Node.js',
    enrollmentId: 'ENR-2026-3080',
    enrollmentStatus: 'Blocked',
    enrollmentSync: 'Access Blocked',
    methodType: 'Visa',
    methodDisplay: 'Visa •••• 1904',
    methodFull: 'Visa Debit •••• 1904',
    gateway: 'Integrated Card Gateway (PayHere)',
    currency: 'LKR (Sri Lankan Rupee)',
    amount: 25000,
    discount: 0,
    gatewayFee: 0,
    netSettled: 0,
    date: 'Dec 4, 2026',
    time: '07:12 PM',
    dateTimeFull: 'Dec 4, 2026 at 07:12 PM',
    period: 'this_month',
    status: 'Failed',
    timeline: [
      {
        title: 'Payment Declined by Issuer',
        description:
          'Card authorization failed (insufficient funds). Course access remains blocked.',
        timestamp: 'Dec 4, 2026 • 07:12:44 PM',
        tone: 'red',
      },
      {
        title: 'Checkout Initiated',
        description:
          'Student attempted paid enrollment for Full-Stack React & Node.js.',
        timestamp: 'Dec 4, 2026 • 07:11:50 PM',
        tone: 'emerald',
      },
    ],
  },
  {
    id: 'TXN-2026-88408',
    gatewayRef: 'PH-GW-99401190',
    studentName: 'Tharindu Mendis',
    studentEmail: 'tharindu.m@student.lk',
    organization: 'NextGen IT Labs',
    course: 'Applied Data Analytics',
    enrollmentId: 'ENR-2026-3074',
    enrollmentStatus: 'Revoked',
    enrollmentSync: 'Access Revoked',
    methodType: 'PayHere Wallet',
    methodDisplay: 'PayHere Wallet',
    methodFull: 'PayHere Digital Wallet',
    gateway: 'Integrated Wallet Gateway (PayHere)',
    currency: 'LKR (Sri Lankan Rupee)',
    amount: 18500,
    discount: 0,
    gatewayFee: 555,
    netSettled: 0,
    date: 'Dec 3, 2026',
    time: '02:28 PM',
    dateTimeFull: 'Dec 3, 2026 at 02:28 PM',
    period: 'this_month',
    status: 'Refunded',
    timeline: [
      {
        title: 'Full Refund Issued',
        description:
          'Admin processed refund of LKR 18,500.00; course access revoked.',
        timestamp: 'Dec 4, 2026 • 10:15:00 AM',
        tone: 'slate',
      },
      {
        title: 'Gateway Payment Authorized',
        description: 'Original payment verified via PayHere Wallet.',
        timestamp: 'Dec 3, 2026 • 02:28:11 PM',
        tone: 'emerald',
      },
    ],
  },
  {
    id: 'TXN-2026-88401',
    gatewayRef: 'PH-GW-99400912',
    studentName: 'Sithmi Perera',
    studentEmail: 'sithmi.p@student.lk',
    organization: 'Colombo Business Institute',
    course: 'Full-Stack React & Node.js',
    enrollmentId: 'ENR-2026-3066',
    enrollmentStatus: 'Active',
    enrollmentSync: 'Access Granted',
    methodType: 'Visa',
    methodDisplay: 'Visa •••• 6721',
    methodFull: 'Visa Credit •••• 6721',
    gateway: 'Integrated Card Gateway (PayHere)',
    currency: 'LKR (Sri Lankan Rupee)',
    amount: 25000,
    discount: 0,
    gatewayFee: 750,
    netSettled: 24250,
    date: 'Dec 2, 2026',
    time: '11:04 AM',
    dateTimeFull: 'Dec 2, 2026 at 11:04 AM',
    period: 'this_month',
    status: 'Verified',
    timeline: [
      {
        title: 'Course Access Granted',
        description:
          'Enrollment ENR-2026-3066 updated to Active after gateway confirmation.',
        timestamp: 'Dec 2, 2026 • 11:04:19 AM',
        tone: 'emerald',
      },
    ],
  },
];

const MOCK_STUDENT_PAYMENTS = [
  {
    id: 'TXN-2026-88430',
    gatewayRef: 'PH-GW-99403112',
    course: 'Full-Stack React & Node.js',
    organization: 'Horizon Tech Academy',
    enrollmentId: 'ENR-2026-3108',
    enrollmentStatus: 'Active',
    accessLabel: 'Access Granted',
    methodType: 'Visa',
    methodDisplay: 'Visa •••• 4242',
    methodFull: 'Visa Debit •••• 4242',
    gateway: 'Integrated Card Gateway (PayHere)',
    currency: 'LKR (Sri Lankan Rupee)',
    amount: 25000,
    discount: 0,
    date: 'Dec 10, 2026',
    time: '02:18 PM',
    dateTimeFull: 'Dec 10, 2026 at 02:18 PM',
    status: 'Verified',
  },
  {
    id: 'TXN-2026-88424',
    gatewayRef: 'BNK-SL-7710418',
    course: 'Applied Data Analytics',
    organization: 'Horizon Tech Academy',
    enrollmentId: 'ENR-2026-3099',
    enrollmentStatus: 'Pending',
    accessLabel: 'Awaiting Verification',
    methodType: 'Bank Transfer',
    methodDisplay: 'Bank Transfer',
    methodFull: 'Direct Bank Transfer (Commercial Bank)',
    gateway: 'Manual Bank Slip Verification',
    currency: 'LKR (Sri Lankan Rupee)',
    amount: 18500,
    discount: 0,
    date: 'Dec 8, 2026',
    time: '11:05 AM',
    dateTimeFull: 'Dec 8, 2026 at 11:05 AM',
    status: 'Pending',
  },
  {
    id: 'TXN-2026-88392',
    gatewayRef: 'PH-GW-99398420',
    course: 'Enterprise Cloud Architecture',
    organization: 'Colombo Business Institute',
    enrollmentId: 'ENR-2026-3041',
    enrollmentStatus: 'Active',
    accessLabel: 'Access Granted',
    methodType: 'Mastercard',
    methodDisplay: 'Mastercard •••• 8810',
    methodFull: 'Mastercard Credit •••• 8810',
    gateway: 'Integrated Card Gateway (PayHere)',
    currency: 'LKR (Sri Lankan Rupee)',
    amount: 32000,
    discount: 0,
    date: 'Nov 24, 2026',
    time: '04:40 PM',
    dateTimeFull: 'Nov 24, 2026 at 04:40 PM',
    status: 'Verified',
  },
  {
    id: 'TXN-2026-88351',
    gatewayRef: 'PH-GW-99391004',
    course: 'Cybersecurity & IS Audit Essentials',
    organization: 'Colombo Business Institute',
    enrollmentId: 'ENR-2026-2988',
    enrollmentStatus: 'Active',
    accessLabel: 'Access Granted',
    methodType: 'PayHere Wallet',
    methodDisplay: 'PayHere Wallet',
    methodFull: 'PayHere Digital Wallet',
    gateway: 'Integrated Wallet Gateway (PayHere)',
    currency: 'LKR (Sri Lankan Rupee)',
    amount: 22000,
    discount: 2000,
    date: 'Nov 12, 2026',
    time: '09:30 AM',
    dateTimeFull: 'Nov 12, 2026 at 09:30 AM',
    status: 'Verified',
  },
  {
    id: 'TXN-2026-88310',
    gatewayRef: 'PH-GW-99384219',
    course: 'Database Design with MySQL & Prisma',
    organization: 'Horizon Tech Academy',
    enrollmentId: 'ENR-2026-2915',
    enrollmentStatus: 'Blocked',
    accessLabel: 'Payment Declined',
    methodType: 'Visa',
    methodDisplay: 'Visa •••• 1904',
    methodFull: 'Visa Debit •••• 1904',
    gateway: 'Integrated Card Gateway (PayHere)',
    currency: 'LKR (Sri Lankan Rupee)',
    amount: 15000,
    discount: 0,
    date: 'Oct 29, 2026',
    time: '06:12 PM',
    dateTimeFull: 'Oct 29, 2026 at 06:12 PM',
    status: 'Failed',
  },
  {
    id: 'TXN-2026-88274',
    gatewayRef: 'PH-GW-99379102',
    course: 'Legacy SQL Administration 2024',
    organization: 'Horizon Tech Academy',
    enrollmentId: 'ENR-2026-2860',
    enrollmentStatus: 'Revoked',
    accessLabel: 'Refund Processed',
    methodType: 'PayHere Wallet',
    methodDisplay: 'PayHere Wallet',
    methodFull: 'PayHere Digital Wallet',
    gateway: 'Integrated Wallet Gateway (PayHere)',
    currency: 'LKR (Sri Lankan Rupee)',
    amount: 15000,
    discount: 0,
    date: 'Oct 14, 2026',
    time: '01:55 PM',
    dateTimeFull: 'Oct 14, 2026 at 01:55 PM',
    status: 'Refunded',
  },
];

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
      r.date + ' ' + r.time,
      r.enrollmentSync,
      r.status,
    ]),
  ];

  const csvContent = csvRows
    .map((line) =>
      line
        .map((cell) => '"' + String(cell ?? '').replace(/"/g, '""') + '"')
        .join(',')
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
      const response = await api.get('/admin/payments', { params });
      return response.data;
    } catch {
      const verified = MOCK_PAYMENTS.filter((p) => p.status === 'Verified');
      const pending = MOCK_PAYMENTS.filter((p) => p.status === 'Pending');
      const failed = MOCK_PAYMENTS.filter((p) => p.status === 'Failed');
      const failedOrRefunded = MOCK_PAYMENTS.filter(
        (p) => p.status === 'Failed' || p.status === 'Refunded'
      );

      const verifiedRevenue = verified.reduce((sum, p) => sum + p.amount, 0);
      const verifiedNet = verified.reduce((sum, p) => sum + p.netSettled, 0);
      const pendingAmount = pending.reduce((sum, p) => sum + p.amount, 0);
      const failedRefundedAmount = failedOrRefunded.reduce(
        (sum, p) => sum + p.amount,
        0
      );
      const grossVolume = MOCK_PAYMENTS.reduce((sum, p) => sum + p.amount, 0);

      return {
        payments: [...MOCK_PAYMENTS],
        summary: {
          totalRecords: MOCK_PAYMENTS.length,
          verifiedRevenue,
          verifiedCount: verified.length,
          pendingCount: pending.length,
          pendingAmount,
          failedCount: failed.length,
          grossVolume,
          verifiedNet,
          failedRefundedAmount,
        },
      };
    }
  },

  async getPaymentById(id) {
    try {
      const response = await api.get('/admin/payments/' + id);
      return response.data;
    } catch {
      const found = MOCK_PAYMENTS.find((p) => String(p.id) === String(id));
      if (!found) throw new Error('Payment record not found.');
      return { ...found, timeline: [...(found.timeline || [])] };
    }
  },

  async issueRefund(id, reason = 'Requested by administrator') {
    try {
      const response = await api.post('/admin/payments/' + id + '/refund', {
        reason,
      });
      return response.data;
    } catch {
      let updated = null;
      const nowLabel = new Date().toLocaleString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });

      MOCK_PAYMENTS = MOCK_PAYMENTS.map((p) => {
        if (String(p.id) !== String(id)) return p;
        updated = {
          ...p,
          status: 'Refunded',
          enrollmentStatus: 'Revoked',
          enrollmentSync: 'Access Revoked',
          netSettled: 0,
          timeline: [
            {
              title: 'Full Refund Issued',
              description:
                'LKR ' +
                p.amount.toLocaleString() +
                '.00 refunded (' +
                reason +
                '). Course access revoked.',
              timestamp: nowLabel,
              tone: 'slate',
            },
            ...(p.timeline || []),
          ],
        };
        return updated;
      });

      if (!updated) throw new Error('Payment record not found.');
      return updated;
    }
  },

  async getStudentPayments(params = {}) {
    try {
      const response = await api.get('/student/payments', { params });
      return response.data;
    } catch {
      const verified = MOCK_STUDENT_PAYMENTS.filter(
        (p) => p.status === 'Verified'
      );
      const pending = MOCK_STUDENT_PAYMENTS.filter(
        (p) => p.status === 'Pending'
      );
      const failedOrRefunded = MOCK_STUDENT_PAYMENTS.filter(
        (p) => p.status === 'Failed' || p.status === 'Refunded'
      );

      const totalPaid = verified.reduce(
        (sum, p) => sum + (p.amount - (p.discount || 0)),
        0
      );
      const pendingAmount = pending.reduce((sum, p) => sum + p.amount, 0);

      return {
        payments: [...MOCK_STUDENT_PAYMENTS],
        summary: {
          totalPaid,
          verifiedCount: verified.length,
          pendingCount: pending.length,
          pendingAmount,
          failedRefundedCount: failedOrRefunded.length,
        },
      };
    }
  },
};

export default paymentService;