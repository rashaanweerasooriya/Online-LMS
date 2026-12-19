import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import { progressApi } from "../services/assessmentService";

export default function AcademicPerformance() {
  const { id } = useParams();
  const [data, setData] = useState(null);

  useEffect(() => {
    progressApi.performance(id || "1").then(res => setData(res.data));
  }, [id]);

  if (!data) return <div className="p-6 text-[#334155]">Loading performance...</div>;

  const chartData = [
    { name: "Quiz", avg: data.quizAverage },
    { name: "Assignment", avg: data.assignmentAverage },
    { name: "Overall", avg: data.overallAverage },
  ];

  const pieData = [
    { name: "Pass", value: data.overallAverage },
    { name: "Fail", value: 100 - data.overallAverage },
  ];
  const COLORS = ["#16A34A", "#DC2626"];

  return (
    <div>
      <h2 className="text-xl font-semibold text-[#334155] mb-6">Academic Performance</h2>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-white border border-[#E2E8F0] rounded-[10px] p-5">
          <p className="text-sm text-gray-500">Overall Average</p>
          <p className="text-2xl font-bold text-[#2563EB]">{data.overallAverage}%</p>
        </div>
        <div className="bg-white border border-[#E2E8F0] rounded-[10px] p-5">
          <p className="text-sm text-gray-500">Quiz Average</p>
          <p className="text-2xl font-bold text-[#F59E0B]">{data.quizAverage}%</p>
        </div>
        <div className="bg-white border border-[#E2E8F0] rounded-[10px] p-5">
          <p className="text-sm text-gray-500">Assignment Average</p>
          <p className="text-2xl font-bold text-[#16A34A]">{data.assignmentAverage}%</p>
        </div>
        <div className="bg-white border border-[#E2E8F0] rounded-[10px] p-5">
          <p className="text-sm text-gray-500">Grade</p>
          <p className={`text-2xl font-bold ${data.passStatus === "PASS" ? "text-[#16A34A]" : "text-[#DC2626]"}`}>
            {data.grade} ({data.passStatus})
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        <div className="bg-white border border-[#E2E8F0] rounded-[10px] p-5">
          <h3 className="font-semibold text-[#334155] mb-4">Performance Comparison</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis domain={[0, 100]} />
              <Tooltip />
              <Bar dataKey="avg" fill="#2563EB" />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="bg-white border border-[#E2E8F0] rounded-[10px] p-5">
          <h3 className="font-semibold text-[#334155] mb-4">Pass / Fail</h3>
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie data={pieData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} label>
                {pieData.map((e, i) => <Cell key={i} fill={COLORS[i]} />)}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white border border-[#E2E8F0] rounded-[10px] p-5">
          <h3 className="font-semibold text-[#334155] mb-3">Quiz Results</h3>
          {data.quizScores.length === 0 ? <p className="text-sm text-gray-500">No quiz attempts yet.</p> : (
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#E2E8F0]">
                <tr><th className="py-2">Quiz</th><th className="py-2">Score</th><th className="py-2">%</th></tr>
              </thead>
              <tbody>
                {data.quizScores.map((q, i) => (
                  <tr key={i} className="border-b border-[#E2E8F0] last:border-0">
                    <td className="py-2">{q.title}</td>
                    <td className="py-2">{q.score}/{q.totalMarks}</td>
                    <td className="py-2">{q.percentage}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
        <div className="bg-white border border-[#E2E8F0] rounded-[10px] p-5">
          <h3 className="font-semibold text-[#334155] mb-3">Assignment Marks</h3>
          {data.assignmentScores.length === 0 ? <p className="text-sm text-gray-500">No graded assignments yet.</p> : (
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#E2E8F0]">
                <tr><th className="py-2">Assignment</th><th className="py-2">Marks</th><th className="py-2">%</th></tr>
              </thead>
              <tbody>
                {data.assignmentScores.map((a, i) => (
                  <tr key={i} className="border-b border-[#E2E8F0] last:border-0">
                    <td className="py-2">{a.title}</td>
                    <td className="py-2">{a.marks}/{a.maxMarks}</td>
                    <td className="py-2">{a.percentage}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}