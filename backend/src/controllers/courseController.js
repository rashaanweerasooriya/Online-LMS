const courseService = require('../services/courseService');
const { sendSuccess } = require('../utils/apiResponse');

const courseController = {
  async listCourses(req, res, next) {
    try {
      const { courses, summary, pagination } = await courseService.listCourses(req.query);
      return sendSuccess(
        res,
        { courses, summary },
        'Courses retrieved successfully.',
        200,
        pagination
      );
    } catch (err) {
      return next(err);
    }
  },

  async getCourseById(req, res, next) {
    try {
      const data = await courseService.getCourseById(req.params.id);
      return sendSuccess(res, data, 'Course details retrieved successfully.');
    } catch (err) {
      return next(err);
    }
  },

  async createCourse(req, res, next) {
    try {
      const data = await courseService.createCourse(req.body);
      return sendSuccess(res, data, 'Course created successfully.', 201);
    } catch (err) {
      return next(err);
    }
  },

  async updateCourse(req, res, next) {
    try {
      const data = await courseService.updateCourse(req.params.id, req.body);
      return sendSuccess(res, data, 'Course updated successfully.');
    } catch (err) {
      return next(err);
    }
  },

  async updateCourseStatus(req, res, next) {
    try {
      const data = await courseService.updateCourseStatus(req.params.id, req.body.status);
      return sendSuccess(res, data, 'Course status updated successfully.');
    } catch (err) {
      return next(err);
    }
  },

  async assignInstructor(req, res, next) {
    try {
      const data = await courseService.assignInstructor(
        req.params.id,
        req.body.instructorId
      );
      const message = req.body.instructorId
        ? 'Instructor assigned to course successfully.'
        : 'Instructor unassigned from course successfully.';
      return sendSuccess(res, data, message);
    } catch (err) {
      return next(err);
    }
  },

  async deleteCourse(req, res, next) {
    try {
      const data = await courseService.deleteCourse(req.params.id);
      return sendSuccess(res, data, 'Course deleted successfully.');
    } catch (err) {
      return next(err);
    }
  },
};

module.exports = courseController;