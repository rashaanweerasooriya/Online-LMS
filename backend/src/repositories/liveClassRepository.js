const prisma = require("../config/database");

const include = {
  module: {
    select: {
      title: true,
      courseId: true,
      course: { select: { title: true } },
    },
  },
};

function list(where) {
  return prisma.liveClass.findMany({
    where,
    include,
    orderBy: [{ startsAt: "asc" }, { id: "asc" }],
  });
}

function detail(id, course, db = prisma) {
  return db.liveClass.findFirst({
    where: { id, module: { course } },
    include,
  });
}

function findModule(db, courseId, moduleId, course) {
  return db.courseModule.findFirst({
    where: { id: moduleId, courseId, course },
    select: { id: true },
  });
}

function create(db, data) {
  return db.liveClass.create({ data, include });
}

function update(db, id, data, course) {
  return db.liveClass.update({
    where: { id, module: { course } },
    data,
    include,
  });
}

function remove(id, course) {
  return prisma.liveClass.deleteMany({
    where: { id, module: { course } },
  });
}

function transaction(work) {
  return prisma.$transaction(work);
}

module.exports = {
  list,
  detail,
  findModule,
  create,
  update,
  remove,
  transaction,
};
