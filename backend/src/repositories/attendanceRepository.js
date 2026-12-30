const prisma = require("../config/database");

function listSessions() {
  return prisma.liveClass.findMany({
    orderBy: {
      startsAt: "desc",
    },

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
                orderBy: {
                  name: "asc",
                },

                select: {
                  id: true,
                  name: true,
                  email: true,
                },
              },
            },
          },
        },
      },

      attendanceMarks: {
        select: {
          status: true,
          updatedAt: true,

          student: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
        },
      },
    },
  });
}

function findCourse(courseId) {
  return prisma.course.findUnique({
    where: {
      id: courseId,
    },

    select: {
      id: true,
    },
  });
}

function addStudent(data) {
  return prisma.attendanceStudent.create({
    data,
  });
}

function transaction(work) {
  return prisma.$transaction(work);
}

function findClass(tx, id) {
  return tx.liveClass.findUnique({
    where: { id },

    select: {
      id: true,

      module: {
        select: {
          courseId: true,
        },
      },
    },
  });
}

function listStudents(tx, courseId) {
  return tx.attendanceStudent.findMany({
    where: {
      courseId,
    },

    select: {
      id: true,
    },
  });
}

function saveMark(tx, liveClassId, studentId, status) {
  return tx.attendanceMark.upsert({
    where: {
      liveClassId_studentId: {
        liveClassId,
        studentId,
      },
    },

    create: {
      liveClassId,
      studentId,
      status,
    },

    update: {
      status,
    },
  });
}

module.exports = {
  listSessions,
  findCourse,
  addStudent,
  transaction,
  findClass,
  listStudents,
  saveMark,
};
