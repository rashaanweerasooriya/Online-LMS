const organizationService = require('../services/organizationService');
const { sendSuccess } = require('../utils/apiResponse');

const organizationController = {
  async listOrganizations(req, res, next) {
    try {
      const { organizations, summary, pagination } =
        await organizationService.listOrganizations(req.query);
      return sendSuccess(
        res,
        { organizations, summary },
        'Organizations retrieved successfully.',
        200,
        pagination
      );
    } catch (err) {
      return next(err);
    }
  },

  async getOrganizationById(req, res, next) {
    try {
      const data = await organizationService.getOrganizationById(req.params.id);
      return sendSuccess(res, data, 'Organization details retrieved successfully.');
    } catch (err) {
      return next(err);
    }
  },

  async createOrganization(req, res, next) {
    try {
      const data = await organizationService.createOrganization(req.body);
      return sendSuccess(res, data, 'Organization created successfully.', 201);
    } catch (err) {
      return next(err);
    }
  },

  async updateOrganization(req, res, next) {
    try {
      const data = await organizationService.updateOrganization(req.params.id, req.body);
      return sendSuccess(res, data, 'Organization updated successfully.');
    } catch (err) {
      return next(err);
    }
  },

  async updateOrganizationStatus(req, res, next) {
    try {
      const data = await organizationService.updateOrganizationStatus(
        req.params.id,
        req.body.status
      );
      return sendSuccess(res, data, 'Organization status updated successfully.');
    } catch (err) {
      return next(err);
    }
  },

  async deleteOrganization(req, res, next) {
    try {
      const data = await organizationService.deleteOrganization(req.params.id);
      return sendSuccess(res, data, 'Organization deleted successfully.');
    } catch (err) {
      return next(err);
    }
  },
};

module.exports = organizationController;