import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { quizApi } from "../../../services/assessmentService";

export default function StudentQuizList() {
  const [quizzes, setQuizzes] = useState([]);

  useEffect(() => {
    quizApi.list().then(res => setQuizzes(res.data.filter(q => q.isPublished)));
  }, []);

  return (
    <div>
      <h2 className="text-xl font-semibold text-[#334155] mb-6">Available Quizzes</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {quizzes.map(q => (
          <div key={q.quizId} className="bg-white border border-[#E2E8F0] rounded-[10px] p-5 flex flex-col justify-between">
            <div>
              <h3 className="font-semibold text-lg mb-2 text-[#334155]">{q.title}</h3>
              <p className="text-sm text-gray-500 mb-4">{q.description || "No description"}</p>
            </div>
            <div className="flex justify-between items-center mt-4">
              <span className="px-2 py-1 rounded text-xs font-medium bg-[#DBEAFE] text-[#2563EB]">
                {q.durationMins} mins
              </span>
              <Link to={`/student/quizzes/${q.quizId}/attempt`}>
                <button className="h-10 px-4 bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-medium text-sm rounded-[6px]">
                  Start Quiz
                </button>
              </Link>
            </div>
          </div>
        ))}
        {quizzes.length === 0 && (
          <p className="col-span-3 text-center text-gray-500 text-sm py-8">No published quizzes yet.</p>
        )}
      </div>
    </div>
  );
}