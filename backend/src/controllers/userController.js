const userService = require('../services/userService');
const { sendSuccess } = require('../utils/apiResponse');

const userController = {
  async listUsers(req, res, next) {
    try {
      const { users, summary, pagination } = await userService.listUsers(req.query);
      return sendSuccess(
        res,
        { users, summary },
        'Users retrieved successfully.',
        200,
        pagination
      );
    } catch (err) {
      return next(err);
    }
  },

  async getUserById(req, res, next) {
    try {
      const data = await userService.getUserById(req.params.id);
      return sendSuccess(res, data, 'User details retrieved successfully.');
    } catch (err) {
      return next(err);
    }
  },

  async createUser(req, res, next) {
    try {
      const data = await userService.createUser(req.body);
      return sendSuccess(res, data, 'User created successfully.', 201);
    } catch (err) {
      return next(err);
    }
  },

  async updateUser(req, res, next) {
    try {
      const data = await userService.updateUser(req.params.id, req.body, req.user.id);
      return sendSuccess(res, data, 'User updated successfully.');
    } catch (err) {
      return next(err);
    }
  },

  async updateUserStatus(req, res, next) {
    try {
      const data = await userService.updateUserStatus(
        req.params.id,
        req.body.status,
        req.user.id
      );
      return sendSuccess(res, data, 'User status updated successfully.');
    } catch (err) {
      return next(err);
    }
  },

  async deleteUser(req, res, next) {
    try {
      const data = await userService.deleteUser(req.params.id, req.user.id);
      return sendSuccess(res, data, 'User deleted successfully.');
    } catch (err) {
      return next(err);
    }
  },
};

module.exports = userController;