const { randomUUID } = require("node:crypto");
const AppError = require("../utils/appError");
const repository = require("../repositories/liveClassRepository");

const sriLankaOffset = 330 * 60000;

function staffCourse(user) {
  return user.role === "INSTRUCTOR" ? { instructorId: user.id } : {};
}

function studentCourse(user) {
  return {
    status: "PUBLISHED",
    enrollments: {
      some: { studentId: user.id, status: { in: ["ACTIVE", "COMPLETED"] } },
    },
  };
}

function numericId(value) {
  if (
    !["number", "string"].includes(typeof value) ||
    !/^[1-9]\d*$/.test(String(value)) ||
    Number(value) > 2147483647
  ) {
    throw new AppError("Use a valid numeric course ID.", 400);
  }
  return Number(value);
}

function statusOf(row, now) {
  const start = row.startsAt.getTime();
  if (now < start) return "scheduled";
  return now < start + row.duration * 60000 ? "in-progress" : "completed";
}

function serialize(row, now = Date.now()) {
  const stamp = new Date(row.startsAt.getTime() + sriLankaOffset).toISOString();
  const { module, ...values } = row;
  return {
    ...values,
    courseId: String(module.courseId),
    courseTitle: module.course.title,
    moduleTitle: module.title,
    status: statusOf(row, now),
    date: stamp.slice(0, 10),
    time: stamp.slice(11, 16),
  };
}

function httpsLink(value) {
  try {
    if (typeof value !== "string" || value.length > 4000) return "";
    const url = new URL(value.trim());
    return url.protocol === "https:" && !url.username && !url.password
      ? url.href
      : "";
  } catch {
    return "";
  }
}

function generatedMeetingUrl() {
  const base = process.env.LEARNING_MEETING_BASE_URL;
  if (!base) return "";

  const url = httpsLink(base);
  if (!url) throw new AppError("Meeting link generation is unavailable.", 500);

  const room = new URL(url);
  room.pathname = `${room.pathname.replace(/\/+$/, "")}/lms-${randomUUID()}`;
  return room.href;
}

function scheduleTime(date, time, old) {
  if (
    typeof date !== "string" ||
    typeof time !== "string" ||
    !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
    !/^\d{2}:\d{2}$/.test(time)
  ) {
    throw new AppError("Enter a valid class date and time.", 400);
  }

  const local = `${date}T${time}`;
  if (
    old &&
    new Date(old.startsAt.getTime() + sriLankaOffset)
      .toISOString()
      .slice(0, 16) === local
  ) {
    return old.startsAt;
  }

  const timestamp = Date.parse(`${local}:00+05:30`);
  if (
    !Number.isFinite(timestamp) ||
    new Date(timestamp + sriLankaOffset).toISOString().slice(0, 16) !== local
  ) {
    throw new AppError("Invalid class date or time.", 400);
  }

  if (timestamp <= Date.now())
    throw new AppError("Choose a future date and time.", 400);
  return new Date(timestamp);
}

async function classValues(tx, body, scope, old) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    throw new AppError("Invalid schedule.", 400);
  }

  const previous = old ? serialize(old) : {};
  const {
    moduleId,
    topic,
    date,
    time,
    duration,
    description = "",
  } = { ...previous, ...body };
  const courseId = numericId(body.courseId ?? previous.courseId);

  if (old && old.module.courseId !== courseId) {
    throw new AppError("Schedule a new class to use a different course.", 400);
  }

  if (
    typeof moduleId !== "string" ||
    !moduleId ||
    !(await repository.findModule(tx, courseId, moduleId, scope))
  ) {
    throw new AppError("Module not found in the selected course.", 404);
  }

  if (typeof topic !== "string" || !topic.trim() || topic.trim().length > 120) {
    throw new AppError("Enter a valid class topic.", 400);
  }

  const minutes = Number(duration);
  if (
    !["string", "number"].includes(typeof duration) ||
    !Number.isInteger(minutes) ||
    minutes < 1 ||
    minutes > 1440
  ) {
    throw new AppError("Duration must be between 1 and 1440 minutes.", 400);
  }

  if (typeof description !== "string" || description.length > 10000) {
    throw new AppError("Invalid description.", 400);
  }

  const startsAt = scheduleTime(date, time, old);
  const meeting = body.meetingUrl ?? old?.meetingUrl ?? "";
  const recording = body.recordingUrl ?? old?.recordingUrl ?? "";
  const meetingUrl =
    meeting === ""
      ? httpsLink(old?.meetingUrl) || generatedMeetingUrl()
      : httpsLink(meeting);
  const recordingUrl = httpsLink(recording);

  if (!meetingUrl) throw new AppError("Enter a valid HTTPS meeting link.", 400);
  if (recording !== "" && !recordingUrl) {
    throw new AppError("Enter a valid HTTPS recording link.", 400);
  }

  return {
    moduleId,
    topic: topic.trim(),
    startsAt,
    duration: minutes,
    description,
    meetingUrl,
    recordingUrl,
  };
}

async function filteredClasses(scope, { when, courseId }) {
  if (when !== undefined && !["upcoming", "past"].includes(when)) {
    throw new AppError("Use upcoming or past as the when filter.", 400);
  }

  const where = {
    module: {
      course: scope,
      courseId: courseId === undefined ? undefined : numericId(courseId),
    },
  };

  const rows = await repository.list(where);
  const now = Date.now();
  const classes = rows.map((row) => serialize(row, now));

  if (when === "upcoming")
    return classes.filter(({ status }) => status !== "completed");
  if (when === "past")
    return classes.filter(({ status }) => status === "completed").reverse();
  return classes;
}

function list(user, query = {}) {
  return filteredClasses(staffCourse(user), query);
}

async function listForStudent(user, query = {}) {
  const classes = await filteredClasses(studentCourse(user), query);
  return classes.map(({ meetingUrl, recordingUrl, ...item }) => ({
    ...item,
    listKey: item.id,
  }));
}

async function detail(id, user) {
  const row = await repository.detail(id, staffCourse(user));
  if (!row) throw new AppError("Class not found.", 404);
  return serialize(row);
}

async function create(body, user) {
  const scope = staffCourse(user);
  const row = await repository.transaction(async (tx) => {
    const data = await classValues(tx, body, scope);
    return repository.create(tx, data);
  });
  return serialize(row);
}

async function update(id, body, user) {
  const scope = staffCourse(user);
  const row = await repository.transaction(async (tx) => {
    const old = await repository.detail(id, scope, tx);
    if (!old) throw new AppError("Class not found.", 404);
    const data = await classValues(tx, body, scope, old);
    return repository.update(tx, id, data, scope);
  });
  return serialize(row);
}

async function remove(id, user) {
  const result = await repository.remove(id, staffCourse(user));
  if (!result.count) throw new AppError("Class not found.", 404);
}

module.exports = {
  list,
  listForStudent,
  detail,
  create,
  update,
  remove,
  serialize,
};
