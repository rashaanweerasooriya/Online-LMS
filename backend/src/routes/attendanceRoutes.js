const express = require("express");
const { authenticate, authorize } = require("../middleware/authMiddleware");
const { sendSuccess } = require("../utils/apiResponse");
const service = require("../services/attendanceService");

const router = express.Router();
const staff = [authenticate, authorize("ADMIN", "INSTRUCTOR")];
const student = [authenticate, authorize("STUDENT")];

router.get("/attendance", ...staff, async (req, res) => {
  return sendSuccess(res, await service.dashboard(req.user, req.query));
});

router.get("/attendance/summary", ...staff, async (req, res) => {
  return sendSuccess(res, await service.summary(req.user, req.query));
});

router.get("/attendance/courses/:courseId", ...staff, async (req, res) => {
  const filters = { ...req.query, courseId: req.params.courseId };
  return sendSuccess(res, await service.dashboard(req.user, filters));
});

router.get("/attendance/classes/:classId", ...staff, async (req, res) => {
  return sendSuccess(
    res,
    await service.dashboard(req.user, {}, req.params.classId),
  );
});

router.post(
  "/attendance/courses/:courseId/students",
  ...staff,
  async (req, res) => {
    const data = await service.addStudent(
      req.params.courseId,
      req.body,
      req.user,
    );
    return sendSuccess(res, data, "Student added to roster.", 201);
  },
);

router.put("/attendance/classes/:classId", ...staff, async (req, res) => {
  const data = await service.save(req.params.classId, req.body, req.user);
  return sendSuccess(res, data, "Attendance saved.");
});

router.get("/student/learning/attendance", ...student, async (req, res) => {
  return sendSuccess(res, await service.studentHistory(req.user, req.query));
});

module.exports = router;
