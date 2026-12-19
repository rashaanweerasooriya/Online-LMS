import { useEffect, useState } from "react";
import { notificationApi } from "../../services/assessmentService";

export default function NotificationList() {
  const [items, setItems] = useState([]);
  const [filter, setFilter] = useState("ALL");
  const [unread, setUnread] = useState(0);

  const load = async () => {
    const [listRes, countRes] = await Promise.all([
      notificationApi.list(filter),
      notificationApi.unreadCount(),
    ]);
    setItems(listRes.data);
    setUnread(countRes.data.count);
  };

  useEffect(() => { load(); }, [filter]);

  const markRead = async (id) => { await notificationApi.markRead(id); load(); };
  const markAll = async () => { await notificationApi.markAllRead(); load(); };
  const remove = async (id) => { await notificationApi.remove(id); load(); };

  return (
    <div>
      <div className="flex justify-between items-center mb-6 flex-wrap gap-3">
        <h2 className="text-xl font-semibold text-[#334155]">
          Notifications
          {unread > 0 && (
            <span className="ml-2 px-2 py-0.5 bg-[#2563EB] text-white text-xs rounded-full">{unread}</span>
          )}
        </h2>
        <div className="flex gap-2 items-center">
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="h-[40px] px-3 rounded-[6px] border border-[#CBD5E1] text-sm text-[#334155]"
          >
            <option value="ALL">All Types</option>
            <option value="GENERAL">General</option>
            <option value="QUIZ">Quiz</option>
            <option value="ASSIGNMENT">Assignment</option>
            <option value="COURSE">Course</option>
            <option value="SYSTEM">System</option>
          </select>
          <button onClick={markAll} className="h-[40px] px-4 bg-white border border-[#E2E8F0] text-[#334155] text-sm rounded-[6px] hover:bg-[#F8FAFC]">
            Mark All as Read
          </button>
        </div>
      </div>

      <div className="space-y-2">
        {items.map(n => (
          <div
            key={n.notificationId}
            className={`bg-white border rounded-[10px] p-4 flex justify-between items-start ${
              n.isRead ? "border-[#E2E8F0]" : "border-[#2563EB] bg-[#DBEAFE]/30"
            }`}
          >
            <div className="min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <p className="font-medium text-[#334155] truncate">{n.title}</p>
                <span className="px-2 py-0.5 text-[10px] rounded bg-gray-100 text-gray-700">{n.type}</span>
              </div>
              <p className="text-sm text-gray-500">{n.message}</p>
              <p className="text-xs text-gray-400 mt-1">{new Date(n.createdAt).toLocaleString()}</p>
            </div>
            <div className="flex gap-2 shrink-0 ml-3">
              {!n.isRead && (
                <button onClick={() => markRead(n.notificationId)} className="h-8 px-3 bg-[#2563EB] text-white text-xs rounded-[6px]">
                  Mark Read
                </button>
              )}
              <button onClick={() => remove(n.notificationId)} className="h-8 px-3 bg-red-500 text-white text-xs rounded-[6px]">
                Delete
              </button>
            </div>
          </div>
        ))}
        {items.length === 0 && <p className="text-center text-gray-500 py-8">No notifications.</p>}
      </div>
    </div>
  );
}