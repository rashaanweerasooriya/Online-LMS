const express = require("express");
const service = require("../services/attendanceService");

const router = express.Router();

const base = "/attendance";

const loopback = new Set(["127.0.0.1", "::1", "::ffff:127.0.0.1"]);

router.use(base, (req, res, next) => {
  if (
    process.env.NODE_ENV !== "development" ||
    process.env.LEARNING_LOCAL_MODE !== "true" ||
    !loopback.has(req.socket.remoteAddress)
  ) {
    return res.status(503).json({
      success: false,
      message: "Attendance API requires local development mode.",
    });
  }

  next();
});

// View attendance dashboard
router.get(base, async (req, res) => {
  const data = await service.dashboard();

  return res.json({
    success: true,
    data,
  });
});

// Add student to course roster
router.post(`${base}/courses/:courseId/students`, async (req, res) => {
  const data = await service.addStudent(req.params.courseId, req.body);

  return res.status(201).json({
    success: true,
    data,
  });
});

// Save or update attendance
router.put(`${base}/classes/:classId`, async (req, res) => {
  const data = await service.save(req.params.classId, req.body);

  return res.json({
    success: true,
    data,
  });
});

// Error handling
router.use((error, req, res, next) => {
  if (!error.status) {
    return next(error);
  }

  return res.status(error.status).json({
    success: false,
    message: error.message,
  });
});

module.exports = router;
