import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell } from 'lucide-react';

const INITIAL_NOTIFICATIONS = {
  ADMIN: [
    {
      id: 1,
      title: 'New Enrollment Request',
      desc: 'Kavindi Perera requested enrollment in "Full-Stack React & Node.js".',
      time: 'Dec 13, 2026 • 10:35 AM',
      unread: true,
    },
    {
      id: 2,
      title: 'Payment Confirmation Received',
      desc: 'LKR 25,000 payment verified for Kasun Jayasinghe (TXN-2026-88421).',
      time: 'Dec 13, 2026 • 09:50 AM',
      unread: true,
    },
    {
      id: 3,
      title: 'New Organization Registration',
      desc: 'Horizon Tech Academy submitted registration details for verification.',
      time: 'Dec 13, 2026 • 08:20 AM',
      unread: true,
    },
    {
      id: 4,
      title: 'Monthly Analytics Report Ready',
      desc: 'November 2026 platform performance report is ready for PDF/Excel export.',
      time: 'Dec 12, 2026 • 05:00 PM',
      unread: false,
    },
  ],
  INSTRUCTOR: [
    {
      id: 1,
      title: 'New Assignment Submissions',
      desc: '14 students submitted Assignment 2 for "Full-Stack React & Node.js".',
      time: 'Dec 13, 2026 • 10:15 AM',
      unread: true,
    },
    {
      id: 2,
      title: 'Upcoming Live Class',
      desc: 'Live session "Prisma ORM Relations" starts today at 4:00 PM.',
      time: 'Dec 13, 2026 • 09:00 AM',
      unread: true,
    },
    {
      id: 3,
      title: 'Course Forum Question',
      desc: 'Eshan Silva asked a question in Module 3 Discussion Forum.',
      time: 'Dec 12, 2026 • 06:40 PM',
      unread: false,
    },
  ],
  STUDENT: [
    {
      id: 1,
      title: 'Enrollment Approved',
      desc: 'Your enrollment in "Full-Stack React & Node.js" is now active.',
      time: 'Dec 13, 2026 • 09:30 AM',
      unread: true,
    },
    {
      id: 2,
      title: 'New Quiz Available',
      desc: 'Module 2 Quiz is open until Dec 18, 2026 at 11:59 PM.',
      time: 'Dec 12, 2026 • 04:15 PM',
      unread: true,
    },
  ],
};

export default function NotificationDropdown({ role = 'ADMIN' }) {
  const navigate = useNavigate();
  const containerRef = useRef(null);
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState(
    () => INITIAL_NOTIFICATIONS[role] || INITIAL_NOTIFICATIONS.ADMIN
  );

  useEffect(() => {
    setItems(INITIAL_NOTIFICATIONS[role] || INITIAL_NOTIFICATIONS.ADMIN);
  }, [role]);

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const unreadCount = items.filter((n) => n.unread).length;

  const markAsRead = (id) => {
    setItems((prev) => prev.map((n) => (n.id === id ? { ...n, unread: false } : n)));
  };

  const markAllAsRead = () => {
    setItems((prev) => prev.map((n) => ({ ...n, unread: false })));
  };

  const handleViewAll = () => {
    setOpen(false);
    if (role === 'STUDENT') {
      navigate('/student/notifications');
    } else if (role === 'ADMIN') {
      navigate('/admin/announcements');
    } else {
      navigate('/instructor/announcements');
    }
  };

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label="Toggle notifications"
        className={`relative w-[38px] h-[38px] rounded-[8px] border flex items-center justify-center transition cursor-pointer ${
          open
            ? 'border-[#2563EB] bg-[#DBEAFE] text-[#2563EB]'
            : 'border-[#E2E8F0] bg-white hover:bg-[#F8FAFC] text-[#334155]'
        }`}
      >
        <Bell className="w-[18px] h-[18px]" />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#DC2626] text-white text-[10px] font-semibold flex items-center justify-center">
            {unreadCount}
          </span>
        )}
      </button>

      {open && (
        <section className="absolute right-0 top-[46px] w-[380px] sm:w-[420px] bg-white border border-[#E2E8F0] rounded-[10px] shadow-xl overflow-hidden z-50">
          <div className="px-4 py-3.5 border-b border-[#E2E8F0] flex items-center justify-between">
            <div className="flex items-center gap-2">
              <h3 className="text-[15px] font-semibold text-[#0F172A]">Notifications</h3>
              <span className="px-2 py-0.5 rounded-full bg-[#DBEAFE] text-[#1D4ED8] text-[11px] font-semibold">
                {unreadCount} Unread
              </span>
            </div>
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={markAllAsRead}
                className="text-[12px] font-medium text-[#2563EB] hover:underline cursor-pointer"
              >
                Mark all as read
              </button>
            )}
          </div>

          <div className="max-h-[360px] overflow-y-auto divide-y divide-[#E2E8F0]">
            {items.length === 0 ? (
              <div className="py-10 text-center text-[13px] text-[#64748B]">
                No notifications yet.
              </div>
            ) : (
              items.map((item) => (
                <div
                  key={item.id}
                  className={`px-4 py-3.5 transition ${
                    item.unread ? 'bg-[#DBEAFE]/60' : 'bg-white'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="text-[13px] font-semibold text-[#0F172A]">
                      {item.title}
                    </span>
                    {item.unread && (
                      <span className="w-2 h-2 rounded-full bg-[#2563EB] shrink-0" />
                    )}
                  </div>
                  <p className="text-[12px] text-[#334155] leading-relaxed">{item.desc}</p>
                  <div className="flex items-center justify-between text-[11px] text-[#64748B] mt-2">
                    <span>{item.time}</span>
                    {item.unread ? (
                      <button
                        type="button"
                        onClick={() => markAsRead(item.id)}
                        className="text-[#2563EB] font-medium hover:underline cursor-pointer"
                      >
                        Mark as read
                      </button>
                    ) : (
                      <span>Read</span>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="px-4 py-3 bg-[#F8FAFC] border-t border-[#E2E8F0] text-center">
            <button
              type="button"
              onClick={handleViewAll}
              className="text-[13px] font-medium text-[#2563EB] hover:underline cursor-pointer"
            >
              View All Notifications
            </button>
          </div>
        </section>
      )}
    </div>
  );
}