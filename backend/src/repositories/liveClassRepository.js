const prisma = require("../config/database");

const include = {
  module: {
    select: {
      id: true,
      title: true,
      courseId: true,
      course: {
        select: {
          title: true,
        },
      },
    },
  },
};

function list() {
  return prisma.liveClass.findMany({
    include,
    orderBy: {
      startsAt: "asc",
    },
  });
}

function detail(id, db = prisma) {
  return db.liveClass.findUnique({
    where: { id },
    include,
  });
}

function findModule(db, courseId, moduleId) {
  return db.courseModule.findFirst({
    where: {
      id: moduleId,
      courseId,
    },
    select: {
      id: true,
    },
  });
}

function create(db, data) {
  return db.liveClass.create({
    data,
    include,
  });
}

function update(db, id, data) {
  return db.liveClass.update({
    where: { id },
    data,
    include,
  });
}

function remove(id) {
  return prisma.liveClass.deleteMany({
    where: { id },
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
