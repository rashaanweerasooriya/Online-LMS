import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, AlertCircle } from 'lucide-react';
import AuthLayout from '../../layouts/AuthLayout';
import { useAuth } from '../../context/AuthContext';

export default function Login() {
  const { login, demoLogin, getDashboardPath } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!email.trim() || !password.trim()) {
      setError('Please enter both your email address and password.');
      return;
    }

    try {
      setLoading(true);
      const loggedUser = await login(email.trim(), password);
      navigate(getDashboardPath(loggedUser.role), { replace: true });
    } catch (err) {
      setError(err.message || 'Unable to sign in. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleQuickRole = (role) => {
    const loggedUser = demoLogin(role);
    navigate(getDashboardPath(loggedUser.role), { replace: true });
  };

  return (
    <AuthLayout
      title="Centralized Online Learning & Academic Management"
      description="Access courses, live classes, automated quizzes, assignments, and real-time analytics from one platform."
      features={[
        'Role-based Admin, Instructor & Student dashboards',
        'Multi-organization course & enrollment management',
        'Live classes, progress tracking & verified certificates',
      ]}
    >
      <section className="w-full max-w-[460px] bg-white border border-[#E2E8F0] rounded-[10px] p-8 sm:p-9 shadow-sm">
        <div className="mb-6">
          <h1 className="text-[24px] font-semibold text-[#0F172A] mb-1.5">
            Sign in to your account
          </h1>
          <p className="text-[14px] text-[#64748B]">
            Enter your registered email and password to continue.
          </p>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-[6px] bg-[#FEE2E2] text-[#B91C1C] text-[13px] flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-[13px] font-medium text-[#334155] mb-1.5">
              Email Address
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@organization.edu"
              className="w-full h-[42px] px-3 border border-[#CBD5E1] rounded-[6px] text-[14px] text-[#0F172A] focus:outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-[#DBEAFE]"
            />
          </div>

          <div>
            <label className="block text-[13px] font-medium text-[#334155] mb-1.5">
              Password
            </label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="w-full h-[42px] pl-3 pr-10 border border-[#CBD5E1] rounded-[6px] text-[14px] text-[#0F172A] focus:outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-[#DBEAFE]"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#64748B] hover:text-[#334155] cursor-pointer"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between text-[13px] pt-1">
            <label className="flex items-center gap-2 cursor-pointer text-[#334155]">
              <input
                type="checkbox"
                checked={remember}
                onChange={(e) => setRemember(e.target.checked)}
                className="w-4 h-4 rounded border-[#CBD5E1] accent-[#2563EB]"
              />
              Remember me
            </label>
            <Link to="/forgot-password" className="text-[#2563EB] font-medium hover:underline">
              Forgot Password?
            </Link>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full h-[40px] rounded-[6px] bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-[14px] font-medium transition disabled:opacity-50 cursor-pointer"
          >
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <div className="flex items-center gap-3 my-6 text-[12px] text-[#64748B]">
          <span className="flex-1 h-px bg-[#E2E8F0]" />
          <span>Quick Role Preview</span>
          <span className="flex-1 h-px bg-[#E2E8F0]" />
        </div>

        <div className="grid grid-cols-3 gap-2 mb-6">
          {['ADMIN', 'INSTRUCTOR', 'STUDENT'].map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => handleQuickRole(r)}
              className="h-[34px] rounded-[6px] border border-[#E2E8F0] bg-[#F8FAFC] hover:border-[#2563EB] hover:text-[#2563EB] text-[12px] font-medium cursor-pointer"
            >
              {r === 'ADMIN' ? 'Admin' : r === 'INSTRUCTOR' ? 'Instructor' : 'Student'}
            </button>
          ))}
        </div>

        <p className="text-center text-[14px] text-[#64748B]">
          Don&apos;t have an account?{' '}
          <Link to="/register" className="text-[#2563EB] font-medium hover:underline">
            Create Account
          </Link>
        </p>
      </section>
    </AuthLayout>
  );
}
