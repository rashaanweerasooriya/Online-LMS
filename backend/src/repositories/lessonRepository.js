const prisma = require("../config/database");
const { withCourseLock } = require("./moduleRepository");

function fail(message, status = 400) {
  throw Object.assign(new Error(message), { status });
}

async function assertModule(db, courseId, moduleId) {
  const module = await db.courseModule.findFirst({
    where: { id: moduleId, courseId },
  });

  if (!module) {
    fail("Module not found.", 404);
  }
}

async function transaction(courseId, operation) {
  const result = await withCourseLock(courseId, operation);

  if (result === null) {
    fail("Course not found.", 404);
  }

  return result;
}

async function findAll(courseId, moduleId) {
  await assertModule(prisma, courseId, moduleId);

  return prisma.lesson.findMany({
    where: { moduleId },
    orderBy: { position: "asc" },
  });
}

async function findById(courseId, moduleId, lessonId) {
  await assertModule(prisma, courseId, moduleId);

  return prisma.lesson.findFirst({
    where: { id: lessonId, moduleId },
  });
}

async function create(courseId, moduleId, values) {
  return transaction(courseId, async (tx) => {
    await assertModule(tx, courseId, moduleId);

    const last = await tx.lesson.aggregate({
      where: { moduleId },
      _max: { position: true },
    });

    return tx.lesson.create({
      data: {
        ...values,
        moduleId,
        position: (last._max.position ?? 0) + 1,
      },
    });
  });
}

async function update(
  courseId,
  moduleId,
  lessonId,
  destinationId,
  buildValues,
) {
  return transaction(courseId, async (tx) => {
    await assertModule(tx, courseId, moduleId);
    await assertModule(tx, courseId, destinationId);

    const lesson = await tx.lesson.findFirst({
      where: { id: lessonId, moduleId },
    });

    if (!lesson) {
      fail("Lesson not found.", 404);
    }

    const values = buildValues(lesson);

    if (moduleId !== destinationId) {
      const last = await tx.lesson.aggregate({
        where: { moduleId: destinationId },
        _max: { position: true },
      });

      values.moduleId = destinationId;
      values.position = (last._max.position ?? 0) + 1;
    }

    return tx.lesson.update({
      where: { id: lessonId },
      data: values,
    });
  });
}

async function remove(courseId, moduleId, lessonId) {
  return transaction(courseId, async (tx) => {
    await assertModule(tx, courseId, moduleId);

    return tx.lesson.deleteMany({
      where: { id: lessonId, moduleId },
    });
  });
}

async function reorder(courseId, moduleId, ids) {
  return transaction(courseId, async (tx) => {
    await assertModule(tx, courseId, moduleId);

    const lessons = await tx.lesson.findMany({
      where: { moduleId },
    });

    const existingIds = new Set(lessons.map((lesson) => lesson.id));

    if (
      ids.length !== lessons.length ||
      new Set(ids).size !== ids.length ||
      ids.some((id) => !existingIds.has(id))
    ) {
      fail("Invalid lesson sequence.");
    }

    await tx.lesson.updateMany({
      where: { moduleId },
      data: {
        position: { multiply: -1 },
      },
    });

    for (let i = 0; i < ids.length; i++) {
      await tx.lesson.update({
        where: { id: ids[i] },
        data: { position: i + 1 },
      });
    }

    return tx.lesson.findMany({
      where: { moduleId },
      orderBy: { position: "asc" },
    });
  });
}

module.exports = {
  findAll,
  findById,
  create,
  update,
  remove,
  reorder,
};
