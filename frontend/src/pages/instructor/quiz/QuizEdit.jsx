import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { quizApi } from "../../../services/assessmentService";

export default function InstructorQuizEdit() {
  const { id } = useParams();
  const nav = useNavigate();
  const [form, setForm] = useState(null);

  useEffect(() => {
    quizApi.get(id).then(res => setForm(res.data));
  }, [id]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    await quizApi.update(id, form);
    nav("/instructor/quizzes");
  };

  if (!form) return <div className="p-6 text-[#334155]">Loading...</div>;

  return (
    <div className="max-w-2xl mx-auto bg-white border border-[#E2E8F0] rounded-[10px] p-5">
      <h2 className="text-lg font-semibold mb-4 text-[#334155]">Edit Quiz</h2>
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div>
          <label className="block text-[13px] font-medium text-[#334155] mb-1">Quiz Title</label>
          <input required value={form.title} onChange={e => setForm({...form, title: e.target.value})}
            className="w-full h-[42px] px-3 rounded-[6px] border border-[#CBD5E1] focus:border-[#2563EB] focus:ring-2 focus:ring-[#DBEAFE] outline-none" />
        </div>
        <div>
          <label className="block text-[13px] font-medium text-[#334155] mb-1">Description</label>
          <input value={form.description || ""} onChange={e => setForm({...form, description: e.target.value})}
            className="w-full h-[42px] px-3 rounded-[6px] border border-[#CBD5E1]" />
        </div>
        <div className="flex gap-4">
          <div className="flex-1">
            <label className="block text-[13px] font-medium text-[#334155] mb-1">Duration (mins)</label>
            <input type="number" value={form.durationMins} onChange={e => setForm({...form, durationMins: e.target.value})}
              className="w-full h-[42px] px-3 rounded-[6px] border border-[#CBD5E1]" />
          </div>
          <div className="flex-1">
            <label className="block text-[13px] font-medium text-[#334155] mb-1">Total Marks</label>
            <input type="number" value={form.totalMarks} onChange={e => setForm({...form, totalMarks: e.target.value})}
              className="w-full h-[42px] px-3 rounded-[6px] border border-[#CBD5E1]" />
          </div>
        </div>
        <div className="flex justify-end gap-2 mt-2">
          <button type="button" onClick={() => nav(-1)} className="h-10 px-4 bg-white border border-[#E2E8F0] text-[#334155] font-medium text-sm rounded-[6px] hover:bg-[#F8FAFC]">Cancel</button>
          <button type="submit" className="h-10 px-4 bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-medium text-sm rounded-[6px]">Save Changes</button>
        </div>
      </form>
    </div>
  );
}