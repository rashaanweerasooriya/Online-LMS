const prisma = require("../config/database");
const AppError = require("../utils/appError");

function positiveId(value) {
  if (
    !["number", "string"].includes(typeof value) ||
    !/^[1-9]\d*$/.test(String(value))
  ) {
    throw new AppError("Use a positive integer ID.", 400);
  }
  const id = Number(value);
  if (!Number.isSafeInteger(id) || id > 2147483647) {
    throw new AppError("ID is out of range.", 400);
  }
  return id;
}

function staffScope(user) {
  if (user.role === "ADMIN") return {};
  if (user.role === "INSTRUCTOR") return { instructorId: user.id };
  throw new AppError("Course management is restricted.", 403);
}

async function assertStaffCourse(user, id) {
  const course = await prisma.course.findFirst({
    where: { id, ...staffScope(user) },
    select: { id: true },
  });
  if (!course) throw new AppError("Course not found or not assigned.", 404);
  return course;
}

async function staffCourse(req, _res, next) {
  const courseId = positiveId(req.params.courseId);
  await assertStaffCourse(req.user, courseId);
  req.courseId = courseId;
  next();
}

function published(now = new Date()) {
  return {
    OR: [
      { availability: "published" },
      { availability: "scheduled", publishAt: { lte: now } },
    ],
  };
}

function publishedModules(now = new Date()) {
  return {
    orderBy: { position: "asc" },
    select: {
      id: true,
      title: true,
      lessons: {
        where: published(now),
        orderBy: { position: "asc" },
        select: { id: true, title: true, type: true, duration: true },
      },
    },
  };
}

module.exports = { staffScope, staffCourse, published, publishedModules };
