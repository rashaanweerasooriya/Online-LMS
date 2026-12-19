import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { quizApi } from "../../../services/assessmentService";

export default function StudentQuizAttempt() {
  const { id } = useParams();
  const nav = useNavigate();
  const [quiz, setQuiz] = useState(null);

  useEffect(() => { quizApi.get(id).then(res => setQuiz(res.data)); }, [id]);

  if (!quiz) return <div className="p-6 text-[#334155]">Loading quiz...</div>;

  return (
    <div className="max-w-3xl mx-auto bg-white border border-[#E2E8F0] rounded-[10px] p-5">
      <h2 className="text-xl font-semibold mb-4 text-[#334155]">{quiz.title}</h2>
      <h3 className="font-semibold text-sm mb-2">Quiz Instructions</h3>
      <p className="text-sm mb-6 text-gray-600">{quiz.instructions || "Answer all questions carefully."}</p>
      <div className="mb-4 flex gap-2">
        <span className="px-2 py-1 rounded text-xs font-medium bg-yellow-100 text-yellow-700">Duration: {quiz.durationMins} mins</span>
        <span className="px-2 py-1 rounded text-xs font-medium bg-[#DBEAFE] text-[#2563EB]">Total Marks: {quiz.totalMarks}</span>
      </div>
      <div className="flex justify-end gap-2">
        <button onClick={() => nav(-1)}
          className="h-10 px-4 bg-white border border-[#E2E8F0] text-[#334155] font-medium text-sm rounded-[6px] hover:bg-[#F8FAFC]">Cancel</button>
        <button onClick={() => nav(`/student/quizzes/${id}/result`)}
          className="h-10 px-4 bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-medium text-sm rounded-[6px]">Submit</button>
      </div>
    </div>
  );
}