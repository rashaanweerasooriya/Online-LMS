import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { progressApi } from "../../../services/assessmentService";

export default function StudentProgress() {
  const { id } = useParams();
  const studentId = id || "1";
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    progressApi.progress(studentId)
      .then(res => setData(res.data))
      .catch(err => setError(err.message || "Failed to load"));
  }, [studentId]);

  if (error) return <div className="p-6 text-red-600">Error: {error}</div>;
  if (!data) return <div className="p-6 text-[#334155]">Loading progress...</div>;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white border border-[#E2E8F0] rounded-[10px] p-5">
          <p className="text-sm text-gray-500">Course Completion</p>
          <p className="text-2xl font-bold text-[#2563EB]">{data.courseCompletionPercentage}%</p>
        </div>
        <div className="bg-white border border-[#E2E8F0] rounded-[10px] p-5">
          <p className="text-sm text-gray-500">Assignments Submitted</p>
          <p className="text-2xl font-bold text-[#16A34A]">{data.submittedAssignments} / {data.totalAssignments}</p>
        </div>
        <div className="bg-white border border-[#E2E8F0] rounded-[10px] p-5">
          <p className="text-sm text-gray-500">Average Marks</p>
          <p className="text-2xl font-bold text-[#F59E0B]">{data.averageMarks}</p>
        </div>
      </div>
      <div className="bg-white border border-[#E2E8F0] rounded-[10px] p-5">
        <h3 className="font-semibold mb-4 text-[#334155]">Overall Progress</h3>
        <div className="w-full bg-gray-200 rounded-full h-4">
          <div
            className="bg-[#2563EB] h-4 rounded-full transition-all"
            style={{ width: `${data.courseCompletionPercentage}%` }}
          />
        </div>
      </div>
    </div>
  );
}