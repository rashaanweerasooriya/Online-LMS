const express = require("express");
const { authenticate, authorize } = require("../middleware/authMiddleware");
const { sendSuccess } = require("../utils/apiResponse");
const service = require("../services/liveClassService");

const router = express.Router();
const staff = [authenticate, authorize("ADMIN", "INSTRUCTOR")];
const base = "/live-classes";

router.get(base, ...staff, async (req, res) => {
  return sendSuccess(res, await service.list(req.user, req.query));
});

router.get(`${base}/:id`, ...staff, async (req, res) => {
  return sendSuccess(res, await service.detail(req.params.id, req.user));
});

router.post(base, ...staff, async (req, res) => {
  const row = await service.create(req.body, req.user);

  return sendSuccess(res, row, "Live class scheduled.", 201);
});

router.patch(`${base}/:id`, ...staff, async (req, res) => {
  const row = await service.update(req.params.id, req.body, req.user);

  return sendSuccess(res, row, "Live class updated.");
});

router.delete(`${base}/:id`, ...staff, async (req, res) => {
  await service.remove(req.params.id, req.user);

  return res.status(204).end();
});

module.exports = router;
