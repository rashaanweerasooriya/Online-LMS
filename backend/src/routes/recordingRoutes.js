const path = require("node:path");
const express = require("express");
const multer = require("multer");
const prisma = require("../config/database");
const AppError = require("../utils/appError");
const { authenticate } = require("../middleware/authMiddleware");
const { sendSuccess } = require("../utils/apiResponse");

const router = express.Router();
const base = "/live-classes/:classId/recordings";
const fields = {
  id: true,
  liveClassId: true,
  title: true,
  description: true,
  visible: true,
  externalUrl: true,
  fileName: true,
  mimeType: true,
  size: true,
  createdAt: true,
  updatedAt: true,
};
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    files: 1,
    fileSize: 10 * 1024 * 1024,
    fields: 5,
    fieldSize: 20000,
    parts: 7,
  },
});

async function classAccess(req, _res, next) {
  const { role, id } = req.user;
  const student = role === "STUDENT";
  if (
    !["ADMIN", "INSTRUCTOR", "STUDENT"].includes(role) ||
    (student && !["GET", "HEAD"].includes(req.method))
  ) {
    throw new AppError("Recording management requires staff access.", 403);
  }

  const course = student
    ? {
        status: "PUBLISHED",
        enrollments: {
          some: { studentId: id, status: { in: ["ACTIVE", "COMPLETED"] } },
        },
      }
    : role === "INSTRUCTOR"
      ? { instructorId: id }
      : {};

  const session = await prisma.liveClass.findFirst({
    where: { id: req.params.classId, module: { course } },
    select: { id: true, startsAt: true, duration: true },
  });
  if (!session) throw new AppError("Class not found.", 404);
  if (session.startsAt.getTime() + session.duration * 60000 > Date.now()) {
    throw new AppError("Recordings are available after the class ends.", 409);
  }

  req.recordingScope = {
    liveClassId: session.id,
    liveClass: { module: { course } },
    ...(student ? { visible: true } : {}),
  };
  next();
}

function text(value, max, label, required = false) {
  if (
    typeof value !== "string" ||
    value.trim().length > max ||
    (required && !value.trim())
  ) {
    throw new AppError(`Invalid ${label}.`, 400);
  }
  return value.trim();
}

function details(body, partial = false) {
  const data = {};
  if (!partial || body.title !== undefined)
    data.title = text(body.title, 160, "title", true);
  if (!partial || body.description !== undefined) {
    data.description = text(body.description ?? "", 10000, "description");
  }
  if (body.visible !== undefined) {
    if (![true, false, "true", "false"].includes(body.visible)) {
      throw new AppError("Visibility must be true or false.", 400);
    }
    data.visible = body.visible === true || body.visible === "true";
  }
  return data;
}

function externalLink(value) {
  let url;
  try {
    url = new URL(text(value, 4000, "recording link", true));
  } catch {
    throw new AppError("Enter a valid HTTPS recording URL.", 400);
  }
  if (
    url.protocol !== "https:" ||
    url.username ||
    url.password ||
    url.href.length > 4000
  ) {
    throw new AppError("Enter a valid HTTPS recording URL.", 400);
  }
  return url.href;
}

function source(body, file) {
  if (file && body.externalUrl !== undefined) {
    throw new AppError("Choose a video file or a recording link.", 400);
  }
  if (body.externalUrl !== undefined) {
    return {
      externalUrl: externalLink(body.externalUrl),
      fileName: null,
      mimeType: null,
      size: null,
      fileData: null,
    };
  }
  if (!file) return null;

  const fileName = path
    .basename(file.originalname.replace(/\\/g, "/"))
    .replace(/[\x00-\x1f\x7f]/g, "_");
  if (!fileName || fileName.length > 255)
    throw new AppError("Invalid file name.", 400);

  const extension = path.extname(fileName).toLowerCase();
  const bytes = file.buffer;
  let mimeType;
  if (
    extension === ".mp4" &&
    bytes.length >= 12 &&
    bytes.toString("ascii", 4, 8) === "ftyp"
  ) {
    mimeType = "video/mp4";
  }
  if (
    extension === ".webm" &&
    bytes.subarray(0, 4).toString("hex") === "1a45dfa3"
  ) {
    mimeType = "video/webm";
  }
  if (!mimeType)
    throw new AppError("Choose a valid MP4 or WebM recording.", 415);

  return {
    externalUrl: null,
    fileName,
    mimeType,
    size: file.size,
    fileData: bytes,
  };
}

const guard = [authenticate, classAccess];

function recordWhere(req) {
  return { ...req.recordingScope, id: req.params.recordingId };
}

async function find(req, select = fields) {
  const row = await prisma.classRecording.findFirst({
    where: recordWhere(req),
    select,
  });
  if (!row) throw new AppError("Recording not found.", 404);
  return row;
}

router.get(base, ...guard, async (req, res) => {
  const rows = await prisma.classRecording.findMany({
    where: req.recordingScope,
    select: fields,
    orderBy: [{ createdAt: "desc" }, { id: "asc" }],
  });
  res.set("Cache-Control", "private, no-store");
  return sendSuccess(res, rows);
});

async function create(req, res) {
  const body = req.body ?? {};
  const media = source(body, req.file);

  if (!media)
    throw new AppError("Provide a file or an external recording link.", 400);

  const data = await prisma.classRecording.create({
    data: { ...details(body), ...media, liveClassId: req.params.classId },
    select: fields,
  });
  return sendSuccess(res, data, "Recording saved.", 201);
}

router.post(base, ...guard, upload.single("file"), create);
router.post(`${base}/external`, ...guard, create);

router.get(`${base}/:recordingId`, ...guard, async (req, res) => {
  res.set("Cache-Control", "private, no-store");
  return sendSuccess(res, await find(req));
});

router.get(`${base}/:recordingId/download`, ...guard, async (req, res) => {
  const row = await find(req, {
    fileName: true,
    mimeType: true,
    fileData: true,
  });
  if (!row.fileData)
    throw new AppError("This recording has an external link.", 404);

  res.attachment(row.fileName).type(row.mimeType);
  return res
    .set("Cache-Control", "private, no-store")
    .send(Buffer.from(row.fileData));
});

router.patch(
  `${base}/:recordingId`,
  ...guard,
  upload.single("file"),
  async (req, res) => {
    const body = req.body ?? {};
    const row = await prisma.classRecording.update({
      where: recordWhere(req),
      data: { ...details(body, true), ...source(body, req.file) },
      select: fields,
    });

    return sendSuccess(res, row, "Recording updated.");
  },
);

router.delete(`${base}/:recordingId`, ...guard, async (req, res) => {
  const result = await prisma.classRecording.deleteMany({
    where: recordWhere(req),
  });
  if (!result.count) throw new AppError("Recording not found.", 404);
  return res.status(204).end();
});

router.use((err, _req, _res, next) => {
  if (!(err instanceof multer.MulterError)) return next(err);
  const oversized = err.code === "LIMIT_FILE_SIZE";
  return next(
    new AppError(
      oversized ? "Recording exceeds 10 MiB." : "Invalid recording upload.",
      oversized ? 413 : 400,
    ),
  );
});

module.exports = router;
