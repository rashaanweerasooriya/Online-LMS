import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { assignmentApi } from "../../../services/assessmentService";

export default function SubmissionList() {
  const { id } = useParams();
  const [subs, setSubs] = useState([]);
  useEffect(() => { assignmentApi.listSubmissions(id).then(res => setSubs(res.data)); }, [id]);

  return (
    <div>
      <h2 className="text-xl font-semibold text-[#334155] mb-6">Student Submissions</h2>
      <div className="bg-white border border-[#E2E8F0] rounded-[10px] overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-[#F1F5F9] border-b border-[#E2E8F0]">
            <tr>
              <th className="p-4 text-sm font-medium">Student ID</th>
              <th className="p-4 text-sm font-medium">Submitted At</th>
              <th className="p-4 text-sm font-medium">Status</th>
              <th className="p-4 text-sm font-medium">Marks</th>
              <th className="p-4 text-sm font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {subs.map(s => (
              <tr key={s.submissionId} className="border-b border-[#E2E8F0] last:border-0 h-[52px]">
                <td className="p-4 text-sm">#{s.studentId}</td>
                <td className="p-4 text-sm">{new Date(s.submittedAt).toLocaleString()}</td>
                <td className="p-4">
                  <span className={`px-2 py-1 rounded text-xs font-medium ${s.status === "GRADED" ? "bg-green-100 text-green-700" : "bg-yellow-100 text-yellow-700"}`}>{s.status}</span>
                </td>
                <td className="p-4 text-sm">{s.marks ?? "-"}</td>
                <td className="p-4">
                  <Link to={`/instructor/assignments/${id}/submissions/${s.submissionId}/evaluate`}>
                    <button className="h-8 px-3 bg-white border border-[#E2E8F0] text-[#334155] hover:bg-[#F8FAFC] text-xs font-medium rounded-[6px]">Evaluate</button>
                  </Link>
                </td>
              </tr>
            ))}
            {subs.length === 0 && (
              <tr><td colSpan="5" className="p-8 text-center text-gray-500 text-sm">No submissions yet.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}