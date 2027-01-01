const express = require("express");
const { randomUUID } = require("node:crypto");
const prisma = require("../config/database");
const { authenticate, authorize } = require("../middleware/authMiddleware");
const { ROLES } = require("../constants/roles");
const AppError = require("../utils/appError");
const { sendSuccess } = require("../utils/apiResponse");
const { published, publishedModules } = require("../services/learningAccess");

const router = express.Router();
const student = [authenticate, authorize(ROLES.STUDENT)];
const admin = [authenticate, authorize(ROLES.ADMIN)];
const activeStatuses = ["ACTIVE", "COMPLETED"];

const courseFields = {
  id: true,
  title: true,
  description: true,
  level: true,
  duration: true,
  price: true,
  isFree: true,
  category: { select: { name: true } },
  instructor: { select: { name: true } },
};

const includeCourse = { course: { select: courseFields } };

const adminInclude = {
  ...includeCourse,
  student: { select: { id: true, name: true } },
};

const sorts = {
  newest: { createdAt: "desc" },
  title: { title: "asc" },
  "price-asc": { price: "asc" },
  "price-desc": { price: "desc" },
};

const enrollmentStatuses = new Set([
  "PENDING",
  "ACTIVE",
  "REJECTED",
  "BLOCKED",
  "REVOKED",
  "COMPLETED",
]);

const allowedChanges = {
  ACTIVE: ["PENDING", "BLOCKED"],
  REJECTED: ["PENDING"],
  BLOCKED: ["ACTIVE", "COMPLETED"],
  REVOKED: ["PENDING", "ACTIVE", "BLOCKED", "COMPLETED"],
  COMPLETED: ["ACTIVE"],
};

const enrollmentMessages = {
  ACTIVE: "Your enrollment is active.",
  REJECTED: "Your enrollment request was rejected.",
  BLOCKED: "Your course access was blocked.",
  REVOKED: "Your course access was revoked.",
  COMPLETED: "Your enrollment was marked complete.",
};

function integerId(value) {
  if (
    (typeof value !== "string" && typeof value !== "number") ||
    !/^[1-9]\d*$/.test(String(value)) ||
    Number(value) > 2147483647
  ) {
    throw new AppError("Use a valid numeric ID.", 400);
  }

  return Number(value);
}

function filterText(value) {
  if (value === undefined) return undefined;

  if (typeof value !== "string" || value.length > 160) {
    throw new AppError("Invalid catalogue filter.", 400);
  }

  return value.trim() || undefined;
}

function priceLimit(value) {
  if (value === undefined) return undefined;

  if (typeof value !== "string" || !/^\d{1,8}(?:\.\d{1,2})?$/.test(value)) {
    throw new AppError("Use a valid price.", 400);
  }

  return Number(value);
}

function notifyEnrollment(tx, enrollmentId, status, message) {
  return tx.enrollmentNotification.create({
    data: {
      enrollmentId,
      status,
      message: message ?? enrollmentMessages[status],
    },
  });
}

async function updateEnrollmentStatus(id, status, pendingOnly = false) {
  const enrollment = await prisma.enrollment.findUnique({
    where: { id },
    select: { courseId: true },
  });

  if (!enrollment) throw new AppError("Enrollment not found.", 404);

  return prisma.$transaction(async (tx) => {
    const [course] = await tx.$queryRaw`
      SELECT id, status, price, isFree, maxEnrollments
      FROM \u0060Course\u0060
      WHERE id = ${enrollment.courseId}
      FOR UPDATE
    `;

    const row = await tx.enrollment.findUnique({ where: { id } });

    if (!row || !course) {
      throw new AppError("Enrollment not found.", 404);
    }

    if (
      row.status === status ||
      (pendingOnly && status === "ACTIVE" && row.status === "COMPLETED")
    ) {
      return row;
    }

    const allowedFrom = pendingOnly ? ["PENDING"] : allowedChanges[status];

    if (!allowedFrom.includes(row.status)) {
      throw new AppError(
        `Cannot change enrollment from ${row.status} to ${status}.`,
        409,
      );
    }

    if (status === "ACTIVE") {
      if (course.status !== "PUBLISHED") {
        throw new AppError(
          "Only a published course can grant enrollment access.",
          409,
        );
      }

      const seats = await tx.enrollment.count({
        where: {
          courseId: course.id,
          status: { in: activeStatuses },
        },
      });

      if (seats >= course.maxEnrollments) {
        throw new AppError("This course is full.", 409);
      }

      if (!course.isFree && Number(course.price) > 0) {
        const payment = await tx.payment.findFirst({
          where: {
            enrollmentId: id,
            studentId: row.studentId,
            courseId: course.id,
            status: "VERIFIED",
          },
          select: { id: true },
        });

        if (!payment) {
          throw new AppError(
            "A verified payment is required for this course.",
            409,
          );
        }
      }
    }

    if (status === "COMPLETED" && row.progress < 100) {
      throw new AppError(
        "Course progress must reach 100% before completion.",
        409,
      );
    }

    const change = await tx.enrollment.updateMany({
      where: { id, status: row.status },
      data: { status },
    });

    if (!change.count) {
      throw new AppError("Enrollment changed. Refresh and try again.", 409);
    }

    const message =
      status === "REVOKED" && row.status === "PENDING"
        ? "Your enrollment request was cancelled."
        : undefined;

    await notifyEnrollment(tx, id, status, message);

    return tx.enrollment.findUnique({ where: { id } });
  });
}

