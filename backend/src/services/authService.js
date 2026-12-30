const crypto = require('crypto');
const authRepository = require('../repositories/authRepository');
const { hashPassword, comparePassword } = require('../utils/password');
const { signAccessToken } = require('../utils/jwt');
const AppError = require('../utils/appError');
const env = require('../config/env');
const { ROLES, USER_STATUS } = require('../constants/roles');

const OTP_EXPIRY_MINUTES = 15;

const normalizeEmail = (email) => String(email).trim().toLowerCase();

const generateOtp = () => String(crypto.randomInt(100000, 1000000));

const getOtpExpiryDate = () => new Date(Date.now() + OTP_EXPIRY_MINUTES * 60 * 1000);

const sanitizeUser = (user) => ({
  id: user.id,
  name: user.name,
  email: user.email,
  role: user.role,
  status: user.status,
  phone: user.phone,
  avatarUrl: user.avatarUrl,
  qualification: user.qualification,
  expertise: user.expertise,
  emailVerified: user.emailVerified,
  organizationId: user.organizationId,
  organization: user.organization || null,
  createdAt: user.createdAt,
});

const verifyUserOtp = (user, rawCode) => {
  const code = String(rawCode || '').trim();
  if (!user || !user.otpCode || user.otpCode !== code) {
    throw new AppError('Invalid verification code.', 400);
  }
  if (!user.otpExpiresAt || new Date(user.otpExpiresAt) < new Date()) {
    throw new AppError('Verification code has expired. Please request a new code.', 400);
  }
};

const authService = {
  async register(payload) {
    const email = normalizeEmail(payload.email);
    const existing = await authRepository.findUserByEmail(email);

    if (existing) {
      throw new AppError('An account with this email address already exists.', 409);
    }

    const requestedRole = String(payload.role || ROLES.STUDENT).toUpperCase();
    const role = requestedRole === ROLES.INSTRUCTOR ? ROLES.INSTRUCTOR : ROLES.STUDENT;

    let organizationId = null;
    if (payload.organizationId) {
      organizationId = Number(payload.organizationId);
    } else if (payload.organization && typeof payload.organization === 'string') {
      const matchedOrg = await authRepository.findOrganizationByName(payload.organization.trim());
      if (matchedOrg) {
        organizationId = matchedOrg.id;
      }
    }

    const passwordHash = await hashPassword(payload.password);
    const otpCode = generateOtp();
    const otpExpiresAt = getOtpExpiryDate();

    const user = await authRepository.createUser({
      name: payload.name.trim(),
      email,
      passwordHash,
      role,
      status: USER_STATUS.ACTIVE,
      phone: payload.phone ? String(payload.phone).trim() : null,
      qualification: payload.qualification ? String(payload.qualification).trim() : null,
      expertise: payload.expertise ? String(payload.expertise).trim() : null,
      emailVerified: false,
      otpCode,
      otpExpiresAt,
      organizationId,
    });

    const result = {
      user: sanitizeUser(user),
      requiresVerification: true,
    };

    if (env.nodeEnv !== 'production') {
      result.devOtp = otpCode;
    }

    return result;
  },

  async verifyEmail(payload) {
    const email = normalizeEmail(payload.email);
    const code = payload.code ?? payload.otp;
    const user = await authRepository.findUserByEmail(email);

    if (!user) {
      throw new AppError('Account not found for this email address.', 404);
    }

    if (user.emailVerified) {
      return { user: sanitizeUser(user), alreadyVerified: true };
    }

    verifyUserOtp(user, code);

    const updatedUser = await authRepository.updateUserById(user.id, {
      emailVerified: true,
      otpCode: null,
      otpExpiresAt: null,
    });

    return { user: sanitizeUser(updatedUser) };
  },

  async resendOtp(payload) {
    const email = normalizeEmail(payload.email);
    const user = await authRepository.findUserByEmail(email);

    if (!user) {
      throw new AppError('Account not found for this email address.', 404);
    }

    if (user.emailVerified) {
      throw new AppError('This email address is already verified.', 400);
    }

    const otpCode = generateOtp();
    await authRepository.updateUserById(user.id, {
      otpCode,
      otpExpiresAt: getOtpExpiryDate(),
    });

    const result = { email };
    if (env.nodeEnv !== 'production') {
      result.devOtp = otpCode;
    }
    return result;
  },

  async login(payload) {
    const email = normalizeEmail(payload.email);
    const user = await authRepository.findUserByEmail(email);

    if (!user) {
      throw new AppError('Invalid email address or password.', 401);
    }

    const isMatch = await comparePassword(payload.password, user.passwordHash);
    if (!isMatch) {
      throw new AppError('Invalid email address or password.', 401);
    }

    if (user.status === USER_STATUS.SUSPENDED || user.status === USER_STATUS.INACTIVE) {
      throw new AppError('Your account is currently suspended or inactive. Contact an administrator.', 403);
    }

    if (!user.emailVerified) {
      throw new AppError('Please verify your email address before signing in.', 403);
    }

    const token = signAccessToken({
      sub: user.id,
      role: user.role,
      email: user.email,
    });

    return {
      token,
      user: sanitizeUser(user),
    };
  },

  async forgotPassword(payload) {
    const email = normalizeEmail(payload.email);
    const user = await authRepository.findUserByEmail(email);

    if (!user) {
      return { email };
    }

    const otpCode = generateOtp();
    await authRepository.updateUserById(user.id, {
      otpCode,
      otpExpiresAt: getOtpExpiryDate(),
    });

    const result = { email };
    if (env.nodeEnv !== 'production') {
      result.devOtp = otpCode;
    }
    return result;
  },

  async verifyResetCode(payload) {
    const email = normalizeEmail(payload.email);
    const code = payload.code ?? payload.otp;
    const user = await authRepository.findUserByEmail(email);

    verifyUserOtp(user, code);

    return { email, valid: true };
  },

  async resetPassword(payload) {
    const email = normalizeEmail(payload.email);
    const code = payload.code ?? payload.otp;
    const nextPassword = payload.newPassword ?? payload.password;
    const user = await authRepository.findUserByEmail(email);

    verifyUserOtp(user, code);

    const passwordHash = await hashPassword(nextPassword);
    await authRepository.updateUserById(user.id, {
      passwordHash,
      otpCode: null,
      otpExpiresAt: null,
    });

    return { email };
  },

  async getCurrentUser(userId) {
    const user = await authRepository.findUserById(userId);
    if (!user) {
      throw new AppError('User account not found.', 404);
    }
    return { user: sanitizeUser(user) };
  },
};

module.exports = authService;