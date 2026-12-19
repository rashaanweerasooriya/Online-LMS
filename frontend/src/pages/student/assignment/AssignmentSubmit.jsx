import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { assignmentApi } from "../../../services/assessmentService";

export default function AssignmentSubmit() {
  const { id } = useParams();
  const nav = useNavigate();
  const [assignment, setAssignment] = useState(null);
  const [textAnswer, setTextAnswer] = useState("");
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => { assignmentApi.get(id).then(res => setAssignment(res.data)); }, [id]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    const formData = new FormData();
    formData.append("studentId", "1");
    formData.append("textAnswer", textAnswer);
    if (file) formData.append("file", file);

    try {
      await assignmentApi.submit(id, formData);
      alert("Assignment submitted successfully!");
      nav("/student/assignments");
    } catch (err) {
      alert("Error submitting: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  if (!assignment) return <div className="p-6 text-[#334155]">Loading assignment...</div>;

  return (
    <div className="max-w-2xl mx-auto bg-white border border-[#E2E8F0] rounded-[10px] p-5">
      <h3 className="font-semibold mb-2 text-[#334155]">{assignment.title}</h3>
      <p className="text-sm text-gray-600 mb-6 p-3 bg-[#F8FAFC] rounded">{assignment.instructions || "No instructions provided."}</p>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div>
          <label className="block text-[13px] font-medium text-[#334155] mb-1">Text Answer</label>
          <textarea value={textAnswer} onChange={e => setTextAnswer(e.target.value)}
            className="w-full px-3 py-2 rounded-[6px] border border-[#CBD5E1] outline-none h-32"
            placeholder="Type your answer here..." />
        </div>
        <div>
          <label className="block text-[13px] font-medium text-[#334155] mb-1">Attach File (PDF, DOCX, ZIP)</label>
          <input type="file" onChange={e => setFile(e.target.files[0])}
            className="w-full file:mr-4 file:py-2 file:px-4 file:rounded-[6px] file:border-0 file:text-sm file:font-semibold file:bg-[#DBEAFE] file:text-[#2563EB] hover:file:bg-blue-100" />
        </div>
        <div className="flex justify-end gap-2 mt-2">
          <button type="button" onClick={() => nav(-1)}
            className="h-10 px-4 bg-white border border-[#E2E8F0] text-[#334155] font-medium text-sm rounded-[6px] hover:bg-[#F8FAFC]">Cancel</button>
          <button type="submit" disabled={loading}
            className="h-10 px-4 bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-medium text-sm rounded-[6px] disabled:opacity-50">
            {loading ? "Submitting..." : "Submit Assignment"}
          </button>
        </div>
      </form>
    </div>
  );
}