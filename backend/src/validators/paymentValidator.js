const { PAYMENT_STATUS } = require('../constants/roles');

const VALID_STATUSES = Object.values(PAYMENT_STATUS);

const validateCreateAdminPayment = (req) => {
  const { studentId, courseId, amount, discount, status } = req.body || {};
  const errors = [];

  if (!Number.isInteger(Number(studentId)) || Number(studentId) < 1) {
    errors.push({ field: 'studentId', message: 'A valid studentId is required.' });
  }

  if (!Number.isInteger(Number(courseId)) || Number(courseId) < 1) {
    errors.push({ field: 'courseId', message: 'A valid courseId is required.' });
  }

  if (amount !== undefined && amount !== null && amount !== '') {
    const parsedAmount = Number(amount);
    if (Number.isNaN(parsedAmount) || parsedAmount < 0) {
      errors.push({ field: 'amount', message: 'Amount must be a non-negative number.' });
    }
  }

  if (discount !== undefined && discount !== null && discount !== '') {
    const parsedDiscount = Number(discount);
    if (Number.isNaN(parsedDiscount) || parsedDiscount < 0) {
      errors.push({ field: 'discount', message: 'Discount must be a non-negative number.' });
    }
  }

  if (status && !VALID_STATUSES.includes(String(status).toUpperCase())) {
    errors.push({
      field: 'status',
      message: `Status must be one of: ${VALID_STATUSES.join(', ')}.`,
    });
  }

  return errors;
};

const validateStudentCheckout = (req) => {
  const { courseId, discount } = req.body || {};
  const errors = [];

  if (!Number.isInteger(Number(courseId)) || Number(courseId) < 1) {
    errors.push({ field: 'courseId', message: 'A valid courseId is required.' });
  }

  if (discount !== undefined && discount !== null && discount !== '') {
    const parsedDiscount = Number(discount);
    if (Number.isNaN(parsedDiscount) || parsedDiscount < 0) {
      errors.push({ field: 'discount', message: 'Discount must be a non-negative number.' });
    }
  }

  return errors;
};

const validateRefundPayment = (req) => {
  const { reason } = req.body || {};
  const errors = [];

  if (!reason || typeof reason !== 'string' || reason.trim().length < 3) {
    errors.push({
      field: 'reason',
      message: 'Refund reason must be at least 3 characters long.',
    });
  }

  return errors;
};

const validateUpdatePaymentStatus = (req) => {
  const { status } = req.body || {};
  const errors = [];

  if (!status || !VALID_STATUSES.includes(String(status).toUpperCase())) {
    errors.push({
      field: 'status',
      message: `Status must be one of: ${VALID_STATUSES.join(', ')}.`,
    });
  }

  return errors;
};

module.exports = {
  validateCreateAdminPayment,
  validateStudentCheckout,
  validateRefundPayment,
  validateUpdatePaymentStatus,
};