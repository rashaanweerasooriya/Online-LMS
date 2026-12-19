import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { assignmentApi } from "../../../services/assessmentService";

export default function AssignmentCreate() {
  const nav = useNavigate();
  const [form, setForm] = useState({ title: "", description: "", instructions: "", deadline: "", maxMarks: 100 });

  const handleSubmit = async (e) => {
    e.preventDefault();
    await assignmentApi.create(form);
    nav("/instructor/assignments");
  };

  return (
    <div className="max-w-2xl mx-auto bg-white border border-[#E2E8F0] rounded-[10px] p-5">
      <h2 className="text-lg font-semibold text-[#334155] mb-4">Create Assignment</h2>
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div>
          <label className="block text-[13px] font-medium text-[#334155] mb-1">Title</label>
          <input required value={form.title} onChange={e => setForm({...form, title: e.target.value})}
            className="w-full h-[42px] px-3 rounded-[6px] border border-[#CBD5E1]" />
        </div>
        <div>
          <label className="block text-[13px] font-medium text-[#334155] mb-1">Description</label>
          <input value={form.description} onChange={e => setForm({...form, description: e.target.value})}
            className="w-full h-[42px] px-3 rounded-[6px] border border-[#CBD5E1]" />
        </div>
        <div>
          <label className="block text-[13px] font-medium text-[#334155] mb-1">Instructions</label>
          <textarea value={form.instructions} onChange={e => setForm({...form, instructions: e.target.value})}
            className="w-full px-3 py-2 rounded-[6px] border border-[#CBD5E1] outline-none h-24" />
        </div>
        <div className="flex gap-4">
          <div className="flex-1">
            <label className="block text-[13px] font-medium text-[#334155] mb-1">Deadline</label>
            <input type="datetime-local" required value={form.deadline} onChange={e => setForm({...form, deadline: e.target.value})}
              className="w-full h-[42px] px-3 rounded-[6px] border border-[#CBD5E1]" />
          </div>
          <div className="flex-1">
            <label className="block text-[13px] font-medium text-[#334155] mb-1">Max Marks</label>
            <input type="number" value={form.maxMarks} onChange={e => setForm({...form, maxMarks: e.target.value})}
              className="w-full h-[42px] px-3 rounded-[6px] border border-[#CBD5E1]" />
          </div>
        </div>
        <div className="flex justify-end gap-2">
          <button type="button" onClick={() => nav(-1)} className="h-10 px-4 bg-white border border-[#E2E8F0] text-[#334155] font-medium text-sm rounded-[6px] hover:bg-[#F8FAFC]">Cancel</button>
          <button type="submit" className="h-10 px-4 bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-medium text-sm rounded-[6px]">Save Assignment</button>
        </div>
      </form>
    </div>
  );
}