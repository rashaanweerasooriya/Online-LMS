const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PUBLIC_ROLES = ['STUDENT', 'INSTRUCTOR'];

const isValidEmail = (email) => typeof email === 'string' && EMAIL_REGEX.test(email.trim());

const validateRegister = (req) => {
  const { name, email, password, role } = req.body || {};
  const errors = [];

  if (!name || typeof name !== 'string' || name.trim().length < 2) {
    errors.push({ field: 'name', message: 'Full name must be at least 2 characters long.' });
  }

  if (!isValidEmail(email)) {
    errors.push({ field: 'email', message: 'Please provide a valid email address.' });
  }

  if (!password || typeof password !== 'string' || password.length < 8) {
    errors.push({ field: 'password', message: 'Password must be at least 8 characters long.' });
  }

  if (role && !PUBLIC_ROLES.includes(String(role).toUpperCase())) {
    errors.push({ field: 'role', message: 'Role must be either STUDENT or INSTRUCTOR.' });
  }

  return errors;
};

const validateLogin = (req) => {
  const { email, password } = req.body || {};
  const errors = [];

  if (!isValidEmail(email)) {
    errors.push({ field: 'email', message: 'Please provide a valid email address.' });
  }

  if (!password || typeof password !== 'string') {
    errors.push({ field: 'password', message: 'Password is required.' });
  }

  return errors;
};

const validateEmailOnly = (req) => {
  const { email } = req.body || {};
  const errors = [];

  if (!isValidEmail(email)) {
    errors.push({ field: 'email', message: 'Please provide a valid email address.' });
  }

  return errors;
};

const validateOtpRequest = (req) => {
  const { email, code, otp } = req.body || {};
  const otpValue = String(code ?? otp ?? '').trim();
  const errors = [];

  if (!isValidEmail(email)) {
    errors.push({ field: 'email', message: 'Please provide a valid email address.' });
  }

  if (!/^\d{6}$/.test(otpValue)) {
    errors.push({ field: 'code', message: 'A valid 6-digit verification code is required.' });
  }

  return errors;
};

const validateResetPassword = (req) => {
  const { email, code, otp, password, newPassword } = req.body || {};
  const otpValue = String(code ?? otp ?? '').trim();
  const nextPassword = newPassword ?? password;
  const errors = [];

  if (!isValidEmail(email)) {
    errors.push({ field: 'email', message: 'Please provide a valid email address.' });
  }

  if (!/^\d{6}$/.test(otpValue)) {
    errors.push({ field: 'code', message: 'A valid 6-digit reset code is required.' });
  }

  if (!nextPassword || typeof nextPassword !== 'string' || nextPassword.length < 8) {
    errors.push({ field: 'password', message: 'New password must be at least 8 characters long.' });
  }

  return errors;
};

module.exports = {
  validateRegister,
  validateLogin,
  validateEmailOnly,
  validateOtpRequest,
  validateResetPassword,
};