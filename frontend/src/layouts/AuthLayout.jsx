import { Check } from 'lucide-react';

export default function AuthLayout({ title, description, features = [], children }) {
  return (
    <div className="min-h-screen flex bg-[#F8FAFC] text-[#334155]">
      <aside className="hidden lg:flex lg:w-[460px] xl:w-[520px] shrink-0 bg-gradient-to-br from-[#2563EB] to-[#1D4ED8] text-white p-12 flex-col justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-[10px] bg-white/20 border border-white/30 flex items-center justify-center font-bold text-lg">
            L
          </div>
          <div>
            <strong className="block text-[18px] font-semibold leading-tight">Online LMS</strong>
            <span className="text-[12px] text-[#DBEAFE]">Learning Management Platform</span>
          </div>
        </div>

        <div>
          <h2 className="text-[30px] font-bold leading-snug mb-4">{title}</h2>
          <p className="text-[15px] leading-relaxed text-[#DBEAFE] mb-8">{description}</p>
          {features.length > 0 && (
            <ul className="space-y-4">
              {features.map((item) => (
                <li key={item} className="flex items-center gap-3 text-[14px] font-medium">
                  <span className="w-6 h-6 rounded-[6px] bg-white/15 flex items-center justify-center shrink-0">
                    <Check className="w-3.5 h-3.5" />
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <p className="text-[12px] text-[#BFDBFE]">© 2026 Online Learning Management System</p>
      </aside>

      <main className="flex-1 flex items-center justify-center p-6 sm:p-10">{children}</main>
    </div>
  );
}