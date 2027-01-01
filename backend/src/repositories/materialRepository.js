const prisma = require("../config/database");
const { withCourseLock } = require("./moduleRepository");

const select = {
  id: true,
  lessonId: true,
  title: true,
  description: true,
  type: true,
  fileName: true,
  mimeType: true,
  size: true,
  createdAt: true,
  updatedAt: true,
};

const scope = (courseId) => ({
  lesson: {
    module: { courseId },
  },
});

const scoped = (courseId, id) => ({
  id,
  ...scope(courseId),
});

const decorate = (courseId, row) =>
  row && { ...row, courseId: String(courseId) };

function fail(message, status = 400) {
  throw Object.assign(new Error(message), { status });
}

async function transaction(courseId, operation) {
  const result = await withCourseLock(courseId, operation);

  if (result === null) {
    fail("Course not found.", 404);
  }

  return result;
}

async function assertLesson(tx, courseId, lessonId) {
  const lesson = await tx.lesson.findFirst({
    where: {
      id: lessonId,
      module: { courseId },
    },
    select: { id: true },
  });

  if (!lesson) {
    fail("Lesson not found in this course.", 404);
  }
}

// View all materials
async function list(courseId) {
  const course = await prisma.course.findUnique({
    where: { id: courseId },
    select: { id: true },
  });

  if (!course) {
    fail("Course not found.", 404);
  }

  const rows = await prisma.learningMaterial.findMany({
    where: scope(courseId),
    select,
    orderBy: { updatedAt: "desc" },
  });

  return rows.map((row) => decorate(courseId, row));
}

// View material details
async function detail(courseId, id) {
  const row = await prisma.learningMaterial.findFirst({
    where: scoped(courseId, id),
    select,
  });

  if (!row) {
    fail("Material not found.", 404);
  }

  return decorate(courseId, row);
}

// Download material
async function download(courseId, id) {
  const row = await prisma.learningMaterial.findFirst({
    where: scoped(courseId, id),
    select: {
      fileData: true,
      fileName: true,
      mimeType: true,
      size: true,
    },
  });

  if (!row) {
    fail("Material not found.", 404);
  }

  return row;
}

// Upload material
async function create(courseId, data) {
  return transaction(courseId, async (tx) => {
    await assertLesson(tx, courseId, data.lessonId);

    const row = await tx.learningMaterial.create({
      data,
      select,
    });

    return decorate(courseId, row);
  });
}

// Update material
async function update(courseId, id, buildData) {
  return transaction(courseId, async (tx) => {
    const previous = await tx.learningMaterial.findFirst({
      where: scoped(courseId, id),
      select,
    });

    if (!previous) {
      fail("Material not found.", 404);
    }

    const data = buildData(previous);

    await assertLesson(tx, courseId, data.lessonId ?? previous.lessonId);

    const row = await tx.learningMaterial.update({
      where: { id },
      data,
      select,
    });

    return decorate(courseId, row);
  });
}

// Delete material
async function remove(courseId, id) {
  return transaction(courseId, async (tx) => {
    const result = await tx.learningMaterial.deleteMany({
      where: scoped(courseId, id),
    });

    if (!result.count) {
      fail("Material not found.", 404);
    }

    return true;
  });
}

module.exports = {
  list,
  detail,
  download,
  create,
  update,
  remove,
};
