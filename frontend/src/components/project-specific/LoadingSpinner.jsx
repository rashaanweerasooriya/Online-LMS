import { Loader2 } from 'lucide-react';

const SIZES = {
  sm: 'w-4 h-4',
  md: 'w-7 h-7',
  lg: 'w-10 h-10',
};

export default function LoadingSpinner({
  size = 'md',
  message = 'Loading...',
  fullPage = false,
}) {
  const content = (
    <div className="flex flex-col items-center justify-center gap-3 py-10 text-center">
      <Loader2 className={`${SIZES[size] || SIZES.md} text-[#2563EB] animate-spin`} />
      {message && <p className="text-[13px] font-medium text-[#64748B]">{message}</p>}
    </div>
  );

  if (fullPage) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center w-full">
        {content}
      </div>
    );
  }

  return content;
}