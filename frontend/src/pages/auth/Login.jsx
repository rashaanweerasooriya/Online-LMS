import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

export default function Login() {
  const [email, setEmail] = useState("inst@lms.lk");
  const [password, setPassword] = useState("123456");
  const navigate = useNavigate();

  const handleLogin = (e) => {
    e.preventDefault();
    if (!email || !password) {
      alert("Please enter email and password");
      return;
    }
    if (email.toLowerCase().includes("admin")) {
      navigate("/admin/dashboard");
    } else if (email.toLowerCase().includes("inst")) {
      navigate("/instructor/quizzes");
    } else {
      navigate("/student/quizzes");
    }
  };

  return (
    <div className="min-h-screen flex font-sans">
      <div className="hidden lg:flex lg:w-1/2 bg-[#2563EB] text-white flex-col justify-center px-16">
        <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center text-[#2563EB] font-bold text-2xl mb-4">L</div>
        <h1 className="text-3xl font-semibold mb-2">Online LMS</h1>
        <p className="text-blue-100 mb-8">Learning Management Platform</p>
        <h2 className="text-2xl font-semibold mb-4">Centralized Online Learning & Academic Management</h2>
        <ul className="space-y-3 text-sm text-blue-100">
          <li>✓ Role-based Admin, Instructor & Student dashboards</li>
          <li>✓ Multi-organization course & enrollment management</li>
          <li>✓ Live classes, progress tracking & verified certificates</li>
        </ul>
        <p className="mt-auto text-xs text-blue-200 pt-12">© 2026 Online Learning Management System</p>
      </div>

      <div className="flex-1 flex items-center justify-center p-8 bg-[#F8FAFC]">
        <div className="w-full max-w-md">
          <h2 className="text-2xl font-semibold text-[#334155] mb-2">Sign in to your account</h2>
          <p className="text-sm text-gray-500 mb-8">Enter your registered email and password to continue.</p>

          <form onSubmit={handleLogin} className="space-y-5">
            <div>
              <label className="block text-[13px] font-medium text-[#334155] mb-1">Email Address</label>
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required
                className="w-full h-[42px] px-3 rounded-[6px] border border-[#CBD5E1] focus:border-[#2563EB] focus:ring-2 focus:ring-[#DBEAFE] outline-none" />
            </div>
            <div>
              <label className="block text-[13px] font-medium text-[#334155] mb-1">Password</label>
              <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required
                className="w-full h-[42px] px-3 rounded-[6px] border border-[#CBD5E1] focus:border-[#2563EB] focus:ring-2 focus:ring-[#DBEAFE] outline-none" />
            </div>
            <button type="submit" className="w-full h-[40px] bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-medium rounded-[6px]">
              Sign In
            </button>
          </form>

          <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-[6px] text-xs text-[#334155]">
            <p className="font-semibold mb-1">Demo login hints:</p>
            <p>• <code>inst@lms.lk</code> → Instructor view</p>
            <p>• <code>student@lms.lk</code> → Student view</p>
          </div>

          <p className="mt-6 text-center text-sm text-gray-500">
            Don't have an account? <Link to="/register" className="text-[#2563EB] hover:underline font-medium">Create Account</Link>
          </p>
        </div>
      </div>
    </div>
  );
}