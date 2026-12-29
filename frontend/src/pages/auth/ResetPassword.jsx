import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { KeyRound, CheckCircle2, Eye, EyeOff, ArrowLeft, Check } from 'lucide-react';
import AuthLayout from '../../layouts/AuthLayout';
import { useAuth } from '../../context/AuthContext';

export default function ResetPassword() {
  const { state } = useLocation();
  const navigate = useNavigate();
  const { resetPassword } = useAuth();

  const email = state?.email || '';
  const code = state?.code || '';

  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [show, setShow] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  const hasLength = password.length >= 8;
  const hasMix = /[A-Z]/.test(password) && /[a-z]/.test(password) && /\d/.test(password);
  const hasSpecial = /[^A-Za-z0-9]/.test(password);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !code) {
      setError('Reset session expired. Please request a new verification code.');
      return;
    }
    if (!hasLength) {
      setError('Password must be at least 8 characters long.');
      return;
    }
    if (password !== confirm) {
      setError('Passwords do not match.');
      return;
    }

    try {
      setLoading(true);
      setError('');
      await resetPassword(email, code, password);
      setDone(true);
    } catch (err) {
      setError(err.message || 'Unable to reset password right now.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title={done ? 'Password Updated Securely' : 'Create a Strong New Password'}
      description={
        done
          ? 'Your account credentials have been refreshed. You can now sign back in to your dashboard.'
          : 'Choose a unique password that you have not used before to keep your LMS account secure.'
      }
    >
      <section className="w-full max-w-[460px] bg-white border border-[#E2E8F0] rounded-[10px] p-9 shadow-sm">
        {!done ? (
          <>
            <div className="w-[52px] h-[52px] rounded-[12px] bg-[#DBEAFE] text-[#2563EB] flex items-center justify-center mb-5">
              <KeyRound className="w-6 h-6" />
            </div>
            <h1 className="text-[24px] font-semibold text-[#0F172A] mb-2">Set new password</h1>
            <p className="text-[14px] text-[#64748B] mb-5">
              Your new password must be different from previously used passwords.
            </p>
            {error && (
              <p className="text-[13px] text-[#DC2626] bg-[#FEE2E2] rounded-[6px] py-2 px-3 mb-4">
                {error}
              </p>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-[13px] font-medium text-[#334155] mb-1.5">
                  New Password
                </label>
                <div className="relative">
                  <input
                    type={show ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter new password"
                    className="w-full h-[42px] pl-3 pr-10 border border-[#CBD5E1] rounded-[6px] text-[14px] text-[#0F172A] focus:outline-none focus:border-[#2563EB]"
                  />
                  <button
                    type="button"
                    onClick={() => setShow((prev) => !prev)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#64748B] cursor-pointer"
                  >
                    {show ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-[8px] p-3 space-y-1.5 text-[12px]">
                {[
                  { met: hasLength, text: 'At least 8 characters long' },
                  { met: hasMix, text: 'Contains uppercase, lowercase & number' },
                  { met: hasSpecial, text: 'Contains one special character (!@#$%)' },
                ].map((rule) => (
                  <div
                    key={rule.text}
                    className={`flex items-center gap-2 ${
                      rule.met ? 'text-[#16A34A] font-medium' : 'text-[#64748B]'
                    }`}
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>{rule.text}</span>
                  </div>
                ))}
              </div>

              <div>
                <label className="block text-[13px] font-medium text-[#334155] mb-1.5">
                  Confirm New Password
                </label>
                <input
                  type={show ? 'text' : 'password'}
                  value={confirm}
                  onChange={(e) => setConfirm(e.target.value)}
                  placeholder="Re-enter new password"
                  className="w-full h-[42px] px-3 border border-[#CBD5E1] rounded-[6px] text-[14px] text-[#0F172A] focus:outline-none focus:border-[#2563EB]"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full h-[40px] rounded-[6px] bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-[14px] font-medium cursor-pointer disabled:opacity-50"
              >
                {loading ? 'Updating Password...' : 'Reset Password'}
              </button>
            </form>

            <div className="text-center mt-5">
              <Link
                to="/login"
                className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#334155] hover:text-[#2563EB]"
              >
                <ArrowLeft className="w-4 h-4" /> Back to Login
              </Link>
            </div>
          </>
        ) : (
          <div className="text-center py-2">
            <div className="w-16 h-16 rounded-full bg-[#DCFCE7] text-[#16A34A] flex items-center justify-center mx-auto mb-5">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h1 className="text-[24px] font-semibold text-[#0F172A] mb-2">
              Password Reset Successful
            </h1>
            <p className="text-[14px] text-[#64748B] mb-7">
              Your password has been updated successfully. Use your new password to sign in.
            </p>
            <button
              type="button"
              onClick={() => navigate('/login')}
              className="w-full h-[40px] rounded-[6px] bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-[14px] font-medium cursor-pointer"
            >
              Back to Login
            </button>
          </div>
        )}
      </section>
    </AuthLayout>
  );
}