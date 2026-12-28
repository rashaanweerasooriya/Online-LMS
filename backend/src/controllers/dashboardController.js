const dashboardService = require('../services/dashboardService');
const { sendSuccess } = require('../utils/apiResponse');

const dashboardController = {
  async getAdminDashboard(req, res, next) {
    try {
      const data = await dashboardService.getAdminDashboard();
      return sendSuccess(res, data, 'Admin dashboard data retrieved successfully.');
    } catch (err) {
      return next(err);
    }
  },
};

module.exports = dashboardController;