router.get("/catalogue", async (req, res) => {
  const { instructorId, price, sort = "title" } = req.query;

  if (
    typeof sort !== "string" ||
    !Object.hasOwn(sorts, sort) ||
    (price !== undefined && !["free", "paid"].includes(price))
  ) {
    throw new AppError("Invalid sort or price type.", 400);
  }

  const q = filterText(req.query.q)?.replace(/[\\%_]/g, "\\$&");
  const category = filterText(req.query.category);
  const level = filterText(req.query.level);
  const min = priceLimit(req.query.minPrice);
  const max = priceLimit(req.query.maxPrice);

  if (min !== undefined && max !== undefined && min > max) {
    throw new AppError("Minimum price cannot exceed maximum price.", 400);
  }

  const courses = await prisma.course.findMany({
    where: {
      status: "PUBLISHED",
      category: category ? { slug: category } : undefined,
      instructorId:
        instructorId === undefined ? undefined : integerId(instructorId),
      level,
      AND: [
        ...(q
          ? [
              {
                OR: [
                  { title: { contains: q } },
                  { description: { contains: q } },
                ],
              },
            ]
          : []),
        ...(price === "free" ? [{ OR: [{ isFree: true }, { price: 0 }] }] : []),
        ...(price === "paid" ? [{ isFree: false, price: { gt: 0 } }] : []),
        ...(min !== undefined || max !== undefined
          ? [{ price: { gte: min, lte: max } }]
          : []),
      ],
    },
    select: courseFields,
    orderBy: [sorts[sort], { id: "asc" }],
  });

  return sendSuccess(res, courses);
});

router.get("/catalogue/:courseId", async (req, res) => {
  const course = await prisma.course.findFirst({
    where: {
      id: integerId(req.params.courseId),
      status: "PUBLISHED",
    },
    select: { ...courseFields, modules: publishedModules() },
  });

  if (!course) throw new AppError("Published course not found.", 404);
  return sendSuccess(res, course);
});

router.get("/student/enrollments", ...student, async (req, res) => {
  const rows = await prisma.enrollment.findMany({
    where: { studentId: req.user.id },
    include: includeCourse,
    orderBy: { enrolledAt: "desc" },
  });

  return sendSuccess(res, rows);
});

router.post("/student/enrollments", ...student, async (req, res) => {
  const studentId = req.user.id;
  const courseId = integerId(req.body?.courseId);

  const enrollment = await prisma.$transaction(async (tx) => {
    const [course] = await tx.$queryRaw`
      SELECT id, status
      FROM \u0060Course\u0060
      WHERE id = ${courseId}
      FOR UPDATE
    `;

    if (course?.status !== "PUBLISHED") {
      throw new AppError("Enrollment is unavailable for this course.", 404);
    }

    return tx.enrollment.upsert({
      where: { studentId_courseId: { studentId, courseId } },
      create: {
        enrollmentCode: `ENR-${randomUUID()}`,
        studentId,
        courseId,
        status: "PENDING",
      },
      update: {},
      include: includeCourse,
    });
  });

  return sendSuccess(res, enrollment, "Enrollment request saved.");
});

router.get(
  "/student/enrollments/:enrollmentId",
  ...student,
  async (req, res) => {
    const row = await prisma.enrollment.findFirst({
      where: {
        id: integerId(req.params.enrollmentId),
        studentId: req.user.id,
      },
      include: includeCourse,
    });

    if (!row) throw new AppError("Enrollment not found.", 404);
    return sendSuccess(res, row);
  },
);

router.delete(
  "/student/enrollments/:enrollmentId",
  ...student,
  async (req, res) => {
    const id = integerId(req.params.enrollmentId);

    await prisma.$transaction(async (tx) => {
      const change = await tx.enrollment.updateMany({
        where: { id, studentId: req.user.id, status: "PENDING" },
        data: { status: "REVOKED" },
      });

      if (!change.count) {
        throw new AppError("A pending enrollment request was not found.", 404);
      }

      await notifyEnrollment(
        tx,
        id,
        "REVOKED",
        "Your enrollment request was cancelled.",
      );
    });

    return res.status(204).end();
  },
);

