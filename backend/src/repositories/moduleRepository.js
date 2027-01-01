const prisma = require("../config/database");
const { published } = require("../services/learningAccess");

async function listCourses(where) {
  return prisma.course.findMany({
    where,
    select: {
      id: true,
      title: true,
      description: true,
      status: true,
      category: { select: { name: true } },
      modules: {
        orderBy: { position: "asc" },
        select: {
          id: true,
          title: true,
          _count: { select: { lessons: { where: published() } } },
        },
      },
      _count: {
        select: {
          enrollments: { where: { status: { in: ["ACTIVE", "COMPLETED"] } } },
        },
      },
    },
    orderBy: [{ title: "asc" }, { id: "asc" }],
  });
}

async function findByCourse(courseId, client = prisma) {
  const course = await client.course.findUnique({
    where: { id: courseId },
    select: { modules: { orderBy: { position: "asc" } } },
  });

  return course?.modules ?? null;
}

function withCourseLock(courseId, operation) {
  return prisma.$transaction(async (tx) => {
    const rows = await tx.$queryRaw`
      SELECT id FROM \u0060Course\u0060 WHERE id = ${courseId} FOR UPDATE
    `;

    if (!rows.length) return null;
    return operation(tx, rows[0].id);
  });
}

async function writeOrder(tx, courseId, ids) {
  await tx.courseModule.updateMany({
    where: { courseId },
    data: { position: { multiply: -1 } },
  });

  for (const [index, id] of ids.entries()) {
    await tx.courseModule.update({
      where: { id },
      data: { position: index + 1 },
    });
  }
}

module.exports = { listCourses, findByCourse, withCourseLock, writeOrder };
