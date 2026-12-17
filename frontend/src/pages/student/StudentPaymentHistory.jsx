import { useEffect, useMemo, useState } from 'react';
import {
  CreditCard,
  CheckCircle2,
  Clock,
  XCircle,
  Search,
  Eye,
  Download,
  ChevronDown,
  Printer,
  X,
  ShieldCheck,
  AlertCircle,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import paymentService, { PAYMENT_METHODS } from '../../services/paymentService';
import LoadingSpinner from '../../components/project-specific/LoadingSpinner';
import ErrorAlert from '../../components/project-specific/ErrorAlert';

const PAGE_SIZE = 5;

const STATUS_BADGE_STYLES = {
  Verified: 'bg-emerald-50 text-emerald-700',
  Pending: 'bg-amber-50 text-amber-700',
  Failed: 'bg-red-50 text-red-600',
  Refunded: 'bg-slate-100 text-slate-600',
};

const ACCESS_DOT_STYLES = {
  'Access Granted': { dot: 'bg-emerald-500', text: 'text-emerald-700' },
  'Awaiting Verification': { dot: 'bg-amber-500', text: 'text-amber-700' },
  'Payment Declined': { dot: 'bg-red-500', text: 'text-red-600' },
  'Refund Processed': { dot: 'bg-slate-400', text: 'text-slate-600' },
};

export default function StudentPaymentHistory() {
  const { user } = useAuth();

  const studentName = user?.name || 'Eshan Silva';
  const studentEmail = user?.email || 'eshan.silva@student.lk';

  const [payments, setPayments] = useState([]);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Filters & pagination
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [methodFilter, setMethodFilter] = useState('All');
  const [currentPage, setCurrentPage] = useState(1);

  // Receipt modal
  const [selectedPayment, setSelectedPayment] = useState(null);

  const loadPayments = async () => {
    try {
      setLoading(true);
      setError('');
      const res = await paymentService.getStudentPayments();
      setPayments(res.payments || []);
      setSummary(res.summary || null);
    } catch (err) {
      setError(err?.message || 'Failed to load your payment history.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPayments();
  }, []);

  const filteredPayments = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return payments.filter((p) => {
      const matchesSearch =
        !q ||
        p.id.toLowerCase().includes(q) ||
        p.course.toLowerCase().includes(q) ||
        p.organization.toLowerCase().includes(q) ||
        p.gatewayRef.toLowerCase().includes(q);
      const matchesStatus = statusFilter === 'All' || p.status === statusFilter;
      const matchesMethod = methodFilter === 'All' || p.methodType === methodFilter;
      return matchesSearch && matchesStatus && matchesMethod;
    });
  }, [payments, searchQuery, statusFilter, methodFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredPayments.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);

  const paginatedPayments = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filteredPayments.slice(start, start + PAGE_SIZE);
  }, [filteredPayments, safePage]);

  const handleResetFilters = () => {
    setSearchQuery('');
    setStatusFilter('All');
    setMethodFilter('All');
    setCurrentPage(1);
  };

  const handleExportCsv = () => {
    const header = [
      'Transaction ID',
      'Gateway Ref',
      'Course',
      'Organization',
      'Method',
      'Amount (LKR)',
      'Discount (LKR)',
      'Net Paid (LKR)',
      'Date',
      'Access Status',
      'Payment Status',
    ];

    const rows = [
      header,
      ...filteredPayments.map((p) => [
        p.id,
        p.gatewayRef,
        p.course,
        p.organization,
        p.methodDisplay,
        p.amount,
        p.discount || 0,
        p.amount - (p.discount || 0),
        `${p.date} ${p.time}`,
        p.accessLabel,
        p.status,
      ]),
    ];

    const csvContent = rows
      .map((line) =>
        line.map((cell) => `"${String(cell ?? '').replace(/"/g, '""')}"`).join(',')
      )
      .join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'my-payment-history.csv';
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleDownloadReceipt = (payment) => {
    const netAmount = payment.amount - (payment.discount || 0);
    const receiptText = [
      'ONLINE LMS — STUDENT PAYMENT RECEIPT',
      '====================================',
      `Transaction ID : ${payment.id}`,
      `Gateway Ref    : ${payment.gatewayRef}`,
      `Date & Time    : ${payment.dateTimeFull}`,
      `Student        : ${studentName} (${studentEmail})`,
      `Organization   : ${payment.organization}`,
      `Course         : ${payment.course}`,
      `Enrollment ID  : ${payment.enrollmentId}`,
      `Payment Method : ${payment.methodFull}`,
      `Course Fee     : LKR ${payment.amount.toLocaleString()}.00`,
      `Discount       : LKR ${(payment.discount || 0).toLocaleString()}.00`,
      `Total Paid     : LKR ${netAmount.toLocaleString()}.00`,
      `Status         : ${payment.status}`,
      `Course Access  : ${payment.accessLabel}`,
    ].join('\n');

    const blob = new Blob([receiptText], { type: 'text/plain;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `receipt-${payment.id}.txt`;
    link.click();
    URL.revokeObjectURL(url);
  };

  if (loading && payments.length === 0) {
    return <LoadingSpinner message="Loading your payment history..." />;
  }

  if (error && payments.length === 0) {
    return <ErrorAlert message={error} onRetry={loadPayments} />;
  }

  const kpiCards = [
    {
      label: 'Total Paid',
      value: `LKR ${(summary?.totalPaid ?? 0).toLocaleString()}`,
      subtext: `${summary?.verifiedCount ?? 0} verified course payments`,
      icon: CreditCard,
      iconBg: 'bg-blue-50',
      iconColor: 'text-blue-600',
    },
    {
      label: 'Completed Payments',
      value: (summary?.verifiedCount ?? 0).toLocaleString(),
      subtext: 'Course access unlocked',
      icon: CheckCircle2,
      iconBg: 'bg-emerald-50',
      iconColor: 'text-emerald-600',
    },
    {
      label: 'Pending Verification',
      value: (summary?.pendingCount ?? 0).toLocaleString(),
      subtext: `LKR ${(summary?.pendingAmount ?? 0).toLocaleString()} under review`,
      icon: Clock,
      iconBg: 'bg-amber-50',
      iconColor: 'text-amber-600',
    },
    {
      label: 'Failed / Refunded',
      value: (summary?.failedRefundedCount ?? 0).toLocaleString(),
      subtext: 'Declined or refunded entries',
      icon: XCircle,
      iconBg: 'bg-red-50',
      iconColor: 'text-red-500',
    },
  ];

  const startIndex = filteredPayments.length === 0 ? 0 : (safePage - 1) * PAGE_SIZE + 1;
  const endIndex = Math.min(safePage * PAGE_SIZE, filteredPayments.length);

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            Payment History
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Track your course enrollment payments, verification status, and downloadable receipts.
          </p>
        </div>

        <button
          type="button"
          onClick={handleExportCsv}
          className="inline-flex h-10 items-center gap-2 self-start rounded-lg bg-blue-600 px-4 text-sm font-medium text-white shadow-xs transition hover:bg-blue-700 sm:self-auto"
        >
          <Download className="h-4 w-4" />
          Export Statement
        </button>
      </div>

      {error && <ErrorAlert message={error} onRetry={loadPayments} />}

      {/* 4 Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {kpiCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="rounded-xl border border-slate-200 bg-white p-5"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-xs font-medium text-slate-500">{card.label}</p>
                  <p className="mt-2.5 truncate text-2xl font-bold tracking-tight text-slate-900">
                    {card.value}
                  </p>
                </div>
                <div
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${card.iconBg}`}
                >
                  <Icon className={`h-4 w-4 ${card.iconColor}`} />
                </div>
              </div>
              <p className="mt-2 text-xs text-slate-500">{card.subtext}</p>
            </div>
          );
        })}
      </div>

      {/* Payments Table Card */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        {/* Search & Filters */}
        <div className="flex flex-col gap-3 border-b border-slate-200 p-4 md:flex-row md:items-center md:justify-between">
          <div className="relative w-full md:max-w-sm">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Search TXN ID, course, or reference..."
              className="h-10 w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 text-sm text-slate-700 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative">
              <select
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setCurrentPage(1);
                }}
                aria-label="Filter by payment status"
                className="h-10 appearance-none rounded-lg border border-slate-200 bg-white pl-3 pr-8 text-sm text-slate-700 focus:border-blue-500 focus:outline-none"
              >
                <option value="All">All Statuses</option>
                <option value="Verified">Verified</option>
                <option value="Pending">Pending</option>
                <option value="Failed">Failed</option>
                <option value="Refunded">Refunded</option>
              </select>
              <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            </div>

            <div className="relative">
              <select
                value={methodFilter}
                onChange={(e) => {
                  setMethodFilter(e.target.value);
                  setCurrentPage(1);
                }}
                aria-label="Filter by payment method"
                className="h-10 appearance-none rounded-lg border border-slate-200 bg-white pl-3 pr-8 text-sm text-slate-700 focus:border-blue-500 focus:outline-none"
              >
                <option value="All">All Methods</option>
                {PAYMENT_METHODS.map((method) => (
                  <option key={method} value={method}>
                    {method}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            </div>

            <button
              type="button"
              onClick={handleResetFilters}
              className="h-10 rounded-lg border border-slate-200 bg-white px-3.5 text-sm font-medium text-slate-600 transition hover:bg-slate-50"
            >
              Reset
            </button>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[880px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/80 text-xs font-semibold text-slate-600">
                <th className="py-3 pl-5 pr-4">Transaction ID</th>
                <th className="px-4 py-3">Course &amp; Organization</th>
                <th className="px-4 py-3">Method</th>
                <th className="px-4 py-3">Amount</th>
                <th className="px-4 py-3">Payment Date</th>
                <th className="px-4 py-3">Course Access</th>
                <th className="px-4 py-3">Status</th>
                <th className="py-3 pl-4 pr-5 text-right">Receipt</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {paginatedPayments.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-sm text-slate-500">
                    No payment transactions match your current filters.
                  </td>
                </tr>
              ) : (
                paginatedPayments.map((payment) => {
                  const netPaid = payment.amount - (payment.discount || 0);
                  const accessStyle = ACCESS_DOT_STYLES[payment.accessLabel] || {
                    dot: 'bg-slate-400',
                    text: 'text-slate-600',
                  };

                  return (
                    <tr key={payment.id} className="transition hover:bg-slate-50/60">
                      <td className="py-3.5 pl-5 pr-4">
                        <button
                          type="button"
                          onClick={() => setSelectedPayment(payment)}
                          className="font-mono text-xs font-semibold text-blue-600 hover:underline"
                        >
                          {payment.id}
                        </button>
                        <p className="font-mono text-[11px] text-slate-400">
                          {payment.gatewayRef}
                        </p>
                      </td>

                      <td className="px-4 py-3.5">
                        <p className="font-semibold text-slate-800">{payment.course}</p>
                        <p className="text-xs text-slate-500">{payment.organization}</p>
                      </td>

                      <td className="px-4 py-3.5 text-slate-600">
                        {payment.methodDisplay}
                      </td>

                      <td className="px-4 py-3.5">
                        <p className="font-semibold text-slate-800">
                          LKR {netPaid.toLocaleString()}
                        </p>
                        {payment.discount > 0 && (
                          <p className="text-[11px] text-emerald-600">
                            Saved LKR {payment.discount.toLocaleString()}
                          </p>
                        )}
                      </td>

                      <td className="px-4 py-3.5 text-slate-500">
                        <p>{payment.date}</p>
                        <p className="text-xs text-slate-400">{payment.time}</p>
                      </td>

                      <td className="px-4 py-3.5">
                        <span
                          className={`inline-flex items-center gap-1.5 text-xs font-medium ${accessStyle.text}`}
                        >
                          <span className={`h-2 w-2 rounded-full ${accessStyle.dot}`} />
                          {payment.accessLabel}
                        </span>
                      </td>

                      <td className="px-4 py-3.5">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${
                            STATUS_BADGE_STYLES[payment.status] ||
                            'bg-slate-100 text-slate-600'
                          }`}
                        >
                          {payment.status}
                        </span>
                      </td>

                      <td className="py-3.5 pl-4 pr-5">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            title="View receipt details"
                            onClick={() => setSelectedPayment(payment)}
                            className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-blue-600 transition hover:border-blue-200 hover:bg-blue-50"
                          >
                            <Eye className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            title="Download receipt"
                            onClick={() => handleDownloadReceipt(payment)}
                            className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition hover:border-slate-300 hover:bg-slate-50"
                          >
                            <Download className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer */}
        <div className="flex flex-col items-center justify-between gap-3 border-t border-slate-200 px-5 py-3.5 text-xs text-slate-500 sm:flex-row">
          <p>
            Showing <span className="font-medium text-slate-700">{startIndex}</span> to{' '}
            <span className="font-medium text-slate-700">{endIndex}</span> of{' '}
            <span className="font-medium text-slate-700">{filteredPayments.length}</span>{' '}
            transactions
          </p>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              className="h-8 rounded-lg border border-slate-200 px-3 text-xs font-medium text-slate-600 transition hover:bg-slate-50 disabled:opacity-40"
            >
              Prev
            </button>

            {Array.from({ length: totalPages }, (_, idx) => idx + 1).map((pageNum) => (
              <button
                key={pageNum}
                type="button"
                onClick={() => setCurrentPage(pageNum)}
                className={`h-8 min-w-8 rounded-lg border px-2.5 text-xs font-medium transition ${
                  pageNum === safePage
                    ? 'border-blue-600 bg-blue-600 text-white'
                    : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                {pageNum}
              </button>
            ))}

            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              className="h-8 rounded-lg border border-slate-200 px-3 text-xs font-medium text-slate-600 transition hover:bg-slate-50 disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      </div>

      {/* Receipt Details Modal */}
      {selectedPayment && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4">
          <div className="w-full max-w-lg rounded-xl border border-slate-200 bg-white p-6 shadow-xl">
            <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-4">
              <div>
                <p className="text-xs font-medium text-slate-500">Payment Receipt</p>
                <h2 className="mt-0.5 font-mono text-lg font-bold text-slate-900">
                  {selectedPayment.id}
                </h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  {selectedPayment.dateTimeFull}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedPayment(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <dl className="mt-4 space-y-2.5 text-sm">
              <div className="flex items-center justify-between gap-4">
                <dt className="text-slate-500">Student</dt>
                <dd className="font-medium text-slate-800">{studentName}</dd>
              </div>
              <div className="flex items-center justify-between gap-4">
                <dt className="text-slate-500">Course</dt>
                <dd className="text-right font-medium text-slate-800">
                  {selectedPayment.course}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-4">
                <dt className="text-slate-500">Organization</dt>
                <dd className="font-medium text-slate-800">
                  {selectedPayment.organization}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-4">
                <dt className="text-slate-500">Enrollment ID</dt>
                <dd className="font-mono font-medium text-slate-800">
                  {selectedPayment.enrollmentId}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-4">
                <dt className="text-slate-500">Gateway Reference</dt>
                <dd className="font-mono font-medium text-slate-800">
                  {selectedPayment.gatewayRef}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-4">
                <dt className="text-slate-500">Payment Method</dt>
                <dd className="font-medium text-slate-800">
                  {selectedPayment.methodFull}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-4">
                <dt className="text-slate-500">Course Tuition Fee</dt>
                <dd className="font-medium text-slate-800">
                  LKR {selectedPayment.amount.toLocaleString()}.00
                </dd>
              </div>
              {selectedPayment.discount > 0 && (
                <div className="flex items-center justify-between gap-4">
                  <dt className="text-slate-500">Discount / Promo</dt>
                  <dd className="font-medium text-emerald-600">
                    - LKR {selectedPayment.discount.toLocaleString()}.00
                  </dd>
                </div>
              )}
              <div className="flex items-center justify-between gap-4 border-t border-slate-100 pt-3">
                <dt className="font-semibold text-slate-800">Total Paid</dt>
                <dd className="text-base font-bold text-blue-600">
                  LKR{' '}
                  {(
                    selectedPayment.amount - (selectedPayment.discount || 0)
                  ).toLocaleString()}
                  .00
                </dd>
              </div>
            </dl>

            {/* Status Notice */}
            {selectedPayment.status === 'Verified' ? (
              <div className="mt-4 flex items-start gap-2 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-800">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                <p>
                  Payment verified. Your course enrollment is active and all learning
                  materials are unlocked.
                </p>
              </div>
            ) : (
              <div className="mt-4 flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                <p>
                  Current status: <span className="font-semibold">{selectedPayment.status}</span>{' '}
                  ({selectedPayment.accessLabel}). Contact support if you need help with
                  this transaction.
                </p>
              </div>
            )}

            <div className="mt-5 flex flex-wrap justify-end gap-2.5">
              <button
                type="button"
                onClick={() => handleDownloadReceipt(selectedPayment)}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                <Download className="h-3.5 w-3.5" />
                Download Receipt
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 text-xs font-medium text-white hover:bg-blue-700"
              >
                <Printer className="h-3.5 w-3.5" />
                Print / Save PDF
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}