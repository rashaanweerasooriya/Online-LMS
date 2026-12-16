import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Calendar, ChevronDown } from 'lucide-react';
import paymentService, {
  PAYMENT_ORGANIZATIONS,
  exportPaymentsCsv,
} from '../../services/paymentService';
import LoadingSpinner from '../../components/project-specific/LoadingSpinner';
import ErrorAlert from '../../components/project-specific/ErrorAlert';

const PAGE_SIZE = 6;

const STATUS_BADGE_STYLES = {
  Verified: 'bg-emerald-50 text-emerald-700',
  Pending: 'bg-amber-50 text-amber-700',
  Failed: 'bg-red-50 text-red-600',
  Refunded: 'bg-slate-100 text-slate-600',
};

const SYNC_STYLES = {
  'Access Granted': { dot: 'bg-emerald-500', text: 'text-emerald-700' },
  'Awaiting Review': { dot: 'bg-amber-500', text: 'text-amber-700' },
  'Access Blocked': { dot: 'bg-red-500', text: 'text-red-600' },
  'Access Revoked': { dot: 'bg-red-500', text: 'text-red-600' },
};

export default function TransactionHistory() {
  const navigate = useNavigate();

  const [payments, setPayments] = useState([]);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [searchQuery, setSearchQuery] = useState('');
  const [orgFilter, setOrgFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [currentPage, setCurrentPage] = useState(1);

  const loadPayments = async () => {
    try {
      setLoading(true);
      setError('');
      const res = await paymentService.getPayments();
      setPayments(res.payments || []);
      setSummary(res.summary || null);
    } catch (err) {
      setError(err?.message || 'Failed to load transaction history.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPayments();
  }, []);

  const filteredRecords = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return payments.filter((p) => {
      const matchesSearch =
        !q ||
        p.id.toLowerCase().includes(q) ||
        p.gatewayRef.toLowerCase().includes(q) ||
        p.studentName.toLowerCase().includes(q) ||
        p.course.toLowerCase().includes(q);
      const matchesOrg = orgFilter === 'All' || p.organization === orgFilter;
      const matchesStatus = statusFilter === 'All' || p.status === statusFilter;
      return matchesSearch && matchesOrg && matchesStatus;
    });
  }, [payments, searchQuery, orgFilter, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredRecords.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);

  const paginatedRecords = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filteredRecords.slice(start, start + PAGE_SIZE);
  }, [filteredRecords, safePage]);

  if (loading && payments.length === 0) {
    return <LoadingSpinner message="Loading transaction ledger..." />;
  }

  if (error && payments.length === 0) {
    return <ErrorAlert message={error} onRetry={loadPayments} />;
  }

  const startIndex = filteredRecords.length === 0 ? 0 : (safePage - 1) * PAGE_SIZE + 1;
  const endIndex = Math.min(safePage * PAGE_SIZE, filteredRecords.length);

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            Transaction History
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Complete chronological audit log of payment gateway transactions, verifications, and enrollment sync states.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() =>
              exportPaymentsCsv(filteredRecords, 'online-lms-transaction-ledger.csv')
            }
            className="h-10 rounded-lg border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
          >
            Export Excel
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="h-10 rounded-lg bg-blue-600 px-4 text-sm font-medium text-white shadow-xs transition hover:bg-blue-700"
          >
            Export PDF
          </button>
        </div>
      </div>

      {/* Sub-navigation Tabs */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => navigate('/admin/payments')}
          className="rounded-lg px-3.5 py-2 text-xs font-medium text-slate-600 transition hover:bg-slate-100"
        >
          Payment List ({summary?.totalRecords ?? payments.length})
        </button>
        <button
          type="button"
          className="rounded-lg bg-blue-50 px-3.5 py-2 text-xs font-semibold text-blue-600"
        >
          Transaction History &amp; Audit Ledger
        </button>
      </div>

      {/* 4 Volume Summary Strip */}
      <div className="grid grid-cols-1 gap-4 rounded-xl border border-slate-200 bg-white p-5 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <p className="text-xs font-medium text-slate-500">Period Gross Volume</p>
          <p className="mt-1.5 text-xl font-bold text-slate-900">
            LKR {(summary?.grossVolume ?? 0).toLocaleString()}
          </p>
          <p className="mt-1 text-xs text-slate-400">Nov 1 – Dec 6, 2026</p>
        </div>

        <div>
          <p className="text-xs font-medium text-slate-500">Verified Net Settled</p>
          <p className="mt-1.5 text-xl font-bold text-emerald-600">
            LKR {(summary?.verifiedNet ?? 0).toLocaleString()}
          </p>
          <p className="mt-1 text-xs text-slate-400">After gateway fees</p>
        </div>

        <div>
          <p className="text-xs font-medium text-slate-500">Pending Settlement</p>
          <p className="mt-1.5 text-xl font-bold text-amber-600">
            LKR {(summary?.pendingAmount ?? 0).toLocaleString()}
          </p>
          <p className="mt-1 text-xs text-slate-400">
            {summary?.pendingCount ?? 0} transactions in queue
          </p>
        </div>

        <div>
          <p className="text-xs font-medium text-slate-500">Failed / Refunded</p>
          <p className="mt-1.5 text-xl font-bold text-red-600">
            LKR {(summary?.failedRefundedAmount ?? 0).toLocaleString()}
          </p>
          <p className="mt-1 text-xs text-slate-400">Access revoked or blocked</p>
        </div>
      </div>

      {/* Audit Table Card */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="flex flex-col gap-3 border-b border-slate-200 p-4 xl:flex-row xl:items-center xl:justify-between">
          <div className="relative w-full xl:max-w-sm">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Search TXN ID or Gateway Ref..."
              className="h-10 w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 text-sm text-slate-700 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="inline-flex h-10 items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-600">
              <Calendar className="h-3.5 w-3.5 text-slate-400" />
              Nov 1, 2026 – Dec 6, 2026
            </div>

            <div className="relative">
              <select
                value={orgFilter}
                onChange={(e) => {
                  setOrgFilter(e.target.value);
                  setCurrentPage(1);
                }}
                aria-label="Filter by organization"
                className="h-10 appearance-none rounded-lg border border-slate-200 bg-white pl-3 pr-8 text-sm text-slate-700 focus:border-blue-500 focus:outline-none"
              >
                <option value="All">All Organizations</option>
                {PAYMENT_ORGANIZATIONS.map((org) => (
                  <option key={org} value={org}>
                    {org}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            </div>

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
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[940px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/80 text-xs font-semibold text-slate-600">
                <th className="py-3 pl-5 pr-4">Timestamp</th>
                <th className="px-4 py-3">Transaction &amp; Gateway Ref</th>
                <th className="px-4 py-3">Student &amp; Organization</th>
                <th className="px-4 py-3">Course</th>
                <th className="px-4 py-3">Amount</th>
                <th className="px-4 py-3">Enrollment Sync</th>
                <th className="py-3 pl-4 pr-5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {paginatedRecords.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-sm text-slate-500">
                    No audit records match your current filters.
                  </td>
                </tr>
              ) : (
                paginatedRecords.map((rec) => {
                  const syncStyle = SYNC_STYLES[rec.enrollmentSync] || {
                    dot: 'bg-slate-400',
                    text: 'text-slate-600',
                  };
                  return (
                    <tr key={rec.id} className="transition hover:bg-slate-50/60">
                      <td className="py-3.5 pl-5 pr-4 font-mono text-xs text-slate-600">
                        <p>{rec.date}</p>
                        <p className="text-slate-400">{rec.time}</p>
                      </td>

                      <td className="px-4 py-3.5">
                        <button
                          type="button"
                          onClick={() => navigate(`/admin/payments/${rec.id}`)}
                          className="font-mono text-xs font-semibold text-blue-600 hover:underline"
                        >
                          {rec.id}
                        </button>
                        <p className="font-mono text-[11px] text-slate-400">
                          {rec.gatewayRef}
                        </p>
                      </td>

                      <td className="px-4 py-3.5">
                        <p className="font-semibold text-slate-800">{rec.studentName}</p>
                        <p className="text-xs text-slate-500">{rec.organization}</p>
                      </td>

                      <td className="px-4 py-3.5 text-slate-600">{rec.course}</td>

                      <td className="px-4 py-3.5 font-semibold text-slate-800">
                        LKR {rec.amount.toLocaleString()}
                      </td>

                      <td className="px-4 py-3.5">
                        <span
                          className={`inline-flex items-center gap-1.5 text-xs font-medium ${syncStyle.text}`}
                        >
                          <span className={`h-2 w-2 rounded-full ${syncStyle.dot}`} />
                          {rec.enrollmentSync}
                        </span>
                      </td>

                      <td className="py-3.5 pl-4 pr-5">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${
                            STATUS_BADGE_STYLES[rec.status] ||
                            'bg-slate-100 text-slate-600'
                          }`}
                        >
                          {rec.status}
                        </span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex flex-col items-center justify-between gap-3 border-t border-slate-200 px-5 py-3.5 text-xs text-slate-500 sm:flex-row">
          <p>
            Showing <span className="font-medium text-slate-700">{startIndex}</span> to{' '}
            <span className="font-medium text-slate-700">{endIndex}</span> of{' '}
            <span className="font-medium text-slate-700">{filteredRecords.length}</span>{' '}
            audit records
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