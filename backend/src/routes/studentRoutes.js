const express = require('express');
const paymentController = require('../controllers/paymentController');
const { authenticate, authorize } = require('../middleware/authMiddleware');
const validateRequest = require('../middleware/validateRequest');
const { validateStudentCheckout } = require('../validators/paymentValidator');
const { ROLES } = require('../constants/roles');

const router = express.Router();

// Protect all /api/v1/student/* endpoints for STUDENT users only
router.use(authenticate, authorize(ROLES.STUDENT));

// FE-09: Student Payment History & Checkout
router.get('/payments', paymentController.listStudentPayments);
router.get('/payments/:id', paymentController.getStudentPaymentReceipt);
router.post(
  '/payments',
  validateRequest(validateStudentCheckout),
  paymentController.createStudentCheckout
);

module.exports = router;