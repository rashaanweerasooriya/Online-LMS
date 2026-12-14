const STATUS_MAP = {
  active: 'bg-[#DCFCE7] text-[#15803D]',
  approved: 'bg-[#DCFCE7] text-[#15803D]',
  verified: 'bg-[#DCFCE7] text-[#15803D]',
  published: 'bg-[#DCFCE7] text-[#15803D]',
  completed: 'bg-[#DCFCE7] text-[#15803D]',

  pending: 'bg-[#FEF3C7] text-[#B45309]',
  draft: 'bg-[#FEF3C7] text-[#B45309]',
  intermediate: 'bg-[#FEF3C7] text-[#B45309]',

  inactive: 'bg-[#FEE2E2] text-[#B91C1C]',
  rejected: 'bg-[#FEE2E2] text-[#B91C1C]',
  failed: 'bg-[#FEE2E2] text-[#B91C1C]',
  cancelled: 'bg-[#FEE2E2] text-[#B91C1C]',

  admin: 'bg-[#DBEAFE] text-[#1D4ED8]',
  administrator: 'bg-[#DBEAFE] text-[#1D4ED8]',
  instructor: 'bg-[#DBEAFE] text-[#1D4ED8]',
  free: 'bg-[#DBEAFE] text-[#1D4ED8]',

  student: 'bg-[#F1F5F9] text-[#334155]',
  archived: 'bg-[#F1F5F9] text-[#334155]',
  refunded: 'bg-[#F1F5F9] text-[#334155]',
};

export default function StatusBadge({ status, variant }) {
  const key = (variant || status || '').toLowerCase();
  const classes = STATUS_MAP[key] || 'bg-[#F1F5F9] text-[#334155]';

  return (
    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-[12px] font-medium ${classes}`}>
      {status}
    </span>
  );
}