import { useEffect, useState } from "react";
import { announcementApi } from "../../services/assessmentService";

export default function AnnouncementList() {
  const [items, setItems] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [filterCourse, setFilterCourse] = useState("");
  const [filterStatus, setFilterStatus] = useState("");

  const [form, setForm] = useState({ title: "", message: "", courseId: "", scheduledAt: "" });

  const load = async () => {
    const params = {};
    if (filterCourse) params.courseId = filterCourse;
    if (filterStatus) params.published = filterStatus;
    const res = await announcementApi.list(params);
    setItems(res.data);
  };

  useEffect(() => { load(); }, [filterCourse, filterStatus]);

  const openCreate = () => {
    setEditing(null);
    setForm({ title: "", message: "", courseId: "", scheduledAt: "" });
    setShowForm(true);
  };

  const openEdit = (a) => {
    setEditing(a);
    setForm({
      title: a.title,
      message: a.message,
      courseId: a.courseId || "",
      scheduledAt: a.scheduledAt ? new Date(a.scheduledAt).toISOString().slice(0, 16) : "",
    });
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (editing) {
      await announcementApi.update(editing.announcementId, form);
    } else {
      await announcementApi.create(form);
    }
    setShowForm(false);
    load();
  };

  const handleDelete = async (id) => {
    if (!confirm("Delete announcement?")) return;
    await announcementApi.remove(id);
    load();
  };

  const handleToggle = async (id) => {
    await announcementApi.togglePublish(id);
    load();
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-semibold text-[#334155]">Announcements</h2>
        <button onClick={openCreate} className="h-10 px-4 bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-medium text-sm rounded-[6px]">
          + Create Announcement
        </button>
      </div>

      <div className="flex gap-3 mb-4">
        <input
          type="number"
          placeholder="Filter by course ID"
          value={filterCourse}
          onChange={(e) => setFilterCourse(e.target.value)}
          className="h-[40px] px-3 rounded-[6px] border border-[#CBD5E1] text-sm"
        />
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="h-[40px] px-3 rounded-[6px] border border-[#CBD5E1] text-sm"
        >
          <option value="">All Status</option>
          <option value="true">Published</option>
          <option value="false">Draft</option>
        </select>
      </div>

      <div className="space-y-3">
        {items.map(a => (
          <div key={a.announcementId} className="bg-white border border-[#E2E8F0] rounded-[10px] p-4">
            <div className="flex justify-between items-start">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <h3 className="font-semibold text-[#334155]">{a.title}</h3>
                  <span className={`px-2 py-0.5 rounded text-xs font-medium ${a.isPublished ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-700"}`}>
                    {a.isPublished ? "Published" : "Draft"}
                  </span>
                </div>
                <p className="text-sm text-gray-600 mb-2">{a.message}</p>
                <p className="text-xs text-gray-400">
                  Created: {new Date(a.createdAt).toLocaleString()}
                  {a.courseId && ` • Course #${a.courseId}`}
                  {a.scheduledAt && ` • Scheduled: ${new Date(a.scheduledAt).toLocaleString()}`}
                </p>
              </div>
              <div className="flex gap-2 ml-3 shrink-0">
                <button onClick={() => openEdit(a)} className="h-8 px-3 bg-white border border-[#E2E8F0] text-[#334155] text-xs font-medium rounded-[6px] hover:bg-[#F8FAFC]">
                  Edit
                </button>
                <button onClick={() => handleToggle(a.announcementId)} className={`h-8 px-3 text-xs font-medium rounded-[6px] text-white ${a.isPublished ? "bg-gray-500 hover:bg-gray-600" : "bg-[#16A34A] hover:bg-green-700"}`}>
                  {a.isPublished ? "Unpublish" : "Publish"}
                </button>
                <button onClick={() => handleDelete(a.announcementId)} className="h-8 px-3 bg-red-500 hover:bg-red-600 text-white text-xs font-medium rounded-[6px]">
                  Delete
                </button>
              </div>
            </div>
          </div>
        ))}
        {items.length === 0 && (
          <p className="text-center text-gray-500 py-8">No announcements yet.</p>
        )}
      </div>

      {showForm && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-[10px] w-full max-w-lg p-5">
            <h3 className="font-semibold text-[#334155] mb-4">
              {editing ? "Edit Announcement" : "Create Announcement"}
            </h3>
            <form onSubmit={handleSubmit} className="flex flex-col gap-3">
              <div>
                <label className="block text-[13px] font-medium text-[#334155] mb-1">Title</label>
                <input required value={form.title} onChange={e => setForm({...form, title: e.target.value})}
                  className="w-full h-[42px] px-3 rounded-[6px] border border-[#CBD5E1] focus:border-[#2563EB] focus:ring-2 focus:ring-[#DBEAFE] outline-none" />
              </div>
              <div>
                <label className="block text-[13px] font-medium text-[#334155] mb-1">Message</label>
                <textarea value={form.message} onChange={e => setForm({...form, message: e.target.value})}
                  className="w-full px-3 py-2 rounded-[6px] border border-[#CBD5E1] outline-none h-24" />
              </div>
              <div className="flex gap-3">
                <div className="flex-1">
                  <label className="block text-[13px] font-medium text-[#334155] mb-1">Course ID (optional)</label>
                  <input type="number" value={form.courseId} onChange={e => setForm({...form, courseId: e.target.value})}
                    className="w-full h-[42px] px-3 rounded-[6px] border border-[#CBD5E1]" />
                </div>
                <div className="flex-1">
                  <label className="block text-[13px] font-medium text-[#334155] mb-1">Schedule (optional)</label>
                  <input type="datetime-local" value={form.scheduledAt} onChange={e => setForm({...form, scheduledAt: e.target.value})}
                    className="w-full h-[42px] px-3 rounded-[6px] border border-[#CBD5E1]" />
                </div>
              </div>
              <div className="flex justify-end gap-2 mt-2">
                <button type="button" onClick={() => setShowForm(false)} className="h-10 px-4 bg-white border border-[#E2E8F0] text-[#334155] font-medium text-sm rounded-[6px] hover:bg-[#F8FAFC]">
                  Cancel
                </button>
                <button type="submit" className="h-10 px-4 bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-medium text-sm rounded-[6px]">
                  {editing ? "Update" : "Create"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}