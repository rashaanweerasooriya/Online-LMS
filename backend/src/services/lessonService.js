const repository = require("../repositories/lessonRepository");

function fail(message, status = 400) {
  throw Object.assign(new Error(message), { status });
}

function validate(values, partial = false) {
  if (!values || typeof values !== "object" || Array.isArray(values)) {
    fail("Invalid lesson data.");
  }

  const result = {};

  if (!partial || values.title !== undefined) {
    if (
      typeof values.title !== "string" ||
      !values.title.trim() ||
      values.title.trim().length > 160
    ) {
      fail("Enter a valid lesson title.");
    }

    result.title = values.title.trim();
  }

  if (!partial || values.description !== undefined) {
    const description = values.description ?? "";

    if (typeof description !== "string") {
      fail("Invalid description.");
    }

    result.description = description;
  }

  if (!partial || values.type !== undefined) {
    const type = values.type ?? "Reading";

    if (!["Video", "Reading"].includes(type)) {
      fail("Invalid lesson type.");
    }

    result.type = type;
  }

  if (!partial || values.duration !== undefined) {
    const duration = Number(values.duration);

    if (!Number.isInteger(duration) || duration < 1 || duration > 2147483647) {
      fail("Invalid lesson duration.");
    }

    result.duration = duration;
  }

  if (values.content !== undefined) {
    if (values.content !== null && typeof values.content !== "string") {
      fail("Invalid lesson content.");
    }

    result.content = values.content;
  }

  if (values.videoUrl !== undefined) {
    const videoUrl = values.videoUrl ?? "";

    if (
      typeof videoUrl !== "string" ||
      (videoUrl && !/^https?:\/\//i.test(videoUrl))
    ) {
      fail("Invalid video URL.");
    }

    result.videoUrl = videoUrl;
  }

  if (!partial || values.availability !== undefined) {
    const availability = values.availability ?? "draft";

    if (!["draft", "published", "scheduled"].includes(availability)) {
      fail("Invalid lesson availability.");
    }

    result.availability = availability;
  }

  if (values.publishAt !== undefined) {
    const publishAt = values.publishAt ? new Date(values.publishAt) : null;

    if (publishAt && Number.isNaN(publishAt.getTime())) {
      fail("Invalid publication date.");
    }

    result.publishAt = publishAt;
  }

  return result;
}

function validateSchedule(values, previous = {}) {
  const combined = { ...previous, ...values };

  if (combined.availability === "scheduled" && !combined.publishAt) {
    fail("Select a publication date and time.");
  }

  if (
    combined.availability === "scheduled" &&
    new Date(combined.publishAt).getTime() <= Date.now() &&
    new Date(combined.publishAt).getTime() !==
      new Date(previous.publishAt).getTime()
  ) {
    fail("Select a future publication date and time.");
  }

  if (combined.availability !== "scheduled") {
    values.publishAt = null;
  }

  return values;
}

async function listLessons(courseId, moduleId) {
  return repository.findAll(courseId, moduleId);
}

async function getLesson(courseId, moduleId, lessonId) {
  const lesson = await repository.findById(courseId, moduleId, lessonId);

  if (!lesson) {
    fail("Lesson not found.", 404);
  }

  return lesson;
}

async function createLesson(courseId, moduleId, values) {
  const data = validateSchedule(validate(values));

  return repository.create(courseId, moduleId, data);
}

async function updateLesson(courseId, moduleId, lessonId, values) {
  const data = validate(values, true);
  const destinationId = values.moduleId ?? moduleId;

  if (typeof destinationId !== "string" || !destinationId) {
    fail("Invalid destination module.");
  }

  return repository.update(
    courseId,
    moduleId,
    lessonId,
    destinationId,
    (previous) => validateSchedule(data, previous),
  );
}

async function deleteLesson(courseId, moduleId, lessonId) {
  const result = await repository.remove(courseId, moduleId, lessonId);

  if (!result.count) {
    fail("Lesson not found.", 404);
  }
}

async function reorderLessons(courseId, moduleId, ids) {
  if (!Array.isArray(ids) || ids.some((id) => typeof id !== "string")) {
    fail("Invalid lesson IDs.");
  }

  return repository.reorder(courseId, moduleId, ids);
}

module.exports = {
  listLessons,
  getLesson,
  createLesson,
  updateLesson,
  deleteLesson,
  reorderLessons,
};
