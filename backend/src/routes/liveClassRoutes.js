const express = require("express");
const service = require("../services/liveClassService");

const router = express.Router();

const base = "/live-classes";

const loopback = new Set(["127.0.0.1", "::1", "::ffff:127.0.0.1"]);

function localOnly(req, res, next) {
  if (
    process.env.NODE_ENV !== "development" ||
    process.env.LEARNING_LOCAL_MODE !== "true" ||
    !loopback.has(req.socket.remoteAddress)
  ) {
    return res.status(503).json({
      success: false,
      message: "Live class API requires local development mode.",
    });
  }

  next();
}

router.use(base, localOnly);

// View all live classes
router.get(base, async (req, res) => {
  const data = await service.list();

  return res.json({
    success: true,
    data,
  });
});

// View live class details
router.get(`${base}/:id`, async (req, res) => {
  const data = await service.detail(req.params.id);

  return res.json({
    success: true,
    data,
  });
});

// Schedule new live class
router.post(base, async (req, res) => {
  const data = await service.create(req.body);

  return res.status(201).json({
    success: true,
    data,
  });
});

// Update live class
router.patch(`${base}/:id`, async (req, res) => {
  const data = await service.update(req.params.id, req.body);

  return res.json({
    success: true,
    data,
  });
});

// Delete live class
router.delete(`${base}/:id`, async (req, res) => {
  await service.remove(req.params.id);

  return res.status(204).end();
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
