const repository = require("../repositories/liveClassRepository");

function fail(message, status = 400) {
  throw Object.assign(new Error(message), { status });
}

function serialize(row) {
  const local = new Date(
    row.startsAt.getTime() + 330 * 60 * 1000,
  ).toISOString();

  const { module, ...values } = row;

  return {
    ...values,
    courseId: module.courseId,
    courseTitle: module.course.title,
    moduleTitle: module.title,
    date: local.slice(0, 10),
    time: local.slice(11, 16),
  };
}

function safeUrl(value, required) {
  if (value == null || value === "") {
    if (required) {
      fail("Enter an HTTPS meeting link.");
    }

    return "";
  }

  if (typeof value !== "string" || value.length > 4000) {
    fail("Invalid URL.");
  }

  let url;

  try {
    url = new URL(value.trim());
  } catch {
    fail("Enter a valid HTTPS URL.");
  }

  if (url.protocol !== "https:" || url.username || url.password) {
    fail("Enter a valid HTTPS URL.");
  }

  return url.href;
}

async function validate(tx, body, old) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    fail("Invalid schedule.");
  }

  const { courseId, moduleId, topic, date, time } = body;

  if (
    typeof courseId !== "string" ||
    typeof moduleId !== "string" ||
    !courseId ||
    !moduleId
  ) {
    fail("Select a course and module.");
  }

  const module = await repository.findModule(tx, courseId, moduleId);

  if (!module) {
    fail("Selected module does not belong to this course.", 404);
  }

  if (typeof topic !== "string" || !topic.trim() || topic.trim().length > 120) {
    fail("Enter a valid class topic.");
  }

  if (
    typeof date !== "string" ||
    typeof time !== "string" ||
    !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
    !/^\d{2}:\d{2}$/.test(time)
  ) {
    fail("Enter a valid class date and time.");
  }

  const timestamp = Date.parse(`${date}T${time}:00+05:30`);

  if (
    !Number.isFinite(timestamp) ||
    new Date(timestamp + 330 * 60000).toISOString().slice(0, 16) !==
      `${date}T${time}`
  ) {
    fail("Invalid class date or time.");
  }

  if (timestamp <= Date.now() && timestamp !== old?.startsAt.getTime()) {
    fail("Choose a future date and time.");
  }

  const duration = Number(body.duration);

  if (!Number.isInteger(duration) || duration < 1 || duration > 1440) {
    fail("Duration must be between 1 and 1440 minutes.");
  }

  const description = body.description ?? "";

  if (typeof description !== "string" || description.length > 10000) {
    fail("Invalid description.");
  }

  return {
    moduleId,
    topic: topic.trim(),
    startsAt: new Date(timestamp),
    duration,
    description,

    meetingUrl: safeUrl(body.meetingUrl ?? old?.meetingUrl, true),

    recordingUrl: safeUrl(body.recordingUrl ?? old?.recordingUrl, false),
  };
}

async function list() {
  const rows = await repository.list();

  return rows.map(serialize);
}

async function detail(id) {
  const row = await repository.detail(id);

  if (!row) {
    fail("Class not found.", 404);
  }

  return serialize(row);
}

async function create(body) {
  const row = await repository.transaction(async (tx) => {
    const data = await validate(tx, body);

    return repository.create(tx, data);
  });

  return serialize(row);
}

async function update(id, body) {
  const row = await repository.transaction(async (tx) => {
    const old = await repository.detail(id, tx);

    if (!old) {
      fail("Class not found.", 404);
    }

    const data = await validate(tx, body, old);

    return repository.update(tx, id, data);
  });

  return serialize(row);
}

async function remove(id) {
  const result = await repository.remove(id);

  if (!result.count) {
    fail("Class not found.", 404);
  }
}

module.exports = {
  list,
  detail,
  create,
  update,
  remove,
};
