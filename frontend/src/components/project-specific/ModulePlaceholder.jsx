export default function ModulePlaceholder({ taskId, title, owner, description }) {
  return (
    <div className="bg-white border border-[#E2E8F0] rounded-[10px] p-8 max-w-2xl">
      <div className="flex items-center gap-2 mb-3">
        <span className="px-2.5 py-1 rounded-full bg-[#DBEAFE] text-[#1D4ED8] text-[12px] font-semibold">
          {taskId}
        </span>
        <span className="px-2.5 py-1 rounded-full bg-[#F1F5F9] text-[#334155] text-[12px] font-medium">
          Owner: {owner}
        </span>
      </div>
      <h1 className="text-[20px] font-semibold text-[#0F172A] mb-2">{title}</h1>
      <p className="text-[14px] text-[#64748B] leading-relaxed">
        {description || 'Replace this placeholder with the completed feature component in your assigned folder.'}
      </p>
    </div>
  );
}