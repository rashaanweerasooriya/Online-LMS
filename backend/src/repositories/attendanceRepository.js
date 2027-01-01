const prisma = require("../config/database");

const studentFields = { id: true, name: true, email: true };

function listSessions(where) {
  return prisma.liveClass.findMany({
    where,
    orderBy: [{ startsAt: "desc" }, { id: "asc" }],
    select: {
      id: true,
      topic: true,
      startsAt: true,
      module: {
        select: {
          title: true,
          courseId: true,
          course: {
            select: {
              title: true,
              attendanceStudents: {
                select: studentFields,
                orderBy: [{ name: "asc" }, { id: "asc" }],
              },
            },
          },
        },
      },
      attendanceMarks: {
        select: {
          status: true,
          updatedAt: true,
          student: { select: studentFields },
        },
        orderBy: [{ student: { name: "asc" } }, { studentId: "asc" }],
      },
    },
  });
}

function findCourse(courseId, scope) {
  return prisma.course.findFirst({
    where: { id: courseId, ...scope },
    select: { id: true },
  });
}

function addStudent(data) {
  return prisma.attendanceStudent.create({ data });
}

function transaction(work) {
  return prisma.$transaction(work);
}

async function lockClass(tx, id, scope) {
  await tx.$queryRaw`
    SELECT id FROM live_classes WHERE id = ${id} FOR UPDATE
  `;

  return tx.liveClass.findFirst({
    where: { id, module: { course: scope } },
    select: {
      id: true,
      module: { select: { courseId: true } },
    },
  });
}

function listStudents(tx, courseId) {
  return tx.attendanceStudent.findMany({
    where: { courseId },
    select: { id: true },
    orderBy: { id: "asc" },
  });
}

function saveMark(tx, liveClassId, studentId, status) {
  return tx.attendanceMark.upsert({
    where: { liveClassId_studentId: { liveClassId, studentId } },
    create: { liveClassId, studentId, status },
    update: { status },
  });
}

function listStudentMarks(studentId, email, courseId, startsAt) {
  return prisma.attendanceMark.findMany({
    where: {
      student: { email, courseId },
      liveClass: {
        startsAt,
        module: {
          courseId,
          course: {
            enrollments: {
              some: {
                studentId,
                status: { in: ["ACTIVE", "COMPLETED"] },
              },
            },
          },
        },
      },
    },
    orderBy: [{ liveClass: { startsAt: "desc" } }, { liveClassId: "asc" }],
    select: {
      status: true,
      updatedAt: true,
      student: { select: { courseId: true } },
      liveClass: {
        select: {
          id: true,
          topic: true,
          startsAt: true,
          module: {
            select: {
              courseId: true,
              course: { select: { title: true } },
            },
          },
        },
      },
    },
  });
}

module.exports = {
  listSessions,
  findCourse,
  addStudent,
  transaction,
  lockClass,
  listStudents,
  saveMark,
  listStudentMarks,
};
