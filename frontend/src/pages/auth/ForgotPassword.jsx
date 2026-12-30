import { useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Lock, ShieldCheck, ArrowLeft } from 'lucide-react';
import AuthLayout from '../../layouts/AuthLayout';
import { useAuth } from '../../context/AuthContext';

export default function ForgotPassword() {
  const navigate = useNavigate();
  const { forgotPassword, verifyResetCode } = useAuth();
  const inputRefs = useRef([]);

  const [step, setStep] = useState('EMAIL');
  const [email, setEmail] = useState('');
  const [code, setCode] = useState(['', '', '', '', '', '']);
  const [devOtp, setDevOtp] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSendCode = async (e) => {
    e.preventDefault();
    const cleanEmail = email.trim();
    if (!cleanEmail) {
      setError('Please enter your registered email address.');
      return;
    }

    try {
      setLoading(true);
      setError('');
      const data = await forgotPassword(cleanEmail);
      setDevOtp(data?.devOtp || '');
      setCode(['', '', '', '', '', '']);
      setStep('CODE');
    } catch (err) {
      setError(err.message || 'Could not send verification code.');
    } finally {
      setLoading(false);
    }
  };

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

  const handleVerifyCode = async (e) => {
    e.preventDefault();
    const otp = code.join('');
    if (otp.length < 6) {
      setError('Please enter the 6-digit password reset code.');
      return;
    }

    try {
      setLoading(true);
      setError('');
      await verifyResetCode(email.trim(), otp);
      navigate('/reset-password', { state: { email: email.trim(), code: otp } });
    } catch (err) {
      setError(err.message || 'Invalid or expired reset code.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title={step === 'EMAIL' ? 'Secure Account Recovery' : 'Check Your Inbox'}
      description={
        step === 'EMAIL'
          ? 'Enter your registered email address and we will send a secure verification code to help you regain access.'
          : 'Enter the one-time password reset code sent to your email address before creating a new password.'
      }
    >
      <section className="w-full max-w-[460px] bg-white border border-[#E2E8F0] rounded-[10px] p-9 shadow-sm">
        {step === 'EMAIL' ? (
          <>
            <div className="w-[52px] h-[52px] rounded-[12px] bg-[#DBEAFE] text-[#2563EB] flex items-center justify-center mb-5">
              <Lock className="w-6 h-6" />
            </div>
            <h1 className="text-[24px] font-semibold text-[#0F172A] mb-2">Forgot Password?</h1>
            <p className="text-[14px] text-[#64748B] mb-6">
              Enter the email address associated with your account and we&apos;ll send a verification code.
            </p>
            {error && (
              <p className="text-[13px] text-[#DC2626] bg-[#FEE2E2] rounded-[6px] py-2 px-3 mb-4">
                {error}
              </p>
            )}
            <form onSubmit={handleSendCode} className="space-y-5">
              <div>
                <label className="block text-[13px] font-medium text-[#334155] mb-1.5">
                  Email Address
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your registered email"
                  className="w-full h-[42px] px-3 border border-[#CBD5E1] rounded-[6px] text-[14px] text-[#0F172A] focus:outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-[#DBEAFE]"
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full h-[40px] rounded-[6px] bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-[14px] font-medium cursor-pointer disabled:opacity-50"
              >
                {loading ? 'Sending...' : 'Send Verification Code'}
              </button>
            </form>
          </>
        ) : (
          <div className="text-center">
            <div className="w-14 h-14 rounded-[12px] bg-[#DBEAFE] text-[#2563EB] flex items-center justify-center mx-auto mb-5">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h1 className="text-[24px] font-semibold text-[#0F172A] mb-2">Check your email</h1>
            <p className="text-[14px] text-[#64748B] mb-3">
              Enter the 6-digit password reset code sent to:
            </p>
            <div className="inline-flex items-center gap-2 bg-[#F8FAFC] border border-[#E2E8F0] rounded-[6px] px-3 py-1.5 text-[13px] font-medium text-[#0F172A] mb-5">
              <span>{email}</span>
              <button
                type="button"
                onClick={() => setStep('EMAIL')}
                className="text-[#2563EB] text-[12px] hover:underline cursor-pointer"
              >
                Change
              </button>
            </div>

            {devOtp && (
              <div className="mb-4 rounded-[6px] border border-[#BFDBFE] bg-[#EFF6FF] px-3 py-2 text-[12px] text-[#1D4ED8]">
                Dev Reset OTP: <strong className="font-mono tracking-widest">{devOtp}</strong>
              </div>
            )}

            {error && (
              <p className="text-[13px] text-[#DC2626] bg-[#FEE2E2] rounded-[6px] py-2 px-3 mb-4">
                {error}
              </p>
            )}
            <form onSubmit={handleVerifyCode}>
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
                disabled={loading}
                className="w-full h-[40px] rounded-[6px] bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-[14px] font-medium cursor-pointer disabled:opacity-50"
              >
                {loading ? 'Verifying...' : 'Verify & Continue'}
              </button>
            </form>
          </div>
        )}

        <div className="text-center mt-5">
          <Link
            to="/login"
            className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#334155] hover:text-[#2563EB]"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Login
          </Link>
        </div>
      </section>
    </AuthLayout>
  );
}