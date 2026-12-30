const repository = require("../repositories/attendanceRepository");

const statuses = new Set(["Present", "Late", "Absent", "Leave"]);

function fail(message, status = 400) {
  throw Object.assign(new Error(message), { status });
}

async function dashboard() {
  const rows = await repository.listSessions();

  const sessions = [];
  const records = [];

  for (const row of rows) {
    const session = {
      id: row.id,
      topic: row.topic,

      courseId: row.module.courseId,
      courseTitle: row.module.course.title,
      moduleTitle: row.module.title,

      date: new Date(row.startsAt.getTime() + 330 * 60000)
        .toISOString()
        .slice(0, 10),

      students: row.module.course.attendanceStudents,
    };

    sessions.push(session);

    if (row.attendanceMarks.length) {
      records.push({
        ...session,

        students: row.attendanceMarks.map((mark) => ({
          ...mark.student,
          status: mark.status,
        })),

        savedAt: new Date(
          Math.max(
            ...row.attendanceMarks.map((mark) => mark.updatedAt.getTime()),
          ),
        ).toISOString(),
      });
    }
  }

  return {
    sessions,
    records,
  };
}

async function addStudent(courseId, body) {
  const name = typeof body?.name === "string" ? body.name.trim() : "";

  const email =
    typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";

  if (!name || name.length > 120) {
    fail("Enter a valid student name.");
  }

  if (email.length > 191 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    fail("Enter a valid email address.");
  }

  const course = await repository.findCourse(courseId);

  if (!course) {
    fail("Course not found.", 404);
  }

  try {
    await repository.addStudent({
      courseId,
      name,
      email,
    });
  } catch (error) {
    if (error.code === "P2002") {
      fail("This student is already in the course roster.", 409);
    }

    throw error;
  }

  return dashboard();
}

async function save(classId, body) {
  const marks = body?.marks;

  if (!marks || typeof marks !== "object" || Array.isArray(marks)) {
    fail("Invalid attendance marks.");
  }

  await repository.transaction(async (tx) => {
    const session = await repository.findClass(tx, classId);

    if (!session) {
      fail("Live class not found.", 404);
    }

    const students = await repository.listStudents(tx, session.module.courseId);

    if (!students.length) {
      fail("Add students to the course roster first.");
    }

    const expected = new Set(students.map(({ id }) => id));

    if (
      Object.keys(marks).some((id) => !expected.has(id)) ||
      students.some(
        ({ id }) => !Object.hasOwn(marks, id) || !statuses.has(marks[id]),
      )
    ) {
      fail(
        "Select a valid attendance status for every student in this course.",
      );
    }

    for (const { id } of students) {
      await repository.saveMark(tx, classId, id, marks[id]);
    }
  });

  return dashboard();
}

module.exports = {
  dashboard,
  addStudent,
  save,
};
