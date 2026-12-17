import { useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Mail, CheckCircle2, ArrowLeft } from 'lucide-react';
import AuthLayout from '../../layouts/AuthLayout';

export default function VerifyEmail() {
  const { state } = useLocation();
  const navigate = useNavigate();
  const inputRefs = useRef([]);

  const email = state?.email || 'student@lms.lk';
  const name = state?.name || 'New Member';
  const role = state?.role || 'STUDENT';

  const [code, setCode] = useState(['', '', '', '', '', '']);
  const [verified, setVerified] = useState(false);
  const [error, setError] = useState('');

  const handleDigit = (idx, value) => {
    const clean = value.replace(/\D/g, '').slice(-1);
    const next = [...code];
    next[idx] = clean;
    setCode(next);
    if (error) setError('');

    if (clean && idx < 5) {
      inputRefs.current[idx + 1]?.focus();
    }
  };

  const handleKeyDown = (idx, e) => {
    if (e.key === 'Backspace' && !code[idx] && idx > 0) {
      inputRefs.current[idx - 1]?.focus();
    } else if (e.key === 'ArrowLeft' && idx > 0) {
      inputRefs.current[idx - 1]?.focus();
    } else if (e.key === 'ArrowRight' && idx < 5) {
      inputRefs.current[idx + 1]?.focus();
    }
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const pasted = e.clipboardData
      .getData('text')
      .replace(/\D/g, '')
      .slice(0, 6);
    if (!pasted) return;

    const next = ['', '', '', '', '', ''];
    for (let i = 0; i < pasted.length; i += 1) {
      next[i] = pasted[i];
    }
    setCode(next);
    if (error) setError('');

    const focusIdx = Math.min(pasted.length, 5);
    inputRefs.current[focusIdx]?.focus();
  };

  const handleVerify = (e) => {
    e.preventDefault();
    if (code.join('').length < 6) {
      setError('Please enter the complete 6-digit verification code.');
      return;
    }
    setError('');
    setVerified(true);
  };

  return (
    <AuthLayout
      title={verified ? "You're All Set to Start Learning" : 'Verify Your Email Address'}
      description={
        verified
          ? 'Your account is confirmed and active. Sign in to explore courses, join live classes, and track your academic progress.'
          : 'Email verification protects your academic records, course enrollments, and official completion certificates.'
      }
    >
      <section className="w-full max-w-[460px] bg-white border border-[#E2E8F0] rounded-[10px] p-9 shadow-sm text-center">
        {!verified ? (
          <>
            <div className="w-14 h-14 rounded-[12px] bg-[#DBEAFE] text-[#2563EB] flex items-center justify-center mx-auto mb-5">
              <Mail className="w-6 h-6" />
            </div>
            <h1 className="text-[24px] font-semibold text-[#0F172A] mb-2">Verify your email</h1>
            <p className="text-[14px] text-[#64748B] mb-3">
              We sent a 6-digit verification code to your email address.
            </p>
            <div className="inline-flex items-center gap-2 bg-[#F8FAFC] border border-[#E2E8F0] rounded-[6px] px-3 py-1.5 text-[13px] font-medium text-[#0F172A] mb-6">
              <span>{email}</span>
              <Link to="/register" className="text-[#2563EB] text-[12px] hover:underline">
                Change
              </Link>
            </div>

            {error && (
              <p className="text-[13px] text-[#DC2626] bg-[#FEE2E2] rounded-[6px] py-2 px-3 mb-4">
                {error}
              </p>
            )}

            <form onSubmit={handleVerify}>
              <div className="grid grid-cols-6 gap-2.5 mb-6" onPaste={handlePaste}>
                {code.map((digit, idx) => (
                  <input
                    key={idx}
                    ref={(el) => {
                      inputRefs.current[idx] = el;
                    }}
                    type="text"
                    inputMode="numeric"
                    autoFocus={idx === 0}
                    maxLength={1}
                    value={digit}
                    onChange={(e) => handleDigit(idx, e.target.value)}
                    onKeyDown={(e) => handleKeyDown(idx, e)}
                    placeholder="•"
                    className="h-[50px] w-full border border-[#CBD5E1] rounded-[6px] text-center text-[20px] font-semibold text-[#0F172A] focus:outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-[#DBEAFE]"
                  />
                ))}
              </div>
              <button
                type="submit"
                className="w-full h-[40px] rounded-[6px] bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-[14px] font-medium mb-4 cursor-pointer"
              >
                Verify Email
              </button>
            </form>

            <p className="text-[13px] text-[#64748B] mb-5">
              Didn&apos;t receive the code?{' '}
              <button type="button" className="text-[#2563EB] font-medium hover:underline cursor-pointer">
                Resend Code
              </button>
            </p>
            <Link
              to="/register"
              className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#334155] hover:text-[#2563EB]"
            >
              <ArrowLeft className="w-4 h-4" /> Back to Register
            </Link>
          </>
        ) : (
          <>
            <div className="w-16 h-16 rounded-full bg-[#DCFCE7] text-[#16A34A] flex items-center justify-center mx-auto mb-5">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h1 className="text-[24px] font-semibold text-[#0F172A] mb-2">Email Verified!</h1>
            <p className="text-[14px] text-[#64748B] mb-6">
              Your email address has been confirmed and your Online LMS account is ready to use.
            </p>
            <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-[8px] p-4 text-left space-y-2.5 text-[13px] mb-6">
              <div className="flex justify-between">
                <span className="text-[#64748B]">Account Name</span>
                <strong className="text-[#0F172A] font-medium">{name}</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-[#64748B]">Email Address</span>
                <strong className="text-[#0F172A] font-medium">{email}</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-[#64748B]">Assigned Role</span>
                <strong className="text-[#0F172A] font-medium">{role}</strong>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-[#64748B]">Status</span>
                <span className="bg-[#DCFCE7] text-[#15803D] text-[12px] font-medium px-2.5 py-0.5 rounded-full">
                  Verified
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => navigate('/login')}
              className="w-full h-[40px] rounded-[6px] bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-[14px] font-medium cursor-pointer"
            >
              Continue to Login
            </button>
          </>
        )}
      </section>
    </AuthLayout>
  );
}