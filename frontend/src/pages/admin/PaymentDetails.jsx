import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Check,
  Clock,
  XCircle,
  RotateCcw,
  CheckCircle2,
  AlertTriangle,
  X,
} from 'lucide-react';
import paymentService from '../../services/paymentService';
import LoadingSpinner from '../../components/project-specific/LoadingSpinner';
import ErrorAlert from '../../components/project-specific/ErrorAlert';

const DOT_TONES = {
  emerald: 'bg-emerald-500',
  amber: 'bg-amber-500',
  red: 'bg-red-500',
  slate: 'bg-slate-400',
};

export default function PaymentDetails() {
  const { id } = useParams();

  const [payment, setPayment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [showRefundModal, setShowRefundModal] = useState(false);
  const [refundReason, setRefundReason] = useState('');
  const [refunding, setRefunding] = useState(false);

  const loadPayment = async () => {
    try {
      setLoading(true);
      setError('');
      const data = await paymentService.getPaymentById(id);
      setPayment(data);
    } catch (err) {
      setError(err?.message || 'Unable to load payment details.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPayment();
  }, [id]);

  const handleConfirmRefund = async () => {
    try {
      setRefunding(true);
      const updated = await paymentService.issueRefund(
        payment.id,
        refundReason.trim() || 'Requested by administrator'
      );
      setPayment(updated);
      setShowRefundModal(false);
      setRefundReason('');
    } catch (err) {
      setError(err?.message || 'Failed to process refund.');
    } finally {
      setRefunding(false);
    }
  };

  if (loading) return <LoadingSpinner message="Loading payment details..." />;
  if (error && !payment) return <ErrorAlert message={error} onRetry={loadPayment} />;

  const isVerified = payment.status === 'Verified';
  const isPending = payment.status === 'Pending';
  const isRefunded = payment.status === 'Refunded';

  const statusIcon = isVerified ? (
    <Check className="h-5 w-5 text-emerald-600" />
  ) : isPending ? (
    <Clock className="h-5 w-5 text-amber-600" />
  ) : isRefunded ? (
    <RotateCcw className="h-5 w-5 text-slate-600" />
  ) : (
    <XCircle className="h-5 w-5 text-red-600" />
  );

  const iconBg = isVerified
    ? 'bg-emerald-50'
    : isPending
    ? 'bg-amber-50'
    : isRefunded
    ? 'bg-slate-100'
    : 'bg-red-50';

  return (
    <div className="space-y-5">
      <Link
        to="/admin/payments"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-600 hover:text-blue-700"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to Payment List
      </Link>

      {error && <ErrorAlert message={error} />}

      {/* Top Transaction Banner */}
      <div className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-5 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-center gap-4">
          <div
            className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${iconBg}`}
          >
            {statusIcon}
          </div>
          <div>
            <h1 className="font-mono text-xl font-bold text-slate-900">
              {payment.id}
            </h1>
            <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-slate-500">
              <span
                className={`inline-flex rounded-full px-2.5 py-0.5 font-medium ${
                  isVerified
                    ? 'bg-emerald-50 text-emerald-700'
                    : isPending
                    ? 'bg-amber-50 text-amber-700'
                    : isRefunded
                    ? 'bg-slate-100 text-slate-600'
                    : 'bg-red-50 text-red-600'
                }`}
              >
                Payment {payment.status}
              </span>
              <span className="inline-flex rounded-full bg-blue-50 px-2.5 py-0.5 font-medium text-blue-600">
                Enrollment {payment.enrollmentStatus}
              </span>
              <span>• {payment.dateTimeFull}</span>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <div className="text-left lg:text-right">
            <p className="text-xs text-slate-500">Total Amount Paid</p>
            <p className="text-xl font-bold text-slate-900">
              LKR {payment.amount.toLocaleString()}.00
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            {isVerified && (
              <button
                type="button"
                onClick={() => setShowRefundModal(true)}
                className="h-9 rounded-lg border border-red-200 bg-white px-4 text-xs font-medium text-red-600 transition hover:bg-red-50"
              >
                Issue Refund
              </button>
            )}

            <button
              type="button"
              onClick={() => window.print()}
              className="h-9 rounded-lg bg-blue-600 px-4 text-xs font-medium text-white shadow-xs transition hover:bg-blue-700"
            >
              Download Receipt (PDF)
            </button>
          </div>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-5">
        {/* Left Column (3 cols) */}
        <div className="space-y-4 lg:col-span-3">
          {/* Payment & Gateway Breakdown */}
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <h2 className="border-b border-slate-100 pb-3 text-sm font-semibold text-slate-900">
              Payment &amp; Gateway Breakdown
            </h2>

            <dl className="mt-3 space-y-3 text-sm">
              <div className="flex items-center justify-between gap-4">
                <dt className="text-slate-500">Transaction ID</dt>
                <dd className="font-mono font-semibold text-slate-800">{payment.id}</dd>
              </div>
              <div className="flex items-center justify-between gap-4">
                <dt className="text-slate-500">Gateway Reference</dt>
                <dd className="font-mono font-medium text-slate-800">
                  {payment.gatewayRef}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-4">
                <dt className="text-slate-500">Payment Gateway</dt>
                <dd className="font-medium text-slate-800">{payment.gateway}</dd>
              </div>
              <div className="flex items-center justify-between gap-4">
                <dt className="text-slate-500">Payment Method</dt>
                <dd className="font-medium text-slate-800">{payment.methodFull}</dd>
              </div>
              <div className="flex items-center justify-between gap-4">
                <dt className="text-slate-500">Currency</dt>
                <dd className="font-medium text-slate-800">{payment.currency}</dd>
              </div>
              <div className="flex items-center justify-between gap-4">
                <dt className="text-slate-500">Course Tuition Fee</dt>
                <dd className="font-medium text-slate-800">
                  LKR {payment.amount.toLocaleString()}.00
                </dd>
              </div>
              <div className="flex items-center justify-between gap-4">
                <dt className="text-slate-500">Discount / Promo</dt>
                <dd className="font-medium text-slate-800">
                  LKR {payment.discount.toLocaleString()}.00
                </dd>
              </div>
              <div className="flex items-center justify-between gap-4">
                <dt className="text-slate-500">Gateway Processing Fee</dt>
                <dd className="font-medium text-slate-800">
                  LKR {payment.gatewayFee.toLocaleString()}.00
                </dd>
              </div>
              <div className="flex items-center justify-between gap-4 border-t border-slate-100 pt-3">
                <dt className="font-medium text-slate-700">Net Settled Amount</dt>
                <dd className="font-bold text-blue-600">
                  LKR {payment.netSettled.toLocaleString()}.00
                </dd>
              </div>
            </dl>

            {isVerified && (
              <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50/80 p-3.5 text-xs leading-relaxed text-emerald-800">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                <p>
                  <span className="font-semibold">Payment Confirmation Verified:</span>{' '}
                  Enrollment status was automatically updated to{' '}
                  <span className="font-semibold">Active</span> and paid course access
                  has been granted. Unverified or failed payments never unlock course
                  access.
                </p>
              </div>
            )}
          </div>

          {/* Student & Course Information */}
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <h2 className="border-b border-slate-100 pb-3 text-sm font-semibold text-slate-900">
              Student &amp; Course Information
            </h2>

            <dl className="mt-3 space-y-3 text-sm">
              <div className="flex items-center justify-between gap-4">
                <dt className="text-slate-500">Student Name</dt>
                <dd className="font-medium text-slate-800">{payment.studentName}</dd>
              </div>
              <div className="flex items-center justify-between gap-4">
                <dt className="text-slate-500">Student Email</dt>
                <dd className="font-medium text-slate-800">{payment.studentEmail}</dd>
              </div>
              <div className="flex items-center justify-between gap-4">
                <dt className="text-slate-500">Organization</dt>
                <dd className="font-medium text-slate-800">{payment.organization}</dd>
              </div>
              <div className="flex items-center justify-between gap-4">
                <dt className="text-slate-500">Enrolled Course</dt>
                <dd className="font-medium text-slate-800">{payment.course}</dd>
              </div>
              <div className="flex items-center justify-between gap-4">
                <dt className="text-slate-500">Enrollment ID</dt>
                <dd className="font-mono font-medium text-slate-800">
                  {payment.enrollmentId}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-4">
                <dt className="text-slate-500">Enrollment Status</dt>
                <dd>
                  <span
                    className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${
                      payment.enrollmentStatus === 'Active'
                        ? 'bg-emerald-50 text-emerald-700'
                        : payment.enrollmentStatus === 'Pending'
                        ? 'bg-amber-50 text-amber-700'
                        : 'bg-red-50 text-red-600'
                    }`}
                  >
                    {payment.enrollmentStatus}
                  </span>
                </dd>
              </div>
            </dl>
          </div>
        </div>

        {/* Right Column: Verification & Audit Timeline (2 cols) */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 lg:col-span-2">
          <h2 className="border-b border-slate-100 pb-3 text-sm font-semibold text-slate-900">
            Verification &amp; Audit Timeline
          </h2>

          <ol className="mt-4 space-y-5">
            {(payment.timeline || []).map((event, idx) => (
              <li key={`${event.title}-${idx}`} className="flex items-start gap-3">
                <span
                  className={`mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full ${
                    DOT_TONES[event.tone] || 'bg-emerald-500'
                  }`}
                />
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-slate-800">{event.title}</p>
                  <p className="mt-1 text-xs leading-relaxed text-slate-500">
                    {event.description}
                  </p>
                  <p className="mt-1 font-mono text-[11px] text-slate-400">
                    {event.timestamp}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>

      {/* Issue Refund Modal */}
      {showRefundModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4">
          <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-xl">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-red-50 text-red-600">
                  <AlertTriangle className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-base font-semibold text-slate-900">
                    Issue Full Refund
                  </h3>
                  <p className="mt-0.5 text-xs text-slate-500">
                    LKR {payment.amount.toLocaleString()}.00 • {payment.id}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowRefundModal(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className="mt-4 text-sm text-slate-600">
              Issuing a refund will revoke{' '}
              <span className="font-semibold text-slate-900">
                {payment.studentName}
              </span>
              &apos;s access to{' '}
              <span className="font-semibold text-slate-900">{payment.course}</span>.
            </p>

            <div className="mt-4">
              <label className="mb-1.5 block text-xs font-medium text-slate-700">
                Refund Reason (Optional)
              </label>
              <input
                type="text"
                value={refundReason}
                onChange={(e) => setRefundReason(e.target.value)}
                placeholder="e.g. Duplicate payment or student withdrawal"
                className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm text-slate-800 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none"
              />
            </div>

            <div className="mt-6 flex justify-end gap-2.5">
              <button
                type="button"
                disabled={refunding}
                onClick={() => setShowRefundModal(false)}
                className="h-9 rounded-lg border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={refunding}
                onClick={handleConfirmRefund}
                className="h-9 rounded-lg bg-red-600 px-4 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-60"
              >
                {refunding ? 'Processing...' : 'Confirm Refund'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}