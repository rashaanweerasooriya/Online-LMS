const paymentService = require('../services/paymentService');
const { sendSuccess } = require('../utils/apiResponse');

const paymentController = {
  // Admin endpoints (FE-08)
  async listAdminPayments(req, res, next) {
    try {
      const { payments, summary, pagination } = await paymentService.listAdminPayments(
        req.query
      );
      return sendSuccess(
        res,
        { payments, summary },
        'Payments retrieved successfully.',
        200,
        pagination
      );
    } catch (err) {
      return next(err);
    }
  },

  async getAdminPaymentDetails(req, res, next) {
    try {
      const data = await paymentService.getAdminPaymentDetails(req.params.id);
      return sendSuccess(res, data, 'Payment details retrieved successfully.');
    } catch (err) {
      return next(err);
    }
  },

  async createAdminPayment(req, res, next) {
    try {
      const data = await paymentService.createAdminPayment(req.body, req.user);
      return sendSuccess(res, data, 'Payment recorded successfully.', 201);
    } catch (err) {
      return next(err);
    }
  },

  async verifyPayment(req, res, next) {
    try {
      const data = await paymentService.verifyPayment(req.params.id, req.body, req.user);
      return sendSuccess(res, data, 'Payment verified and course access activated.');
    } catch (err) {
      return next(err);
    }
  },

  async refundPayment(req, res, next) {
    try {
      const data = await paymentService.refundPayment(req.params.id, req.body, req.user);
      return sendSuccess(res, data, 'Payment refunded successfully.');
    } catch (err) {
      return next(err);
    }
  },

  async updatePaymentStatus(req, res, next) {
    try {
      const data = await paymentService.updatePaymentStatus(
        req.params.id,
        req.body,
        req.user
      );
      return sendSuccess(res, data, 'Payment status updated successfully.');
    } catch (err) {
      return next(err);
    }
  },

  // Student endpoints (FE-09)
  async listStudentPayments(req, res, next) {
    try {
      const { payments, summary, pagination } = await paymentService.listStudentPayments(
        req.user.id,
        req.query
      );
      return sendSuccess(
        res,
        { payments, summary },
        'Student payment history retrieved successfully.',
        200,
        pagination
      );
    } catch (err) {
      return next(err);
    }
  },

  async getStudentPaymentReceipt(req, res, next) {
    try {
      const data = await paymentService.getStudentPaymentReceipt(
        req.user.id,
        req.params.id
      );
      return sendSuccess(res, data, 'Payment receipt retrieved successfully.');
    } catch (err) {
      return next(err);
    }
  },

  async createStudentCheckout(req, res, next) {
    try {
      const data = await paymentService.createStudentCheckout(req.user, req.body);
      return sendSuccess(res, data, 'Payment initiated successfully.', 201);
    } catch (err) {
      return next(err);
    }
  },
};

module.exports = paymentController;