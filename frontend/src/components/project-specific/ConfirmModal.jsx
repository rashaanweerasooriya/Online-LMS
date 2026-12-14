import { AlertTriangle, X } from 'lucide-react';

const VARIANT_STYLES = {
  danger: {
    iconBg: 'bg-[#FEE2E2] text-[#DC2626]',
    btn: 'bg-[#DC2626] hover:bg-[#B91C1C] text-white',
  },
  warning: {
    iconBg: 'bg-[#FEF3C7] text-[#B45309]',
    btn: 'bg-[#F59E0B] hover:bg-[#D97706] text-white',
  },
  primary: {
    iconBg: 'bg-[#DBEAFE] text-[#2563EB]',
    btn: 'bg-[#2563EB] hover:bg-[#1D4ED8] text-white',
  },
};

export default function ConfirmModal({
  isOpen,
  title = 'Confirm Action',
  message = 'Are you sure you want to proceed?',
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  variant = 'danger',
  onConfirm,
  onCancel,
}) {
  if (!isOpen) return null;
  const style = VARIANT_STYLES[variant] || VARIANT_STYLES.danger;

  return (
    <div className="fixed inset-0 z-50 bg-[#0F172A]/45 flex items-center justify-center p-4">
      <div className="bg-white border border-[#E2E8F0] rounded-[10px] max-w-md w-full p-6 shadow-xl">
        <div className="flex items-start justify-between gap-3 mb-4">
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-[8px] flex items-center justify-center shrink-0 ${style.iconBg}`}>
              <AlertTriangle className="w-5 h-5" />
            </div>
            <h3 className="text-[16px] font-semibold text-[#0F172A]">{title}</h3>
          </div>
          <button
            type="button"
            onClick={onCancel}
            className="text-[#64748B] hover:text-[#0F172A] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="text-[14px] text-[#64748B] leading-relaxed mb-6">{message}</p>

        <div className="flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onCancel}
            className="h-[38px] px-4 rounded-[6px] border border-[#CBD5E1] bg-white hover:bg-[#F8FAFC] text-[#334155] text-[13px] font-medium cursor-pointer"
          >
            {cancelText}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={`h-[38px] px-4 rounded-[6px] text-[13px] font-medium cursor-pointer ${style.btn}`}
          >
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
}