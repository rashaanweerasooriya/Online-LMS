const express = require("express");
const { authenticate, authorize } = require("../middleware/authMiddleware");
const { staffCourse } = require("../services/learningAccess");
const staff = [authenticate, authorize("ADMIN", "INSTRUCTOR")];
const service = require("../services/lessonService");

const router = express.Router();

const base = "/courses/:courseId/modules/:moduleId/lessons";

router.use(base, ...staff, staffCourse);

// View all lessons
router.get(base, async (req, res) => {
  const data = await service.listLessons(req.courseId, req.params.moduleId);

  res.json({ success: true, data });
});

// Create lesson
router.post(base, async (req, res) => {
  const data = await service.createLesson(
    req.courseId,
    req.params.moduleId,
    req.body,
  );

  res.status(201).json({ success: true, data });
});

// Reorder lessons
router.patch(`${base}/reorder`, async (req, res) => {
  const data = await service.reorderLessons(
    req.courseId,
    req.params.moduleId,
    req.body?.ids,
  );

  res.json({ success: true, data });
});

router.patch(`${base}/:lessonId/availability`, async (req, res) => {
  const { availability, publishAt } = req.body ?? {};
  if (!["draft", "scheduled", "published"].includes(availability)) {
    return res
      .status(400)
      .json({ success: false, message: "Invalid lesson availability." });
  }
  const data = await service.updateLesson(
    req.courseId,
    req.params.moduleId,
    req.params.lessonId,
    {
      availability,
      ...(publishAt !== undefined ? { publishAt } : {}),
    },
  );
  return res.json({ success: true, data });
});

// View lesson details
router.get(`${base}/:lessonId`, async (req, res) => {
  const data = await service.getLesson(
    req.courseId,
    req.params.moduleId,
    req.params.lessonId,
  );

  res.json({ success: true, data });
});

// Update lesson
router.patch(`${base}/:lessonId`, async (req, res) => {
  const data = await service.updateLesson(
    req.courseId,
    req.params.moduleId,
    req.params.lessonId,
    req.body,
  );

  res.json({ success: true, data });
});

// Delete lesson
router.delete(`${base}/:lessonId`, async (req, res) => {
  await service.deleteLesson(
    req.courseId,
    req.params.moduleId,
    req.params.lessonId,
  );

  res.status(204).end();
});

// Lesson error handler
router.use((error, req, res, next) => {
  if (!error.status) {
    return next(error);
  }

  res.status(error.status).json({
    success: false,
    message: error.message,
  });
});

module.exports = router;
