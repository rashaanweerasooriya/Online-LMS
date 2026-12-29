import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, AlertCircle } from 'lucide-react';
import AuthLayout from '../../layouts/AuthLayout';
import { useAuth } from '../../context/AuthContext';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [role, setRole] = useState('STUDENT');
  const [form, setForm] = useState({
    name: '',
    email: '',
    qualification: '',
    expertise: '',
    organization: '',
    password: '',
    confirmPassword: '',
    agree: true,
  });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!form.name.trim() || !form.email.trim() || !form.password) {
      setError('Please complete all required fields.');
      return;
    }
    if (form.password.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }
    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    if (!form.agree) {
      setError('Please accept the Terms of Service and Privacy Policy.');
      return;
    }

    try {
      setLoading(true);
      const data = await register({ ...form, role });
      navigate('/verify-email', {
        state: {
          name: form.name,
          email: form.email,
          role,
          devOtp: data?.devOtp || '',
        },
      });
    } catch (err) {
      setError(err.message || 'Unable to register right now.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title={
        role === 'INSTRUCTOR'
          ? 'Deliver Courses & Guide Students Online'
          : 'Start Your Online Learning Journey Today'
      }
      description={
        role === 'INSTRUCTOR'
          ? 'Register as an instructor to build structured modules, host live sessions, automate quizzes, and track student performance.'
          : 'Create your account to enroll in structured courses, attend live classes, submit assignments, and earn verified certificates.'
      }
      features={
        role === 'INSTRUCTOR'
          ? [
              'Create modules, video lessons & downloadable resources',
              'Schedule live classes and manage student attendance',
              'Evaluate assignments & auto-grade objective quizzes',
            ]
          : [
              'Instant access to course catalogue & free lessons',
              'Secure email verification & personal progress dashboard',
              'Direct Q&A forums with instructors and peers',
            ]
      }
    >
      <section className="w-full max-w-[480px] bg-white border border-[#E2E8F0] rounded-[10px] p-8 shadow-sm">
        <div className="mb-5">
          <h1 className="text-[24px] font-semibold text-[#0F172A] mb-1">Create your account</h1>
          <p className="text-[14px] text-[#64748B]">
            {role === 'INSTRUCTOR'
              ? 'Fill in your professional details to register as an instructor.'
              : 'Fill in your details below to register on the platform.'}
          </p>
        </div>

        <div className="mb-4">
          <span className="block text-[13px] font-medium text-[#334155] mb-2">Register as</span>
          <div className="grid grid-cols-2 gap-2.5">
            {['STUDENT', 'INSTRUCTOR'].map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setRole(item)}
                className={`h-[40px] rounded-[6px] border text-[13px] font-medium transition cursor-pointer ${
                  role === item
                    ? 'border-[#2563EB] bg-[#DBEAFE] text-[#1D4ED8] font-semibold'
                    : 'border-[#CBD5E1] bg-white text-[#334155] hover:bg-[#F8FAFC]'
                }`}
              >
                {item === 'STUDENT' ? 'Student' : 'Instructor'}
              </button>
            ))}
          </div>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-[6px] bg-[#FEE2E2] text-[#B91C1C] text-[13px] flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div>
            <label className="block text-[13px] font-medium text-[#334155] mb-1">Full Name</label>
            <input
              name="name"
              value={form.name}
              onChange={handleChange}
              placeholder="Enter your full name"
              className="w-full h-[42px] px-3 border border-[#CBD5E1] rounded-[6px] text-[14px] text-[#0F172A] focus:outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-[#DBEAFE]"
            />
          </div>

          <div>
            <label className="block text-[13px] font-medium text-[#334155] mb-1">
              Email Address
            </label>
            <input
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              placeholder="you@example.com"
              className="w-full h-[42px] px-3 border border-[#CBD5E1] rounded-[6px] text-[14px] text-[#0F172A] focus:outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-[#DBEAFE]"
            />
          </div>

          {role === 'INSTRUCTOR' && (
            <>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[13px] font-medium text-[#334155] mb-1">
                    Qualification
                  </label>
                  <input
                    name="qualification"
                    value={form.qualification}
                    onChange={handleChange}
                    placeholder="e.g. MSc in IT"
                    className="w-full h-[42px] px-3 border border-[#CBD5E1] rounded-[6px] text-[14px] text-[#0F172A] focus:outline-none focus:border-[#2563EB]"
                  />
                </div>
                <div>
                  <label className="block text-[13px] font-medium text-[#334155] mb-1">
                    Area of Expertise
                  </label>
                  <input
                    name="expertise"
                    value={form.expertise}
                    onChange={handleChange}
                    placeholder="e.g. Web Dev"
                    className="w-full h-[42px] px-3 border border-[#CBD5E1] rounded-[6px] text-[14px] text-[#0F172A] focus:outline-none focus:border-[#2563EB]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[13px] font-medium text-[#334155] mb-1">
                  Organization / Professional Info
                </label>
                <input
                  name="organization"
                  value={form.organization}
                  onChange={handleChange}
                  placeholder="Institution name & teaching experience"
                  className="w-full h-[42px] px-3 border border-[#CBD5E1] rounded-[6px] text-[14px] text-[#0F172A] focus:outline-none focus:border-[#2563EB]"
                />
              </div>
            </>
          )}

          <div className={role === 'INSTRUCTOR' ? 'grid grid-cols-2 gap-3' : 'space-y-3.5'}>
            <div>
              <label className="block text-[13px] font-medium text-[#334155] mb-1">Password</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  value={form.password}
                  onChange={handleChange}
                  placeholder="Min. 8 characters"
                  className="w-full h-[42px] pl-3 pr-9 border border-[#CBD5E1] rounded-[6px] text-[14px] text-[#0F172A] focus:outline-none focus:border-[#2563EB]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#64748B] cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-[13px] font-medium text-[#334155] mb-1">
                Confirm Password
              </label>
              <input
                type={showPassword ? 'text' : 'password'}
                name="confirmPassword"
                value={form.confirmPassword}
                onChange={handleChange}
                placeholder="Re-enter password"
                className="w-full h-[42px] px-3 border border-[#CBD5E1] rounded-[6px] text-[14px] text-[#0F172A] focus:outline-none focus:border-[#2563EB]"
              />
            </div>
          </div>

          <label className="flex items-start gap-2.5 text-[13px] text-[#64748B] pt-1 cursor-pointer">
            <input
              type="checkbox"
              name="agree"
              checked={form.agree}
              onChange={handleChange}
              className="w-4 h-4 mt-0.5 accent-[#2563EB]"
            />
            <span>
              I agree to the{' '}
              <span className="text-[#2563EB] font-medium">Terms of Service</span> and{' '}
              <span className="text-[#2563EB] font-medium">Privacy Policy</span>.
            </span>
          </label>

          <button
            type="submit"
            disabled={loading}
            className="w-full h-[40px] rounded-[6px] bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-[14px] font-medium transition disabled:opacity-50 cursor-pointer"
          >
            {loading
              ? 'Creating account...'
              : role === 'INSTRUCTOR'
              ? 'Create Instructor Account'
              : 'Create Account'}
          </button>
        </form>

        <p className="text-center text-[14px] text-[#64748B] mt-5">
          Already have an account?{' '}
          <Link to="/login" className="text-[#2563EB] font-medium hover:underline">
            Sign In
          </Link>
        </p>
      </section>
    </AuthLayout>
  );
}
