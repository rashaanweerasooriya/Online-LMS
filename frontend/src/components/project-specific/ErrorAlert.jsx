import { AlertCircle, RefreshCw, X } from 'lucide-react';

export default function ErrorAlert({
  title = 'Something went wrong',
  message = 'An unexpected error occurred while loading data. Please try again.',
  onRetry,
  onDismiss,
}) {
  return (
    <div
      role="alert"
      className="bg-[#FEE2E2] border border-[#FECACA] text-[#991B1B] rounded-[8px] px-4 py-3.5 flex items-start justify-between gap-4"
    >
      <div className="flex items-start gap-3">
        <AlertCircle className="w-5 h-5 text-[#DC2626] shrink-0 mt-0.5" />
        <div>
          <strong className="block text-[14px] font-semibold text-[#7F1D1D]">{title}</strong>
          <p className="text-[13px] text-[#991B1B] mt-0.5">{message}</p>
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="h-[32px] px-3 rounded-[6px] bg-white border border-[#FCA5A5] text-[#B91C1C] hover:bg-[#FEF2F2] text-[12px] font-medium inline-flex items-center gap-1.5 cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Retry
          </button>
        )}
        {onDismiss && (
          <button
            type="button"
            onClick={onDismiss}
            aria-label="Dismiss error"
            className="p-1 rounded-[6px] text-[#B91C1C] hover:bg-[#FECACA]/60 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
}