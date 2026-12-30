const categoryService = require('../services/categoryService');
const { sendSuccess } = require('../utils/apiResponse');

const categoryController = {
  async listCategories(req, res, next) {
    try {
      const { categories, summary, pagination } =
        await categoryService.listCategories(req.query);
      return sendSuccess(
        res,
        { categories, summary },
        'Categories retrieved successfully.',
        200,
        pagination
      );
    } catch (err) {
      return next(err);
    }
  },

  async getCategoryById(req, res, next) {
    try {
      const data = await categoryService.getCategoryById(req.params.id);
      return sendSuccess(res, data, 'Category details retrieved successfully.');
    } catch (err) {
      return next(err);
    }
  },

  async createCategory(req, res, next) {
    try {
      const data = await categoryService.createCategory(req.body);
      return sendSuccess(res, data, 'Category created successfully.', 201);
    } catch (err) {
      return next(err);
    }
  },

  async updateCategory(req, res, next) {
    try {
      const data = await categoryService.updateCategory(req.params.id, req.body);
      return sendSuccess(res, data, 'Category updated successfully.');
    } catch (err) {
      return next(err);
    }
  },

  async updateCategoryStatus(req, res, next) {
    try {
      const data = await categoryService.updateCategoryStatus(
        req.params.id,
        req.body.status
      );
      return sendSuccess(res, data, 'Category status updated successfully.');
    } catch (err) {
      return next(err);
    }
  },

  async deleteCategory(req, res, next) {
    try {
      const data = await categoryService.deleteCategory(req.params.id);
      return sendSuccess(res, data, 'Category deleted successfully.');
    } catch (err) {
      return next(err);
    }
  },
};

module.exports = categoryController;