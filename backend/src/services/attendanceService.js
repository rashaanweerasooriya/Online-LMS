const AppError = require("../utils/appError");
const repository = require("../repositories/attendanceRepository");

const statuses = new Set(["Present", "Late", "Absent", "Leave"]);
const colomboOffset = 330 * 60000;

function staffScope(user) {
  return user.role === "INSTRUCTOR" ? { instructorId: user.id } : {};
}

function idOf(value) {
  if (
    !["string", "number"].includes(typeof value) ||
    !/^[1-9]\d*$/.test(String(value)) ||
    Number(value) > 2147483647
  ) {
    throw new AppError("Use a valid numeric course ID.", 400);
  }

  return Number(value);
}

function colomboDate(value) {
  return new Date(value.getTime() + colomboOffset).toISOString().slice(0, 10);
}

function dateBoundary(value) {
  if (value === undefined) return undefined;

  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    throw new AppError("Use a valid YYYY-MM-DD date.", 400);
  }

  const instant = new Date(`${value}T00:00:00+05:30`);

  if (!Number.isFinite(instant.getTime()) || colomboDate(instant) !== value) {
    throw new AppError("Use a valid YYYY-MM-DD date.", 400);
  }

  return instant;
}

function filters(query) {
  const from = dateBoundary(query.from);
  const to = dateBoundary(query.to);

  if (from && to && from > to) {
    throw new AppError("Invalid date range.", 400);
  }

  return {
    courseId: query.courseId === undefined ? undefined : idOf(query.courseId),
    startsAt:
      from || to
        ? {
            gte: from,
            lt: to ? new Date(to.getTime() + 86400000) : undefined,
          }
        : undefined,
  };
}

function summarize(values) {
  const counts = { Present: 0, Late: 0, Absent: 0, Leave: 0 };

  for (const value of values) {
    counts[value] += 1;
  }

  const total = values.length;

  return {
    ...counts,
    total,
    percentage: total
      ? Math.round(((counts.Present + counts.Late) * 10000) / total) / 100
      : null,
  };
}

async function dashboard(user, query = {}, classId) {
  const { courseId, startsAt } = filters(query);

  const rows = await repository.listSessions({
    id: classId,
    startsAt,
    module: { courseId, course: staffScope(user) },
  });

  if (classId && !rows.length) {
    throw new AppError("Live class not found.", 404);
  }

  const sessions = [];
  const records = [];

  for (const row of rows) {
    const session = {
      id: row.id,
      topic: row.topic,
      date: colomboDate(row.startsAt),
      courseId: row.module.courseId,
      courseTitle: row.module.course.title,
      moduleTitle: row.module.title,
      students: row.module.course.attendanceStudents,
    };

    sessions.push(session);

    if (row.attendanceMarks.length) {
      records.push({
        ...session,
        students: row.attendanceMarks.map(({ student, status }) => ({
          ...student,
          status,
        })),
        savedAt: row.attendanceMarks.reduce(
          (latest, mark) => (mark.updatedAt > latest ? mark.updatedAt : latest),
          row.attendanceMarks[0].updatedAt,
        ),
      });
    }
  }

  const marks = records.flatMap((row) =>
    row.students.map(({ status }) => status),
  );

  return {
    sessions,
    records,
    summary: { ...summarize(marks), sessions: records.length },
  };
}

async function summary(user, query) {
  const result = await dashboard(user, query);
  return result.summary;
}

async function addStudent(rawCourseId, body, user) {
  const courseId = idOf(rawCourseId);
  const name = typeof body?.name === "string" ? body.name.trim() : "";
  const email =
    typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";

  if (!name || name.length > 120) {
    throw new AppError("Enter a valid student name.", 400);
  }

  if (email.length > 191 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new AppError("Enter a valid email address.", 400);
  }

  if (!(await repository.findCourse(courseId, staffScope(user)))) {
    throw new AppError("Course not found or not assigned.", 404);
  }

  try {
    await repository.addStudent({ courseId, name, email });
  } catch (error) {
    if (error.code === "P2002") {
      throw new AppError("This student is already on the roster.", 409);
    }
    throw error;
  }

  return dashboard(user);
}

async function save(classId, body, user) {
  const marks = body?.marks;

  if (!marks || typeof marks !== "object" || Array.isArray(marks)) {
    throw new AppError("Invalid attendance marks.", 400);
  }

  await repository.transaction(async (tx) => {
    const session = await repository.lockClass(tx, classId, staffScope(user));

    if (!session) throw new AppError("Live class not found.", 404);

    const students = await repository.listStudents(tx, session.module.courseId);

    if (!students.length) {
      throw new AppError("Add students to the course roster first.", 400);
    }

    if (
      Object.keys(marks).length !== students.length ||
      students.some(
        ({ id }) => !Object.hasOwn(marks, id) || !statuses.has(marks[id]),
      )
    ) {
      throw new AppError(
        "Select a valid status for every student on this course roster.",
        400,
      );
    }

    for (const { id } of students) {
      await repository.saveMark(tx, classId, id, marks[id]);
    }
  });

  return dashboard(user);
}

async function studentHistory(user, query = {}) {
  const { courseId, startsAt } = filters(query);

  const rows = await repository.listStudentMarks(
    user.id,
    user.email,
    courseId,
    startsAt,
  );

  const records = rows
    .filter(
      ({ student, liveClass }) =>
        student.courseId === liveClass.module.courseId,
    )
    .map(({ status, updatedAt, liveClass }) => ({
      id: liveClass.id,
      topic: liveClass.topic,
      date: colomboDate(liveClass.startsAt),
      courseId: liveClass.module.courseId,
      courseTitle: liveClass.module.course.title,
      status,
      updatedAt,
    }));

  return {
    records,
    summary: summarize(records.map(({ status }) => status)),
  };
}

module.exports = {
  dashboard,
  summary,
  summarize,
  addStudent,
  save,
  studentHistory,
};
