const authService = require('../services/authService');
const { sendSuccess } = require('../utils/apiResponse');

const authController = {
  async register(req, res, next) {
    try {
      const data = await authService.register(req.body);
      return sendSuccess(
        res,
        data,
        'Registration successful. Please verify your email using the 6-digit code.',
        201
      );
    } catch (err) {
      return next(err);
    }
  },

  async verifyEmail(req, res, next) {
    try {
      const data = await authService.verifyEmail(req.body);
      return sendSuccess(res, data, 'Email verified successfully.');
    } catch (err) {
      return next(err);
    }
  },

  async resendOtp(req, res, next) {
    try {
      const data = await authService.resendOtp(req.body);
      return sendSuccess(res, data, 'A new verification code has been sent.');
    } catch (err) {
      return next(err);
    }
  },

  async login(req, res, next) {
    try {
      const data = await authService.login(req.body);
      return sendSuccess(res, data, 'Signed in successfully.');
    } catch (err) {
      return next(err);
    }
  },

  async forgotPassword(req, res, next) {
    try {
      const data = await authService.forgotPassword(req.body);
      return sendSuccess(
        res,
        data,
        'If an account exists for that email, a 6-digit password reset code has been sent.'
      );
    } catch (err) {
      return next(err);
    }
  },

  async verifyResetCode(req, res, next) {
    try {
      const data = await authService.verifyResetCode(req.body);
      return sendSuccess(res, data, 'Reset code verified.');
    } catch (err) {
      return next(err);
    }
  },

  async resetPassword(req, res, next) {
    try {
      const data = await authService.resetPassword(req.body);
      return sendSuccess(res, data, 'Password has been reset successfully.');
    } catch (err) {
      return next(err);
    }
  },

  async me(req, res, next) {
    try {
      const data = await authService.getCurrentUser(req.user.id);
      return sendSuccess(res, data, 'Authenticated user profile retrieved.');
    } catch (err) {
      return next(err);
    }
  },
};

module.exports = authController;