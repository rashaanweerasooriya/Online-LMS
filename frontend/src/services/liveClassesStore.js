import api from "./api";
import { studentAccessibleCourses } from "./studentCatalogueStore.js";

export const liveClassesPath = "/instructor/live-classes";
export const studentLiveClassesPath = "/student/live-classes";
export const liveClassTimeZone = "Asia/Colombo";

const dateKeyFormat = new Intl.DateTimeFormat("sv-SE", {
  timeZone: liveClassTimeZone,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

const dateFormat = new Intl.DateTimeFormat("en-GB", {
  timeZone: liveClassTimeZone,
  weekday: "long",
  day: "numeric",
  month: "short",
  year: "numeric",
});

const timeFormat = new Intl.DateTimeFormat("en-US", {
  timeZone: liveClassTimeZone,
  hour: "numeric",
  minute: "2-digit",
});

export function classStart(classItem) {
  return Date.parse(`${classItem.date}T${classItem.time}:00+05:30`);
}

export function classStatus(classItem, now = Date.now()) {
  const start = classStart(classItem);

  if (now < start) return "Scheduled";

  return now < start + classItem.duration * 60000 ? "In progress" : "Completed";
}

export function formatLiveClassDate(classItem) {
  const start = classStart(classItem);

  return {
    date: dateFormat.format(start),
    time: timeFormat.format(start),
  };
}

export function safeMeetingUrl(value) {
  try {
    const url = new URL(value);

    return url.protocol === "https:" && !url.username && !url.password
      ? url.href
      : "";
  } catch {
    return "";
  }
}

const previewStartedAt = Date.now();

const previewDate = (offset) =>
  dateKeyFormat.format(previewStartedAt + offset * 86400000);

const originalDemoClasses = [
  {
    id: "demo-first-web-page",
    courseId: "web-development-fundamentals",
    topic: "Building Your First Web Page",
    date: previewDate(3),
    time: "10:00",
    duration: 60,
    description: "Bring your starter HTML file for a guided build.",
    meetingUrl: "",
  },
  {
    id: "demo-sql-joins",
    courseId: "database-design-essentials",
    topic: "SQL Joins and Practical Queries",
    date: previewDate(5),
    time: "14:30",
    duration: 45,
    description: "Write queries across related tables.",
    meetingUrl: "",
  },
  {
    id: "demo-html-intro",
    courseId: "web-development-fundamentals",
    topic: "Getting Started with HTML",
    date: previewDate(-2),
    time: "10:00",
    duration: 45,
    description: "Review the basic structure of an HTML document.",
    meetingUrl: "",
  },
];

const extraDemoClasses = [
  {
    id: "demo-html-forms",
    courseId: "web-development-fundamentals",
    topic: "Building HTML Forms",
    date: previewDate(4),
    time: "10:30",
    duration: 45,
    description: "Build a signup form.",
    meetingUrl: "",
  },
  {
    id: "demo-css-layouts",
    courseId: "web-development-fundamentals",
    topic: "Responsive Layouts with CSS",
    date: previewDate(6),
    time: "14:00",
    duration: 60,
    description: "Practice Flexbox and Grid.",
    meetingUrl: "",
  },
  {
    id: "demo-javascript-events",
    courseId: "web-development-fundamentals",
    topic: "JavaScript Events Workshop",
    date: previewDate(8),
    time: "11:00",
    duration: 60,
    description: "Use event listeners.",
    meetingUrl: "",
  },
];

const demoClasses = [...originalDemoClasses, ...extraDemoClasses];

const demoClassIds = new Set(demoClasses.map(({ id }) => id));

const storagePrefix = "lms_live_classes_v1:";
const serverCacheKey = storagePrefix + "server";
const demoInstructorId = 2;

function storageKey(userId) {
  return `${storagePrefix}${userId}`;
}

function readStoredSchedule(key) {
  const saved = JSON.parse(localStorage.getItem(key));

  if (Array.isArray(saved?.classes)) {
    return saved.classes;
  }

  if (!Array.isArray(saved)) {
    return null;
  }

  const ids = new Set(saved.map((item) => item?.id));

  const isLegacyDemoSchedule =
    key === storageKey(demoInstructorId) &&
    originalDemoClasses.some(({ id }) => ids.has(id));

  return isLegacyDemoSchedule
    ? [
        ...saved,
        ...structuredClone(extraDemoClasses.filter(({ id }) => !ids.has(id))),
      ]
    : saved;
}

function readLegacyLiveClasses(userId) {
  try {
    const saved = readStoredSchedule(storageKey(userId));

    if (saved) return saved;
  } catch {
    // Browser storage unavailable.
  }

  return structuredClone(demoClasses);
}

function cachedServerClasses() {
  try {
    return readStoredSchedule(serverCacheKey) ?? [];
  } catch {
    return [];
  }
}

export function readLiveClasses(userId) {
  const combined = new Map(
    readLegacyLiveClasses(userId).map((item) => [item.id, item]),
  );

  for (const item of cachedServerClasses()) {
    combined.set(item.id, item);
  }

  return [...combined.values()];
}

function cacheServerClasses(classes) {
  try {
    localStorage.setItem(
      serverCacheKey,
      JSON.stringify({
        classes: classes.map((item) => ({
          ...item,
          instructorSaved: true,
        })),
      }),
    );
  } catch {
    // Database scheduling remains available.
  }
}

function upsertServerCache(item) {
  const rows = cachedServerClasses().filter((row) => row.id !== item.id);

  cacheServerClasses([...rows, item]);
}

function liveApiPath(id) {
  const base = (api.defaults.baseURL ?? "").replace(/\/+$/, "");

  const version = base.endsWith("/v1") ? "" : "/v1";

  const root = `${version}/live-classes`;

  return id ? `${root}/${encodeURIComponent(id)}` : root;
}

// GET ALL LIVE CLASSES
export async function readServerLiveClasses(signal) {
  const { data } = await api.get(liveApiPath(), {
    signal,
  });

  if (!Array.isArray(data.data)) {
    throw new Error("Invalid class schedule.");
  }

  if (!signal?.aborted) {
    cacheServerClasses(data.data);
  }

  return data.data;
}

// GET LIVE CLASS DETAILS
export async function readServerLiveClass(id, signal) {
  const { data } = await api.get(liveApiPath(id), {
    signal,
  });

  return data.data;
}

// CREATE AND UPDATE LIVE CLASS
export async function saveServerLiveClass(values, id) {
  const response = id
    ? await api.patch(liveApiPath(id), values)
    : await api.post(liveApiPath(), values);

  const item = response.data.data;

  upsertServerCache(item);

  return item;
}

// DELETE LIVE CLASS
export async function deleteServerLiveClass(id) {
  await api.delete(liveApiPath(id));

  cacheServerClasses(cachedServerClasses().filter((item) => item.id !== id));
}

// LEGACY LOCAL STORAGE FUNCTIONS
function writeLiveClasses(userId, classes) {
  try {
    localStorage.setItem(storageKey(userId), JSON.stringify({ classes }));
  } catch {
    throw new Error("Could not save the schedule in this browser.");
  }

  return classes;
}

export function saveLiveClass(userId, values, id, now = Date.now()) {
  const classes = readLegacyLiveClasses(userId);

  const current = id ? classes.find((item) => item.id === id) : undefined;

  if (id && !current) {
    throw new Error("This class is no longer available.");
  }

  const topic = values.topic.trim();
  const start = classStart(values);
  const duration = Number(values.duration);

  const meetingUrl = safeMeetingUrl(values.meetingUrl.trim());

  const recordingUrl = values.recordingUrl?.trim() ?? "";

  if (!topic || !values.courseId) {
    throw new Error("Enter a class topic and select a course.");
  }

  if (!Number.isFinite(start) || dateKeyFormat.format(start) !== values.date) {
    throw new Error("Enter a valid class date and time.");
  }

  if (
    start <= now &&
    (!current || values.date !== current.date || values.time !== current.time)
  ) {
    throw new Error("Choose a future date and time.");
  }

  if (!Number.isSafeInteger(duration) || duration < 1) {
    throw new Error("Enter a valid duration.");
  }

  if (
    !meetingUrl &&
    (!current || current.meetingUrl || values.meetingUrl.trim())
  ) {
    throw new Error("Enter a valid HTTPS meeting link.");
  }

  if (recordingUrl && !safeMeetingUrl(recordingUrl)) {
    throw new Error("Enter a valid HTTPS recording link.");
  }

  const updated = {
    id:
      current?.id ??
      Array.from(crypto.getRandomValues(new Uint32Array(4)), (part) =>
        part.toString(16).padStart(8, "0"),
      ).join(""),
    courseId: values.courseId,
    topic,
    date: values.date,
    time: values.time,
    duration,
    meetingUrl,
    recordingUrl: safeMeetingUrl(recordingUrl),
    description: values.description.trim(),
    instructorSaved: true,
  };

  const next = current
    ? classes.map((item) => (item.id === id ? updated : item))
    : [...classes, updated];

  writeLiveClasses(userId, next);

  return updated;
}

export function deleteLiveClass(userId, id) {
  return writeLiveClasses(
    userId,
    readLegacyLiveClasses(userId).filter((item) => item.id !== id),
  );
}

// STUDENT LIVE CLASSES
export function readStudentLiveClasses(userId, preview = false) {
  const courseNames = new Map(
    studentAccessibleCourses(userId, preview).map(({ id, title }) => [
      id,
      title,
    ]),
  );

  if (!courseNames.size) return [];

  const schedules = new Map();

  try {
    for (let index = 0; index < localStorage.length; index += 1) {
      const key = localStorage.key(index);

      if (!key?.startsWith(storagePrefix)) continue;

      try {
        const classes = readStoredSchedule(key);

        if (classes) {
          schedules.set(key, classes);
        }
      } catch {
        // Skip invalid browser records.
      }
    }
  } catch {
    // Browser storage unavailable.
  }

  const classes = [...schedules.entries()].flatMap(([ownerKey, classes]) =>
    classes
      .filter(
        (item) =>
          item?.id &&
          courseNames.has(item.courseId) &&
          (!demoClassIds.has(item.id) ||
            item.instructorSaved === true ||
            safeMeetingUrl(item.meetingUrl) ||
            safeMeetingUrl(item.recordingUrl)) &&
          Number.isFinite(classStart(item)) &&
          Number.isFinite(item.duration) &&
          item.duration > 0,
      )
      .map((item) => ({
        ...item,
        listKey: `${ownerKey}:${item.id}`,
        courseTitle: courseNames.get(item.courseId),
        meetingUrl: safeMeetingUrl(item.meetingUrl),
        recordingUrl: safeMeetingUrl(item.recordingUrl),
      })),
  );

  if (preview) {
    const now = Date.now();

    const coursesWithUpcomingClasses = new Set(
      classes
        .filter((item) => classStatus(item, now) !== "Completed")
        .map(({ courseId }) => courseId),
    );

    originalDemoClasses
      .filter(
        (item) =>
          courseNames.has(item.courseId) &&
          !coursesWithUpcomingClasses.has(item.courseId) &&
          classStatus(item, now) === "Scheduled",
      )
      .forEach((item) => {
        classes.push({
          ...item,
          listKey: `demo-preview:${item.id}`,
          courseTitle: courseNames.get(item.courseId),
          recordingUrl: "",
        });
      });
  }

  return classes.sort((left, right) => classStart(left) - classStart(right));
}