router.get("/student/courses", ...student, async (req, res) => {
  const now = new Date();
  const rows = await prisma.enrollment.findMany({
    where: {
      studentId: req.user.id,
      status: { in: activeStatuses },
      course: { status: "PUBLISHED" },
    },
    include: {
      course: {
        select: {
          ...courseFields,
          modules: {
            select: {
              _count: { select: { lessons: { where: published(now) } } },
            },
          },
        },
      },
      _count: {
        select: { lessonProgress: { where: { lesson: published(now) } } },
      },
    },
    orderBy: { enrolledAt: "desc" },
  });

  return sendSuccess(
    res,
    rows.map(({ course, _count, ...row }) => {
      const { modules, ...details } = course;
      return {
        ...row,
        course: {
          ...details,
          moduleCount: modules.length,
          lessonCount: modules.reduce(
            (total, module) => total + module._count.lessons,
            0,
          ),
        },
        completedLessons: _count.lessonProgress,
      };
    }),
  );
});

router.get("/admin/enrollments", ...admin, async (req, res) => {
  const { status = "PENDING" } = req.query;

  if (status !== "all" && !enrollmentStatuses.has(status)) {
    throw new AppError("Use a valid status or all.", 400);
  }

  const rows = await prisma.enrollment.findMany({
    where: status === "all" ? {} : { status },
    include: adminInclude,
    orderBy: [{ enrolledAt: "asc" }, { id: "asc" }],
  });

  return sendSuccess(res, rows);
});

router.get("/admin/enrollments/:enrollmentId", ...admin, async (req, res) => {
  const row = await prisma.enrollment.findUnique({
    where: { id: integerId(req.params.enrollmentId) },
    include: adminInclude,
  });

  if (!row) throw new AppError("Enrollment not found.", 404);
  return sendSuccess(res, row);
});

router.patch(
  [
    "/admin/enrollments/:enrollmentId",
    "/admin/enrollments/:enrollmentId/status",
  ],
  ...admin,
  async (req, res) => {
    const body = req.body;

    if (
      !body ||
      Object.keys(body).length !== 1 ||
      typeof body.status !== "string" ||
      !Object.hasOwn(allowedChanges, body.status)
    ) {
      throw new AppError(
        "Provide status as ACTIVE, REJECTED, BLOCKED, REVOKED, or COMPLETED.",
        400,
      );
    }

    const id = integerId(req.params.enrollmentId);
    const row = await updateEnrollmentStatus(id, body.status);

    return sendSuccess(res, row, "Enrollment status updated.");
  },
);

router.post(
  "/admin/enrollments/:enrollmentId/approve",
  ...admin,
  async (req, res) => {
    const id = integerId(req.params.enrollmentId);
    const row = await updateEnrollmentStatus(id, "ACTIVE", true);

    return sendSuccess(res, row, "Enrollment approved.");
  },
);

router.post(
  "/admin/enrollments/:enrollmentId/reject",
  ...admin,
  async (req, res) => {
    const id = integerId(req.params.enrollmentId);
    const row = await updateEnrollmentStatus(id, "REJECTED", true);

    return sendSuccess(res, row, "Enrollment rejected.");
  },
);

router.post(
  "/admin/enrollments/:enrollmentId/cancel",
  ...admin,
  async (req, res) => {
    const id = integerId(req.params.enrollmentId);
    const row = await updateEnrollmentStatus(id, "REVOKED", true);

    return sendSuccess(res, row, "Enrollment request cancelled.");
  },
);

router.get(
  "/student/enrollment-notifications",
  ...student,
  async (req, res) => {
    const where = { enrollment: { studentId: req.user.id } };

    if (req.query.unread === "true") where.readAt = null;

    const rows = await prisma.enrollmentNotification.findMany({
      where,
      include: {
        enrollment: {
          select: {
            course: { select: { id: true, title: true } },
          },
        },
      },
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      take: 100,
    });

    return sendSuccess(res, rows);
  },
);

router.patch(
  "/student/enrollment-notifications/:notificationId/read",
  ...student,
  async (req, res) => {
    const id = integerId(req.params.notificationId);
    const where = { id, enrollment: { studentId: req.user.id } };

    const note = await prisma.enrollmentNotification.findFirst({
      where,
      select: { id: true },
    });

    if (!note) throw new AppError("Notification not found.", 404);

    await prisma.enrollmentNotification.updateMany({
      where: { ...where, readAt: null },
      data: { readAt: new Date() },
    });

    return res.status(204).end();
  },
);

module.exports = router;
