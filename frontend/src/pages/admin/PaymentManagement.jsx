import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  CreditCard,
  CheckCircle2,
  Clock,
  XCircle,
  Search,
  Eye,
  Download,
  ChevronDown,
} from 'lucide-react';
import paymentService, {
  PAYMENT_METHODS,
  exportPaymentsCsv,
} from '../../services/paymentService';
import LoadingSpinner from '../../components/project-specific/LoadingSpinner';
import ErrorAlert from '../../components/project-specific/ErrorAlert';

const PAGE_SIZE = 5;

const PAYMENT_STATUS_STYLES = {
  Verified: 'bg-emerald-50 text-emerald-700',
  Pending: 'bg-amber-50 text-amber-700',
  Failed: 'bg-red-50 text-red-600',
  Refunded: 'bg-slate-100 text-slate-600',
};

export default function PaymentManagement() {
  const navigate = useNavigate();

  const [payments, setPayments] = useState([]);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Filters & pagination
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [methodFilter, setMethodFilter] = useState('All');
  const [periodFilter, setPeriodFilter] = useState('this_month');
  const [currentPage, setCurrentPage] = useState(1);

  const loadPayments = async () => {
    try {
      setLoading(true);
      setError('');
      const res = await paymentService.getPayments();
      setPayments(res.payments || []);
      setSummary(res.summary || null);
    } catch (err) {
      setError(err?.message || 'Failed to load payment records.');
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
        p.studentName.toLowerCase().includes(q) ||
        p.studentEmail.toLowerCase().includes(q) ||
        p.course.toLowerCase().includes(q);
      const matchesStatus = statusFilter === 'All' || p.status === statusFilter;
      const matchesMethod = methodFilter === 'All' || p.methodType === methodFilter;
      const matchesPeriod = periodFilter === 'all' || p.period === periodFilter;
      return matchesSearch && matchesStatus && matchesMethod && matchesPeriod;
    });
  }, [payments, searchQuery, statusFilter, methodFilter, periodFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredPayments.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);

  const paginatedPayments = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filteredPayments.slice(start, start + PAGE_SIZE);
  }, [filteredPayments, safePage]);

  const handleDownloadReceipt = (payment) => {
    const receiptText = [
      'ONLINE LMS — OFFICIAL PAYMENT RECEIPT',
      '=====================================',
      `Transaction ID : ${payment.id}`,
      `Gateway Ref    : ${payment.gatewayRef}`,
      `Date & Time    : ${payment.dateTimeFull}`,
      `Student        : ${payment.studentName} (${payment.studentEmail})`,
      `Organization   : ${payment.organization}`,
      `Course         : ${payment.course}`,
      `Method         : ${payment.methodFull}`,
      `Amount Paid    : LKR ${payment.amount.toLocaleString()}.00`,
      `Status         : ${payment.status}`,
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
    return <LoadingSpinner message="Loading payment records..." />;
  }

  if (error && payments.length === 0) {
    return <ErrorAlert message={error} onRetry={loadPayments} />;
  }

  const kpiCards = [
    {
      label: 'Total Verified Revenue',
      value: `LKR ${(summary?.verifiedRevenue ?? 0).toLocaleString()}`,
      subtext: `${summary?.verifiedCount ?? 0} confirmed course payments`,
      icon: CreditCard,
      iconBg: 'bg-blue-50',
      iconColor: 'text-blue-600',
    },
    {
      label: 'Completed Payments',
      value: (summary?.verifiedCount ?? 0).toLocaleString(),
      subtext: 'Enrollments automatically activated',
      icon: CheckCircle2,
      iconBg: 'bg-emerald-50',
      iconColor: 'text-emerald-600',
    },
    {
      label: 'Pending Verification',
      value: (summary?.pendingCount ?? 0).toLocaleString(),
      subtext: `LKR ${(summary?.pendingAmount ?? 0).toLocaleString()} awaiting confirmation`,
      icon: Clock,
      iconBg: 'bg-amber-50',
      iconColor: 'text-amber-600',
    },
    {
      label: 'Failed / Declined',
      value: (summary?.failedCount ?? 0).toLocaleString(),
      subtext: 'Paid course access blocked',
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
            Payments
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Monitor paid course enrollments, verify gateway confirmations, and review payment records.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => navigate('/admin/payments/history')}
            className="h-10 rounded-lg border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
          >
            Transaction History
          </button>
          <button
            type="button"
            onClick={() => exportPaymentsCsv(filteredPayments)}
            className="h-10 rounded-lg bg-blue-600 px-4 text-sm font-medium text-white shadow-xs transition hover:bg-blue-700"
          >
            Export Report
          </button>
        </div>
      </div>

      {error && <ErrorAlert message={error} onRetry={loadPayments} />}

      {/* 4 Summary KPI Cards */}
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

      {/* Sub-navigation Tabs */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          className="rounded-lg bg-blue-50 px-3.5 py-2 text-xs font-semibold text-blue-600"
        >
          Payment List ({summary?.totalRecords ?? payments.length})
        </button>
        <button
          type="button"
          onClick={() => navigate('/admin/payments/history')}
          className="rounded-lg px-3.5 py-2 text-xs font-medium text-slate-600 transition hover:bg-slate-100"
        >
          Transaction History &amp; Audit Ledger
        </button>
      </div>

      {/* Payments Table Card */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        {/* Search & Filters Toolbar */}
        <div className="flex flex-col gap-3 border-b border-slate-200 p-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative w-full lg:max-w-sm">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Search TXN ID, student, or course..."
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
                aria-label="Filter by status"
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

            <div className="relative">
              <select
                value={periodFilter}
                onChange={(e) => {
                  setPeriodFilter(e.target.value);
                  setCurrentPage(1);
                }}
                aria-label="Filter by time period"
                className="h-10 appearance-none rounded-lg border border-slate-200 bg-white pl-3 pr-8 text-sm text-slate-700 focus:border-blue-500 focus:outline-none"
              >
                <option value="this_month">This Month</option>
                <option value="all">All Time</option>
              </select>
              <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            </div>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[920px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/80 text-xs font-semibold text-slate-600">
                <th className="py-3 pl-5 pr-4">Transaction ID</th>
                <th className="px-4 py-3">Student</th>
                <th className="px-4 py-3">Course</th>
                <th className="px-4 py-3">Method</th>
                <th className="px-4 py-3">Amount</th>
                <th className="px-4 py-3">Payment Date</th>
                <th className="px-4 py-3">Status</th>
                <th className="py-3 pl-4 pr-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {paginatedPayments.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-sm text-slate-500">
                    No payment records match your current search or filter criteria.
                  </td>
                </tr>
              ) : (
                paginatedPayments.map((payment) => (
                  <tr key={payment.id} className="transition hover:bg-slate-50/60">
                    <td className="py-3.5 pl-5 pr-4">
                      <button
                        type="button"
                        onClick={() => navigate(`/admin/payments/${payment.id}`)}
                        className="font-mono text-xs font-semibold text-blue-600 hover:underline"
                      >
                        {payment.id}
                      </button>
                    </td>

                    <td className="px-4 py-3.5">
                      <p className="font-semibold text-slate-800">
                        {payment.studentName}
                      </p>
                      <p className="text-xs text-slate-500">{payment.studentEmail}</p>
                    </td>

                    <td className="px-4 py-3.5 text-slate-600">{payment.course}</td>

                    <td className="px-4 py-3.5 text-slate-600">
                      {payment.methodDisplay}
                    </td>

                    <td className="px-4 py-3.5 font-semibold text-slate-800">
                      LKR {payment.amount.toLocaleString()}
                    </td>

                    <td className="px-4 py-3.5 text-slate-500">{payment.date}</td>

                    <td className="px-4 py-3.5">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${
                          PAYMENT_STATUS_STYLES[payment.status] ||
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
                          title="View payment details"
                          onClick={() => navigate(`/admin/payments/${payment.id}`)}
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
                ))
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
            payment records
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
    </div>
  );
}