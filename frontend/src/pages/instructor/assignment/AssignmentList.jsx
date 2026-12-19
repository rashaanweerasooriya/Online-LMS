import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { assignmentApi } from "../../../services/assessmentService";

export default function InstructorAssignmentList() {
  const [items, setItems] = useState([]);

  useEffect(() => {
    assignmentApi.list().then(res => setItems(res.data));
  }, []);

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-semibold text-[#334155]">All Assignments</h2>
        <Link to="/instructor/assignments/create">
          <button className="h-10 px-4 bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-medium text-sm rounded-[6px]">
            + Create Assignment
          </button>
        </Link>
      </div>

      <div className="bg-white border border-[#E2E8F0] rounded-[10px] overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-[#F1F5F9] border-b border-[#E2E8F0]">
            <tr>
              <th className="p-4 text-sm font-medium">Title</th>
              <th className="p-4 text-sm font-medium">Deadline</th>
              <th className="p-4 text-sm font-medium">Max Marks</th>
              <th className="p-4 text-sm font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {items.map(a => (
              <tr key={a.assignmentId} className="border-b border-[#E2E8F0] last:border-0 h-[52px] hover:bg-[#F8FAFC]">
                <td className="p-4 text-sm">{a.title}</td>
                <td className="p-4 text-sm">{new Date(a.deadline).toLocaleDateString()}</td>
                <td className="p-4 text-sm">{a.maxMarks}</td>
                <td className="p-4">
                  <Link to={`/instructor/assignments/${a.assignmentId}/submissions`}>
                    <button className="h-8 px-3 bg-white border border-[#E2E8F0] text-[#334155] hover:bg-[#F8FAFC] text-xs font-medium rounded-[6px]">
                      View Subs
                    </button>
                  </Link>
                </td>
              </tr>
            ))}
            {items.length === 0 && (
              <tr>
                <td colSpan="4" className="p-8 text-center text-gray-500 text-sm">
                  No assignments yet. Click "+ Create Assignment" to add one.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}