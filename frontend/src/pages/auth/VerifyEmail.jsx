import { useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Mail, CheckCircle2, ArrowLeft } from 'lucide-react';
import AuthLayout from '../../layouts/AuthLayout';
import { useAuth } from '../../context/AuthContext';

export default function VerifyEmail() {
  const { state } = useLocation();
  const navigate = useNavigate();
  const { verifyEmail, resendOtp } = useAuth();
  const inputRefs = useRef([]);

  const email = state?.email || '';
  const name = state?.name || 'New Member';
  const role = state?.role || 'STUDENT';

  const [code, setCode] = useState(['', '', '', '', '', '']);
  const [devOtp, setDevOtp] = useState(state?.devOtp || '');
  const [verified, setVerified] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [resending, setResending] = useState(false);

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

  const handleVerify = async (e) => {
    e.preventDefault();
    if (!email) {
      setError('Missing email address. Please register again.');
      return;
    }
    const otp = code.join('');
    if (otp.length < 6) {
      setError('Please enter the complete 6-digit verification code.');
      return;
    }

    try {
      setSubmitting(true);
      setError('');
      await verifyEmail(email, otp);
      setVerified(true);
    } catch (err) {
      setError(err.message || 'Verification failed. Please check your code.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleResend = async () => {
    if (!email) return;
    try {
      setResending(true);
      setError('');
      setInfo('');
      const data = await resendOtp(email);
      if (data?.devOtp) {
        setDevOtp(data.devOtp);
      }
      setInfo('A new 6-digit verification code has been sent.');
    } catch (err) {
      setError(err.message || 'Failed to resend code.');
    } finally {
      setResending(false);
    }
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
            <div className="inline-flex items-center gap-2 bg-[#F8FAFC] border border-[#E2E8F0] rounded-[6px] px-3 py-1.5 text-[13px] font-medium text-[#0F172A] mb-5">
              <span>{email || 'No email provided'}</span>
              <Link to="/register" className="text-[#2563EB] text-[12px] hover:underline">
                Change
              </Link>
            </div>

            {devOtp && (
              <div className="mb-4 rounded-[6px] border border-[#BFDBFE] bg-[#EFF6FF] px-3 py-2 text-[12px] text-[#1D4ED8]">
                Dev OTP Code: <strong className="font-mono tracking-widest">{devOtp}</strong>
              </div>
            )}

            {info && (
              <p className="text-[13px] text-[#15803D] bg-[#DCFCE7] rounded-[6px] py-2 px-3 mb-4">
                {info}
              </p>
            )}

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
                disabled={submitting}
                className="w-full h-[40px] rounded-[6px] bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-[14px] font-medium mb-4 cursor-pointer disabled:opacity-50"
              >
                {submitting ? 'Verifying...' : 'Verify Email'}
              </button>
            </form>

            <p className="text-[13px] text-[#64748B] mb-5">
              Didn&apos;t receive the code?{' '}
              <button
                type="button"
                disabled={resending}
                onClick={handleResend}
                className="text-[#2563EB] font-medium hover:underline cursor-pointer disabled:opacity-50"
              >
                {resending ? 'Sending...' : 'Resend Code'}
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