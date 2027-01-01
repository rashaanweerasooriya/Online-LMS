const express = require("express");
const prisma = require("../config/database");
const { listForStudent } = require("../services/liveClassService");
const { authenticate, authorize } = require("../middleware/authMiddleware");
const AppError = require("../utils/appError");
const { sendSuccess } = require("../utils/apiResponse");
const { published, publishedModules } = require("../services/learningAccess");

const router = express.Router();
const base = "/student/learning";
const course = `${base}/courses/:courseId`;
const access = [authenticate, authorize("STUDENT")];

function enrolledCourse(studentId) {
  return {
    status: "PUBLISHED",
    enrollments: {
      some: { studentId, status: { in: ["ACTIVE", "COMPLETED"] } },
    },
  };
}

function courseWhere(req) {
  const id = Number(req.params.courseId);
  if (!/^[1-9]\d*$/.test(req.params.courseId) || id > 2147483647) {
    throw new AppError("Invalid course ID.", 400);
  }
  return { id, ...enrolledCourse(req.user.id) };
}

function lessonWhere(req, now) {
  return {
    id: req.params.lessonId,
    module: { course: courseWhere(req) },
    ...published(now),
  };
}

function safeLink(value) {
  try {
    const url = new URL(value);
    if (url.protocol === "https:" && !url.username && !url.password)
      return url.href;
  } catch {
    // Missing or malformed link.
  }
  return "";
}

const sessionFields = {
  id: true,
  topic: true,
  description: true,
  startsAt: true,
  duration: true,
  meetingUrl: true,
  module: {
    select: { title: true, course: { select: { id: true, title: true } } },
  },
};

function sessionData(row, includeMeeting = false) {
  const { module, meetingUrl, ...values } = row;
  const sriLanka = new Date(row.startsAt.getTime() + 330 * 60000).toISOString();
  return {
    ...values,
    listKey: row.id,
    courseId: String(module.course.id),
    courseTitle: module.course.title,
    moduleTitle: module.title,
    date: sriLanka.slice(0, 10),
    time: sriLanka.slice(11, 16),
    ...(includeMeeting ? { meetingUrl: safeLink(meetingUrl) } : {}),
  };
}

router.get(`${base}/live-classes`, ...access, async (req, res) => {
  return sendSuccess(res, await listForStudent(req.user, req.query));
});

router.get(`${course}/live-classes/:classId`, ...access, async (req, res) => {
  const row = await prisma.liveClass.findFirst({
    where: { id: req.params.classId, module: { course: courseWhere(req) } },
    select: sessionFields,
  });
  if (!row)
    throw new AppError("Live class is unavailable for this course.", 404);
  const now = Date.now();
  const start = row.startsAt.getTime();
  const ended = start + row.duration * 60000 <= now;
  const status =
    now < start ? "scheduled" : ended ? "completed" : "in-progress";
  return sendSuccess(res, { ...sessionData(row, !ended), status });
});

router.get(course, ...access, async (req, res) => {
  const row = await prisma.course.findFirst({
    where: courseWhere(req),
    select: {
      id: true,
      title: true,
      modules: publishedModules(),
    },
  });
  if (!row) throw new AppError("An active enrollment is required.", 403);
  return sendSuccess(res, row);
});

router.get(`${course}/lessons/:lessonId`, ...access, async (req, res) => {
  const row = await prisma.lesson.findFirst({
    where: lessonWhere(req),
    select: {
      id: true,
      title: true,
      type: true,
      duration: true,
      description: true,
      videoUrl: true,
      content: true,
      materials: {
        select: { id: true, title: true, fileName: true, mimeType: true },
      },
    },
  });
  if (!row) throw new AppError("Published lesson not found.", 404);
  return sendSuccess(res, row);
});

