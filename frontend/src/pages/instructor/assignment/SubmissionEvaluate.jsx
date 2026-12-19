import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { assignmentApi } from "../../../services/assessmentService";

export default function SubmissionEvaluate() {
  const { id, subId } = useParams();
  const nav = useNavigate();
  const [sub, setSub] = useState(null);
  const [marks, setMarks] = useState("");
  const [feedback, setFeedback] = useState("");

  useEffect(() => {
    assignmentApi.listSubmissions(id).then(res => {
      const found = res.data.find(s => s.submissionId === Number(subId));
      setSub(found);
      if (found) {
        setMarks(found.marks || "");
        setFeedback(found.feedback || "");
      }
    });
  }, [id, subId]);

  const handleEvaluate = async (e) => {
    e.preventDefault();
    await assignmentApi.evaluate(subId, { marks, feedback });
    alert("Evaluation saved!");
    nav(`/instructor/assignments/${id}/submissions`);
  };

  if (!sub) return <div className="p-6 text-[#334155]">Loading submission...</div>;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <div className="bg-white border border-[#E2E8F0] rounded-[10px] p-5">
        <h3 className="font-semibold mb-4">Student Submission</h3>
        <p className="text-sm mb-2"><strong>Student ID:</strong> #{sub.studentId}</p>
        <p className="text-sm mb-4"><strong>Submitted At:</strong> {new Date(sub.submittedAt).toLocaleString()}</p>
        <div className="p-4 bg-[#F8FAFC] rounded mb-4 text-sm whitespace-pre-wrap">{sub.textAnswer || "No text answer."}</div>
        {sub.fileUrl && (
          <a href={`http://localhost:5000${sub.fileUrl}`} target="_blank" rel="noreferrer"
            className="text-[#2563EB] text-sm hover:underline">📎 Download Attached File</a>
        )}
      </div>
      <div className="bg-white border border-[#E2E8F0] rounded-[10px] p-5">
        <h3 className="font-semibold mb-4">Evaluation</h3>
        <form onSubmit={handleEvaluate} className="flex flex-col gap-4">
          <div>
            <label className="block text-[13px] font-medium text-[#334155] mb-1">Marks Awarded</label>
            <input type="number" value={marks} onChange={e => setMarks(e.target.value)}
              className="w-full h-[42px] px-3 rounded-[6px] border border-[#CBD5E1]" />
          </div>
          <div>
            <label className="block text-[13px] font-medium text-[#334155] mb-1">Feedback</label>
            <textarea value={feedback} onChange={e => setFeedback(e.target.value)}
              className="w-full px-3 py-2 rounded-[6px] border border-[#CBD5E1] h-32" />
          </div>
          <button type="submit"
            className="h-10 px-4 bg-[#16A34A] hover:bg-green-700 text-white font-medium text-sm rounded-[6px]">Save Evaluation</button>
        </form>
      </div>
    </div>
  );
}