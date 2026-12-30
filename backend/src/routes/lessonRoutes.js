const express = require("express");
const service = require("../services/lessonService");

const router = express.Router();

const base = "/courses/:courseId/modules/:moduleId/lessons";

const loopback = new Set(["127.0.0.1", "::1", "::ffff:127.0.0.1"]);

function localOnly(req, res, next) {
  if (
    process.env.NODE_ENV !== "development" ||
    process.env.LEARNING_LOCAL_MODE !== "true" ||
    !loopback.has(req.socket.remoteAddress)
  ) {
    return res.status(503).json({
      success: false,
      message: "Lesson API requires local development mode.",
    });
  }

  next();
}

router.use(base, localOnly);

// View all lessons
router.get(base, async (req, res) => {
  const data = await service.listLessons(
    req.params.courseId,
    req.params.moduleId,
  );

  res.json({ success: true, data });
});

// Create lesson
router.post(base, async (req, res) => {
  const data = await service.createLesson(
    req.params.courseId,
    req.params.moduleId,
    req.body,
  );

  res.status(201).json({ success: true, data });
});

// Reorder lessons
router.patch(`${base}/reorder`, async (req, res) => {
  const data = await service.reorderLessons(
    req.params.courseId,
    req.params.moduleId,
    req.body?.ids,
  );

  res.json({ success: true, data });
});

// View lesson details
router.get(`${base}/:lessonId`, async (req, res) => {
  const data = await service.getLesson(
    req.params.courseId,
    req.params.moduleId,
    req.params.lessonId,
  );

  res.json({ success: true, data });
});

// Update lesson
router.patch(`${base}/:lessonId`, async (req, res) => {
  const data = await service.updateLesson(
    req.params.courseId,
    req.params.moduleId,
    req.params.lessonId,
    req.body,
  );

  res.json({ success: true, data });
});

// Delete lesson
router.delete(`${base}/:lessonId`, async (req, res) => {
  await service.deleteLesson(
    req.params.courseId,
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
