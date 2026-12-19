import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

export default function Register() {
  const [role, setRole] = useState('student');
  const navigate = useNavigate();

  const handleRegister = (e) => {
    e.preventDefault();
    navigate('/login');
  };

  return (
    <div className="min-h-screen flex font-sans">
      {/* Left Panel */}
      <div className="hidden lg:flex lg:w-1/2 bg-[#2563EB] text-white flex-col justify-center px-16">
        <div className="mb-8">
          <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center text-[#2563EB] font-bold text-2xl mb-4">L</div>
          <h1 className="text-3xl font-semibold mb-2">Online LMS</h1>
          <p className="text-blue-100 mb-8">Learning Management Platform</p>
        </div>
        <h2 className="text-2xl font-semibold mb-4">Start Your Online Learning Journey Today</h2>
        <p className="text-blue-100 mb-8">Create your account to enroll in structured courses, attend live classes, submit assignments, and earn verified certificates.</p>
        <ul className="space-y-3 text-sm text-blue-100">
          <li>âœ“ Instant access to course catalogue & free lessons</li>
          <li>âœ“ Secure email verification & personal progress dashboard</li>
          <li>âœ“ Direct Q&A forums with instructors and peers</li>
        </ul>
        <p className="mt-auto text-xs text-blue-200 pt-12">Â© 2026 Online Learning Management System</p>
      </div>

      {/* Right Panel */}
      <div className="flex-1 flex items-center justify-center p-8 bg-[#F8FAFC]">
        <div className="w-full max-w-md">
          <h2 className="text-2xl font-semibold text-[#334155] mb-2">Create your account</h2>
          <p className="text-sm text-gray-500 mb-6">Fill in your details below to register on the platform.</p>

          <form onSubmit={handleRegister} className="space-y-4">
            <div>
              <label className="block text-[13px] font-medium text-[#334155] mb-1">Register as</label>
              <div className="flex gap-2">
                <button type="button" onClick={() => setRole('student')} className={`flex-1 h-[40px] rounded-[6px] font-medium text-sm ${role === 'student' ? 'bg-[#2563EB] text-white' : 'bg-white border border-[#CBD5E1] text-gray-600'}`}>
                  Student
                </button>
                <button type="button" onClick={() => setRole('instructor')} className={`flex-1 h-[40px] rounded-[6px] font-medium text-sm ${role === 'instructor' ? 'bg-[#2563EB] text-white' : 'bg-white border border-[#CBD5E1] text-gray-600'}`}>
                  Instructor
                </button>
              </div>
            </div>

            <div>
              <label className="block text-[13px] font-medium text-[#334155] mb-1">Full Name</label>
              <input type="text" className="w-full h-[42px] px-3 rounded-[6px] border border-[#CBD5E1] focus:border-[#2563EB] focus:ring-2 focus:ring-[#DBEAFE] outline-none" placeholder="Eshan Silva" required />
            </div>

            <div>
              <label className="block text-[13px] font-medium text-[#334155] mb-1">Email Address</label>
              <input type="email" className="w-full h-[42px] px-3 rounded-[6px] border border-[#CBD5E1] focus:border-[#2563EB] focus:ring-2 focus:ring-[#DBEAFE] outline-none" placeholder="eshan.silva@student.lk" required />
            </div>

            {role === 'instructor' && (
              <>
                <div>
                  <label className="block text-[13px] font-medium text-[#334155] mb-1">Qualification</label>
                  <input type="text" className="w-full h-[42px] px-3 rounded-[6px] border border-[#CBD5E1] focus:border-[#2563EB] focus:ring-2 focus:ring-[#DBEAFE] outline-none" placeholder="MSc in Software Eng." />
                </div>
                <div>
                  <label className="block text-[13px] font-medium text-[#334155] mb-1">Organization / Professional Info</label>
                  <input type="text" className="w-full h-[42px] px-3 rounded-[6px] border border-[#CBD5E1] focus:border-[#2563EB] focus:ring-2 focus:ring-[#DBEAFE] outline-none" placeholder="Tech Institute â€¢ 6 Years Teaching Experience" />
                </div>
              </>
            )}

            <div>
              <label className="block text-[13px] font-medium text-[#334155] mb-1">Password</label>
              <input type="password" className="w-full h-[42px] px-3 rounded-[6px] border border-[#CBD5E1] focus:border-[#2563EB] focus:ring-2 focus:ring-[#DBEAFE] outline-none" placeholder="â€¢â€¢â€¢â€¢â€¢â€¢â€¢â€¢â€¢â€¢â€¢â€¢" required />
            </div>

            <div>
              <label className="block text-[13px] font-medium text-[#334155] mb-1">Confirm Password</label>
              <input type="password" className="w-full h-[42px] px-3 rounded-[6px] border border-[#CBD5E1] focus:border-[#2563EB] focus:ring-2 focus:ring-[#DBEAFE] outline-none" placeholder="â€¢â€¢â€¢â€¢â€¢â€¢â€¢â€¢â€¢â€¢â€¢â€¢" required />
            </div>

            <label className="flex items-start gap-2 text-xs text-gray-500 pt-2">
              <input type="checkbox" className="mt-1" required />
              <span>I agree to the Terms of Service and Privacy Policy.</span>
            </label>

            <button type="submit" className="w-full h-[40px] bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-medium rounded-[6px] transition mt-4">
              Create Account
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-gray-500">
            Already have an account?{' '}
            <Link to="/login" className="text-[#2563EB] hover:underline font-medium">
              Sign In
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
