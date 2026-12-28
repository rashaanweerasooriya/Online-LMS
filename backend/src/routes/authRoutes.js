const express = require('express');
const authController = require('../controllers/authController');
const { authenticate } = require('../middleware/authMiddleware');
const validateRequest = require('../middleware/validateRequest');
const {
  validateRegister,
  validateLogin,
  validateEmailOnly,
  validateOtpRequest,
  validateResetPassword,
} = require('../validators/authValidator');

const router = express.Router();

router.post('/register', validateRequest(validateRegister), authController.register);
router.post('/verify-email', validateRequest(validateOtpRequest), authController.verifyEmail);
router.post('/resend-otp', validateRequest(validateEmailOnly), authController.resendOtp);
router.post('/login', validateRequest(validateLogin), authController.login);
router.post('/forgot-password', validateRequest(validateEmailOnly), authController.forgotPassword);
router.post('/verify-reset-code', validateRequest(validateOtpRequest), authController.verifyResetCode);
router.post('/reset-password', validateRequest(validateResetPassword), authController.resetPassword);
router.get('/me', authenticate, authController.me);

module.exports = router;