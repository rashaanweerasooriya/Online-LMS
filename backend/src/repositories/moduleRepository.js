const prisma = require("../config/database");

async function listCourses() {
  return prisma.course.findMany({
    select: { id: true, title: true },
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
      SELECT id FROM courses WHERE id = ${courseId} FOR UPDATE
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
