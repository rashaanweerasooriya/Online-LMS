const settingsService = require('../services/settingsService');
const { sendSuccess } = require('../utils/apiResponse');

const settingsController = {
  async getPublicSettings(req, res, next) {
    try {
      const data = await settingsService.getPublicSettings();
      return sendSuccess(res, data, 'Public platform settings retrieved successfully.');
    } catch (err) {
      return next(err);
    }
  },

  async getAdminSettings(req, res, next) {
    try {
      const data = await settingsService.getAdminSettings();
      return sendSuccess(res, data, 'System settings retrieved successfully.');
    } catch (err) {
      return next(err);
    }
  },

  async updateSettings(req, res, next) {
    try {
      const data = await settingsService.updateSettings(req.body);
      return sendSuccess(res, data, 'System settings updated successfully.');
    } catch (err) {
      return next(err);
    }
  },

  async updateSection(req, res, next) {
    try {
      const data = await settingsService.updateSection(req.params.section, req.body);
      return sendSuccess(
        res,
        data,
        `${data.section.charAt(0).toUpperCase() + data.section.slice(1)} settings updated successfully.`
      );
    } catch (err) {
      return next(err);
    }
  },

  async resetSettings(req, res, next) {
    try {
      const section = req.body?.section ?? req.query?.section ?? null;
      const data = await settingsService.resetSettings(section);
      return sendSuccess(res, data, 'System settings restored to defaults.');
    } catch (err) {
      return next(err);
    }
  },
};

module.exports = settingsController;