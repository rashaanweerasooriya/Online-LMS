const express = require("express");
const moduleService = require("../services/moduleService");

const router = express.Router();
const base = "/courses/:courseId/modules";
const loopback = new Set(["127.0.0.1", "::1", "::ffff:127.0.0.1"]);

function localOnly(req, res, next) {
  const enabled =
    process.env.NODE_ENV === "development" &&
    process.env.LEARNING_LOCAL_MODE === "true" &&
    loopback.has(req.socket.remoteAddress);

  if (!enabled) {
    return res.status(503).json({
      success: false,
      message: "The BE-12 API requires local development mode.",
    });
  }

  return next();
}

router.get("/courses", localOnly, async (req, res) => {
  const data = await moduleService.listCourses();
  return res.json({ success: true, data });
});

router.use(base, localOnly);

router.get(base, async (req, res) => {
  const data = await moduleService.list(req.params.courseId);
  return res.json({ success: true, data });
});

router.post(base, async (req, res) => {
  const data = await moduleService.create(req.params.courseId, req.body);
  return res.status(201).json({ success: true, data });
});

router.patch(`${base}/reorder`, async (req, res) => {
  const data = await moduleService.reorder(req.params.courseId, req.body);
  return res.json({ success: true, data });
});

router.get(`${base}/:moduleId`, async (req, res) => {
  const data = await moduleService.detail(
    req.params.courseId,
    req.params.moduleId,
  );
  return res.json({ success: true, data });
});

router.patch(`${base}/:moduleId`, async (req, res) => {
  const data = await moduleService.update(
    req.params.courseId,
    req.params.moduleId,
    req.body,
  );
  return res.json({ success: true, data });
});

router.delete(`${base}/:moduleId`, async (req, res) => {
  await moduleService.remove(req.params.courseId, req.params.moduleId);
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
