import { Link } from "react-router-dom";

export default function StudentQuizResult() {
  return (
    <div className="max-w-2xl mx-auto bg-white border border-[#E2E8F0] rounded-[10px] p-8 text-center">
      <h2 className="text-2xl font-bold text-green-600 mb-2">Quiz Completed!</h2>
      <p className="text-gray-500 mb-6">Your submission has been recorded.</p>
      <div className="flex justify-center gap-8 my-8">
        <div>
          <p className="text-sm text-gray-500">Your Score</p>
          <p className="text-3xl font-bold text-[#2563EB]">85 / 100</p>
        </div>
        <div>
          <p className="text-sm text-gray-500">Status</p>
          <span className="px-3 py-1 rounded text-sm font-medium bg-green-100 text-green-700">PASSED</span>
        </div>
      </div>
      <Link to="/student/quizzes">
        <button className="h-10 px-4 bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-medium text-sm rounded-[6px]">Back to Quizzes</button>
      </Link>
    </div>
  );
}