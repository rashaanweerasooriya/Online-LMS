const express = require("express");
const { authenticate, authorize } = require("../middleware/authMiddleware");
const { staffCourse } = require("../services/learningAccess");
const staff = [authenticate, authorize("ADMIN", "INSTRUCTOR")];
const moduleService = require("../services/moduleService");

const router = express.Router();
const base = "/courses/:courseId/modules";
router.get("/courses", ...staff, async (req, res) => {
  const data = await moduleService.listCourses(req.user);
  return res.json({ success: true, data });
});

router.use(base, ...staff, staffCourse);

router.get(base, async (req, res) => {
  const data = await moduleService.list(req.courseId);
  return res.json({ success: true, data });
});

router.post(base, async (req, res) => {
  const data = await moduleService.create(req.courseId, req.body);
  return res.status(201).json({ success: true, data });
});

router.patch(`${base}/reorder`, async (req, res) => {
  const data = await moduleService.reorder(req.courseId, req.body);
  return res.json({ success: true, data });
});

router.get(`${base}/:moduleId`, async (req, res) => {
  const data = await moduleService.detail(req.courseId, req.params.moduleId);
  return res.json({ success: true, data });
});

router.patch(`${base}/:moduleId`, async (req, res) => {
  const data = await moduleService.update(
    req.courseId,
    req.params.moduleId,
    req.body,
  );
  return res.json({ success: true, data });
});

router.delete(`${base}/:moduleId`, async (req, res) => {
  await moduleService.remove(req.courseId, req.params.moduleId);
  return res.status(204).end();
});

router.use((error, req, res, next) => {
  if (!(error instanceof moduleService.ModuleError)) return next(error);
  return res.status(error.status).json({
    success: false,
    message: error.message,
  });
});

module.exports = router;
