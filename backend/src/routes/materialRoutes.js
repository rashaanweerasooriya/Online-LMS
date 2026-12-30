const express = require("express");
const multer = require("multer");
const service = require("../services/materialService");

const router = express.Router();

const base = "/courses/:courseId/materials";

const loopback = new Set(["127.0.0.1", "::1", "::ffff:127.0.0.1"]);

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: service.MAX_FILE_SIZE,
    files: 1,
    fields: 8,
    fieldSize: 40000,
    parts: 10,
  },
});

function localOnly(req, res, next) {
  if (
    process.env.NODE_ENV !== "development" ||
    process.env.LEARNING_LOCAL_MODE !== "true" ||
    !loopback.has(req.socket.remoteAddress)
  ) {
    return res.status(503).json({
      success: false,
      message: "Material API requires local development mode.",
    });
  }

  next();
}

router.use(base, localOnly);

// View all materials
router.get(base, async (req, res) => {
  const data = await service.list(req.params.courseId);

  res.json({
    success: true,
    data,
  });
});

// Upload material
router.post(base, upload.single("file"), async (req, res) => {
  const data = await service.create(req.params.courseId, req.body, req.file);

  res.status(201).json({
    success: true,
    data,
  });
});

// Download material
router.get(`${base}/:materialId/download`, async (req, res) => {
  const row = await service.download(
    req.params.courseId,
    req.params.materialId,
  );

  res.attachment(row.fileName);
  res.type(row.mimeType);

  res.set("Cache-Control", "private, no-store");
  res.set("X-Content-Type-Options", "nosniff");

  res.send(Buffer.from(row.fileData));
});

// View material details
router.get(`${base}/:materialId`, async (req, res) => {
  const data = await service.detail(req.params.courseId, req.params.materialId);

  res.json({
    success: true,
    data,
  });
});

// Update material details or replace file
router.patch(`${base}/:materialId`, upload.single("file"), async (req, res) => {
  const data = await service.update(
    req.params.courseId,
    req.params.materialId,
    req.body,
    req.file,
  );

  res.json({
    success: true,
    data,
  });
});

// Delete material
router.delete(`${base}/:materialId`, async (req, res) => {
  await service.remove(req.params.courseId, req.params.materialId);

  res.status(204).end();
});

// Error handler
router.use((error, req, res, next) => {
  if (error instanceof multer.MulterError) {
    const tooLarge = error.code === "LIMIT_FILE_SIZE";

    return res.status(tooLarge ? 413 : 400).json({
      success: false,
      message: tooLarge
        ? "File must be 10 MB or smaller."
        : "Invalid file upload.",
    });
  }

  if (!error.status) {
    return next(error);
  }

  res.status(error.status).json({
    success: false,
    message: error.message,
  });
});

module.exports = router;