router.get(
  `${course}/lessons/:lessonId/materials/:materialId`,
  ...access,
  async (req, res) => {
    const file = await prisma.learningMaterial.findFirst({
      where: { id: req.params.materialId, lesson: lessonWhere(req) },
      select: { fileName: true, mimeType: true, fileData: true },
    });
    if (!file) throw new AppError("Material not found.", 404);
    res.attachment(file.fileName).type(file.mimeType);
    return res
      .set("Cache-Control", "private, no-store")
      .send(Buffer.from(file.fileData));
  },
);

async function requireEnrollment(db, req) {
  const { id: courseId, status } = courseWhere(req);

  const enrollment = await db.enrollment.findFirst({
    where: {
      courseId,
      studentId: req.user.id,
      status: { in: ["ACTIVE", "COMPLETED"] },
      course: { status },
    },
    select: { id: true, courseId: true, status: true },
  });

  if (!enrollment) throw new AppError("An active enrollment is required.", 403);
  return enrollment;
}

async function progressFor(db, enrollment, now = new Date()) {
  const lesson = {
    module: { courseId: enrollment.courseId },
    ...published(now),
  };

  const [total, completed] = await Promise.all([
    db.lesson.count({ where: lesson }),
    db.lessonProgress.findMany({
      where: { enrollmentId: enrollment.id, lesson },
      select: { lessonId: true },
    }),
  ]);

  const completedLessonIds = completed.map(({ lessonId }) => lessonId);

  return {
    totalLessons: total,
    completedLessons: completedLessonIds.length,
    completedLessonIds,
    percent: total ? Math.floor((completedLessonIds.length * 100) / total) : 0,
    isComplete: enrollment.status === "COMPLETED",
  };
}

router.get(`${course}/progress`, ...access, async (req, res) => {
  const enrollment = await requireEnrollment(prisma, req);
  return sendSuccess(res, await progressFor(prisma, enrollment));
});

router.get(`${course}/completion`, ...access, async (req, res) => {
  const enrollment = await requireEnrollment(prisma, req);
  return sendSuccess(res, { isComplete: enrollment.status === "COMPLETED" });
});

router.get(`${course}/history`, ...access, async (req, res) => {
  const enrollment = await requireEnrollment(prisma, req);
  const history = await prisma.lessonProgress.findMany({
    where: {
      enrollmentId: enrollment.id,
      lesson: { module: { courseId: enrollment.courseId } },
    },
    select: {
      completedAt: true,
      lesson: { select: { id: true, title: true } },
    },
    orderBy: [{ completedAt: "desc" }, { lessonId: "asc" }],
  });

  return sendSuccess(res, history);
});

router.put(
  `${course}/lessons/:lessonId/completion`,
  ...access,
  async (req, res) => {
    const { id: courseId } = courseWhere(req);
    const studentId = req.user.id;

    const result = await prisma.$transaction(async (tx) => {
      await tx.$queryRaw`
      SELECT id FROM \u0060Enrollment\u0060
      WHERE studentId = ${studentId} AND courseId = ${courseId}
      FOR UPDATE
    `;

      const enrollment = await requireEnrollment(tx, req);
      const now = new Date();
      const lesson = await tx.lesson.findFirst({
        where: lessonWhere(req, now),
        select: { id: true },
      });
      if (!lesson) throw new AppError("Published lesson not found.", 404);

      const key = { enrollmentId: enrollment.id, lessonId: lesson.id };
      await tx.lessonProgress.upsert({
        where: { enrollmentId_lessonId: key },
        create: key,
        update: {},
      });

      const progress = await progressFor(tx, enrollment, now);
      const isComplete =
        progress.isComplete ||
        (progress.totalLessons > 0 &&
          progress.completedLessons === progress.totalLessons);

      await tx.enrollment.update({
        where: { id: enrollment.id },
        data: {
          progress: progress.percent,
          status: isComplete ? "COMPLETED" : "ACTIVE",
        },
      });

      return { ...progress, isComplete };
    });

    return sendSuccess(res, result, "Lesson completion saved.");
  },
);

module.exports = router;
