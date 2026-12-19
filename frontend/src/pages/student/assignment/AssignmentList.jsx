import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { assignmentApi } from "../../../services/assessmentService";

export default function StudentAssignmentList() {
  const [items, setItems] = useState([]);

  useEffect(() => {
    assignmentApi.list().then(res => setItems(res.data.filter(a => a.isPublished)));
  }, []);

  return (
    <div>
      <h2 className="text-xl font-semibold text-[#334155] mb-6">My Assignments</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {items.map(a => (
          <div key={a.assignmentId} className="bg-white border border-[#E2E8F0] rounded-[10px] p-5 flex flex-col justify-between">
            <div>
              <h3 className="font-semibold text-lg mb-2 text-[#334155]">{a.title}</h3>
              <p className="text-sm text-gray-500 mb-4">{a.description || "No description"}</p>
              <div className="mb-4 flex flex-wrap gap-2">
                <span className="px-2 py-1 rounded text-xs font-medium bg-yellow-100 text-yellow-700">
                  Due: {new Date(a.deadline).toLocaleDateString()}
                </span>
                <span className="px-2 py-1 rounded text-xs font-medium bg-[#DBEAFE] text-[#2563EB]">
                  {a.maxMarks} Marks
                </span>
              </div>
            </div>
            <Link to={`/student/assignments/${a.assignmentId}/submit`}>
              <button className="w-full h-10 bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-medium text-sm rounded-[6px]">
                View & Submit
              </button>
            </Link>
          </div>
        ))}
        {items.length === 0 && (
          <p className="col-span-3 text-center text-gray-500 text-sm py-8">No assignments available.</p>
        )}
      </div>
    </div>
  );
}