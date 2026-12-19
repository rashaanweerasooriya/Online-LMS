import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { quizApi } from "../../../services/assessmentService";

export default function InstructorQuizList() {
  const [quizzes, setQuizzes] = useState([]);
  useEffect(() => { quizApi.list().then(res => setQuizzes(res.data)); }, []);

  const deleteQuiz = async (id) => {
    if (confirm("Delete this quiz?")) {
      await quizApi.remove(id);
      setQuizzes(quizzes.filter(q => q.quizId !== id));
    }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-semibold text-[#334155]">All Quizzes</h2>
        <Link to="/instructor/quizzes/create">
          <button className="h-10 px-4 bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-medium text-sm rounded-[6px]">+ Create Quiz</button>
        </Link>
      </div>
      <div className="bg-white border border-[#E2E8F0] rounded-[10px] overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-[#F1F5F9] border-b border-[#E2E8F0]">
            <tr>
              <th className="p-4 text-sm font-medium">Title</th>
              <th className="p-4 text-sm font-medium">Marks</th>
              <th className="p-4 text-sm font-medium">Status</th>
              <th className="p-4 text-sm font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {quizzes.map(q => (
              <tr key={q.quizId} className="border-b border-[#E2E8F0] last:border-0 h-[52px] hover:bg-[#F8FAFC]">
                <td className="p-4 text-sm">{q.title}</td>
                <td className="p-4 text-sm">{q.totalMarks}</td>
                <td className="p-4">
                  <span className={`px-2 py-1 rounded text-xs font-medium ${q.isPublished ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-700"}`}>
                    {q.isPublished ? "Published" : "Draft"}
                  </span>
                </td>
                <td className="p-4 flex gap-2">
                  <Link to={`/instructor/quizzes/${q.quizId}/questions`}>
                    <button className="h-8 px-3 bg-white border border-[#E2E8F0] text-[#334155] hover:bg-[#F8FAFC] text-xs font-medium rounded-[6px]">Manage Qs</button>
                  </Link>
                  <button onClick={() => deleteQuiz(q.quizId)} className="h-8 px-3 bg-red-500 hover:bg-red-600 text-white text-xs font-medium rounded-[6px]">Delete</button>
                </td>
              </tr>
            ))}
            {quizzes.length === 0 && (
              <tr><td colSpan="4" className="p-8 text-center text-gray-500 text-sm">No quizzes yet. Click "+ Create Quiz" to add one.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}