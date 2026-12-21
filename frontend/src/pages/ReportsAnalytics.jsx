import { useEffect, useState } from "react";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import * as XLSX from "xlsx";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import { reportApi } from "../services/assessmentService";

export default function ReportsAnalytics() {
  const [analytics, setAnalytics] = useState(null);
  const [students, setStudents] = useState([]);
  const [quizzes, setQuizzes] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [enrollments, setEnrollments] = useState(null);
  const [attendance, setAttendance] = useState(null);
  const [payments, setPayments] = useState(null);

  const [tab, setTab] = useState("students");
  const [search, setSearch] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [course, setCourse] = useState("");

  const loadStudents = () => {
    const params = {};
    if (fromDate) params.from = fromDate;
    if (toDate) params.to = toDate;
    if (course) params.course = course;
    reportApi.students(params).then(r => setStudents(r.data));
  };
  const loadQuizzes = () => {
    const params = {};
    if (fromDate) params.from = fromDate;
    if (toDate) params.to = toDate;
    reportApi.quizzes(params).then(r => setQuizzes(r.data));
  };
  const loadAssignments = () => {
    const params = {};
    if (fromDate) params.from = fromDate;
    if (toDate) params.to = toDate;
    reportApi.assignments(params).then(r => setAssignments(r.data));
  };

  useEffect(() => {
    reportApi.analytics().then(r => setAnalytics(r.data));
    reportApi.enrollments().then(r => setEnrollments(r.data));
    reportApi.attendance().then(r => setAttendance(r.data));
    reportApi.payments().then(r => setPayments(r.data));
  }, []);

  useEffect(() => { loadStudents(); }, [fromDate, toDate, course]);
  useEffect(() => { loadQuizzes(); }, [fromDate, toDate]);
  useEffect(() => { loadAssignments(); }, [fromDate, toDate]);

  const exportStudentsPdf = () => {
    const doc = new jsPDF();
    doc.setFontSize(16);
    doc.text("Student Performance Report", 14, 16);
    autoTable(doc, {
      startY: 24,
      head: [["ID", "Name", "Email", "Course", "Quiz Avg", "Assignments", "Assignment Avg"]],
      body: students.map(s => [s.studentId, s.studentName, s.email, s.course, `${s.quizAverage}%`, s.assignmentsSubmitted, `${s.assignmentAverage}%`]),
    });
    doc.save("students-report.pdf");
  };

  const exportStudentsExcel = () => {
    const ws = XLSX.utils.json_to_sheet(students);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Students");
    XLSX.writeFile(wb, "students-report.xlsx");
  };

  const exportQuizzesExcel = () => {
    const ws = XLSX.utils.json_to_sheet(quizzes);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Quizzes");
    XLSX.writeFile(wb, "quizzes-report.xlsx");
  };

  const filteredStudents = students.filter(s =>
    !search ||
    s.studentName.toLowerCase().includes(search.toLowerCase()) ||
    s.email.toLowerCase().includes(search.toLowerCase())
  );

  const chartData = analytics ? [
    { name: "Students", count: analytics.studentCount },
    { name: "Quizzes", count: analytics.quizCount },
    { name: "Assignments", count: analytics.assignmentCount },
    { name: "Attempts", count: analytics.attemptCount },
    { name: "Submissions", count: analytics.submissionCount },
    { name: "Certificates", count: analytics.certificateCount },
  ] : [];

  const pieData = analytics ? [
    { name: "Pass", value: 75 },
    { name: "Fail", value: 25 },
  ] : [];
  const COLORS = ["#16A34A", "#DC2626"];

  const renderPlaceholder = (data, label) => {
    if (!data) return <p className="text-gray-500">Loading...</p>;
    if (data.placeholder) {
      return (
        <div className="p-6 bg-yellow-50 border border-yellow-200 rounded-[10px] text-sm text-yellow-800">
          <p className="font-semibold mb-1">⚠️ {label} — Not Available Yet</p>
          <p>{data.message}</p>
        </div>
      );
    }
    return (
      <pre className="text-xs bg-[#F8FAFC] p-3 rounded overflow-auto max-h-96">
        {JSON.stringify(data, null, 2)}
      </pre>
    );
  };

  return (
    <div>
      <h2 className="text-xl font-semibold text-[#334155] mb-6">Reports & Analytics</h2>

      {analytics && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div className="bg-white border border-[#E2E8F0] rounded-[10px] p-5">
            <p className="text-sm text-gray-500">Total Students</p>
            <p className="text-2xl font-bold text-[#2563EB]">{analytics.studentCount}</p>
          </div>
          <div className="bg-white border border-[#E2E8F0] rounded-[10px] p-5">
            <p className="text-sm text-gray-500">Quizzes / Assignments</p>
            <p className="text-2xl font-bold text-[#16A34A]">{analytics.quizCount} / {analytics.assignmentCount}</p>
          </div>
          <div className="bg-white border border-[#E2E8F0] rounded-[10px] p-5">
            <p className="text-sm text-gray-500">Certificates Issued</p>
            <p className="text-2xl font-bold text-[#F59E0B]">{analytics.certificateCount}</p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        <div className="bg-white border border-[#E2E8F0] rounded-[10px] p-5">
          <h3 className="font-semibold text-[#334155] mb-3">Platform Overview</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="count" fill="#2563EB" />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="bg-white border border-[#E2E8F0] rounded-[10px] p-5">
          <h3 className="font-semibold text-[#334155] mb-3">Overall Pass Rate</h3>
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

      <div className="bg-white border border-[#E2E8F0] rounded-[10px] p-4 mb-6">
        <h3 className="font-semibold text-[#334155] text-sm mb-3">Filters</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div>
            <label className="block text-[12px] font-medium text-[#334155] mb-1">From Date</label>
            <input type="date" value={fromDate} onChange={e => setFromDate(e.target.value)}
              className="w-full h-[40px] px-3 rounded-[6px] border border-[#CBD5E1] text-sm" />
          </div>
          <div>
            <label className="block text-[12px] font-medium text-[#334155] mb-1">To Date</label>
            <input type="date" value={toDate} onChange={e => setToDate(e.target.value)}
              className="w-full h-[40px] px-3 rounded-[6px] border border-[#CBD5E1] text-sm" />
          </div>
          <div>
            <label className="block text-[12px] font-medium text-[#334155] mb-1">Course</label>
            <input type="text" placeholder="Filter by course..." value={course} onChange={e => setCourse(e.target.value)}
              className="w-full h-[40px] px-3 rounded-[6px] border border-[#CBD5E1] text-sm" />
          </div>
        </div>
        {(fromDate || toDate || course) && (
          <button onClick={() => { setFromDate(""); setToDate(""); setCourse(""); }}
            className="mt-3 h-9 px-3 bg-white border border-[#E2E8F0] text-[#334155] text-xs rounded-[6px] hover:bg-[#F8FAFC]">
            Clear Filters
          </button>
        )}
      </div>

      <div className="flex gap-2 mb-4 border-b border-[#E2E8F0] overflow-x-auto">
        {[
          { k: "students", l: "Students" },
          { k: "quizzes", l: "Quizzes" },
          { k: "assignments", l: "Assignments" },
          { k: "enrollments", l: "Enrollments" },
          { k: "attendance", l: "Attendance" },
          { k: "payments", l: "Payments" },
        ].map(t => (
          <button key={t.k} onClick={() => setTab(t.k)}
            className={`px-4 py-2 text-sm font-medium whitespace-nowrap ${tab === t.k ? "border-b-2 border-[#2563EB] text-[#2563EB]" : "text-gray-600"}`}>
            {t.l}
          </button>
        ))}
      </div>

      {tab === "students" && (
        <div className="bg-white border border-[#E2E8F0] rounded-[10px] p-5">
          <div className="flex justify-between items-center mb-4 flex-wrap gap-2">
            <input placeholder="Search students..." value={search} onChange={e => setSearch(e.target.value)}
              className="h-[40px] px-3 rounded-[6px] border border-[#CBD5E1] w-full max-w-xs text-sm" />
            <div className="flex gap-2">
              <button onClick={exportStudentsPdf} className="h-10 px-4 bg-red-500 text-white text-sm rounded-[6px]">Export PDF</button>
              <button onClick={exportStudentsExcel} className="h-10 px-4 bg-[#16A34A] text-white text-sm rounded-[6px]">Export Excel</button>
            </div>
          </div>
          <table className="w-full text-left text-sm">
            <thead className="bg-[#F1F5F9] border-b border-[#E2E8F0]">
              <tr><th className="p-3">ID</th><th className="p-3">Name</th><th className="p-3">Email</th><th className="p-3">Course</th><th className="p-3">Quiz Avg</th><th className="p-3">Assignments</th><th className="p-3">Assignment Avg</th></tr>
            </thead>
            <tbody>
              {filteredStudents.map(s => (
                <tr key={s.studentId} className="border-b border-[#E2E8F0] last:border-0 h-[52px]">
                  <td className="p-3">{s.studentId}</td>
                  <td className="p-3">{s.studentName}</td>
                  <td className="p-3">{s.email}</td>
                  <td className="p-3">{s.course}</td>
                  <td className="p-3">{s.quizAverage}%</td>
                  <td className="p-3">{s.assignmentsSubmitted}</td>
                  <td className="p-3">{s.assignmentAverage}%</td>
                </tr>
              ))}
              {filteredStudents.length === 0 && (
                <tr><td colSpan={7} className="p-8 text-center text-gray-500">No students match filters.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {tab === "quizzes" && (
        <div className="bg-white border border-[#E2E8F0] rounded-[10px] p-5">
          <div className="flex justify-end mb-4">
            <button onClick={exportQuizzesExcel} className="h-10 px-4 bg-[#16A34A] text-white text-sm rounded-[6px]">Export Excel</button>
          </div>
          <table className="w-full text-left text-sm">
            <thead className="bg-[#F1F5F9] border-b border-[#E2E8F0]">
              <tr><th className="p-3">Title</th><th className="p-3">Marks</th><th className="p-3">Duration</th><th className="p-3">Questions</th><th className="p-3">Attempts</th><th className="p-3">Status</th></tr>
            </thead>
            <tbody>
              {quizzes.map(q => (
                <tr key={q.quizId} className="border-b border-[#E2E8F0] last:border-0 h-[52px]">
                  <td className="p-3">{q.title}</td>
                  <td className="p-3">{q.totalMarks}</td>
                  <td className="p-3">{q.durationMins} min</td>
                  <td className="p-3">{q.questions}</td>
                  <td className="p-3">{q.attempts}</td>
                  <td className="p-3">
                    <span className={`px-2 py-1 rounded text-xs font-medium ${q.isPublished ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-700"}`}>
                      {q.isPublished ? "Published" : "Draft"}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === "assignments" && (
        <div className="bg-white border border-[#E2E8F0] rounded-[10px] p-5">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#F1F5F9] border-b border-[#E2E8F0]">
              <tr><th className="p-3">Title</th><th className="p-3">Max Marks</th><th className="p-3">Deadline</th><th className="p-3">Submissions</th><th className="p-3">Status</th></tr>
            </thead>
            <tbody>
              {assignments.map(a => (
                <tr key={a.assignmentId} className="border-b border-[#E2E8F0] last:border-0 h-[52px]">
                  <td className="p-3">{a.title}</td>
                  <td className="p-3">{a.maxMarks}</td>
                  <td className="p-3">{new Date(a.deadline).toLocaleDateString()}</td>
                  <td className="p-3">{a.submissions}</td>
                  <td className="p-3">
                    <span className={`px-2 py-1 rounded text-xs font-medium ${a.isPublished ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-700"}`}>
                      {a.isPublished ? "Published" : "Draft"}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === "enrollments" && (
        <div className="bg-white border border-[#E2E8F0] rounded-[10px] p-5">
          <h3 className="font-semibold text-[#334155] mb-3">Course Enrollment Reports</h3>
          {renderPlaceholder(enrollments, "Course Enrollment Reports")}
        </div>
      )}

      {tab === "attendance" && (
        <div className="bg-white border border-[#E2E8F0] rounded-[10px] p-5">
          <h3 className="font-semibold text-[#334155] mb-3">Attendance Reports</h3>
          {renderPlaceholder(attendance, "Attendance Reports")}
        </div>
      )}

      {tab === "payments" && (
        <div className="bg-white border border-[#E2E8F0] rounded-[10px] p-5">
          <h3 className="font-semibold text-[#334155] mb-3">Payment Reports</h3>
          {renderPlaceholder(payments, "Payment Reports")}
        </div>
      )}
    </div>
  );
}