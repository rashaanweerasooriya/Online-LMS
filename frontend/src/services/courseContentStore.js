export const courseContentPath = "/instructor/modules-lessons";

export function courseContentUrl(courseId, subpath = "", query = {}) {
  const params = new URLSearchParams({ courseId, ...query });
  return `${courseContentPath}${subpath}?${params}`;
}

const demoCourses = [
  {
    id: "web-development-fundamentals",
    title: "Web Development Fundamentals",
    materials: 2,
    modules: [
      {
        id: "getting-started",
        title: "Getting Started with the Web",
        description: "Learn how web pages are delivered and built.",
        objectives: "Set up your workspace and create a basic HTML page.",
        lessons: [
          {
            id: "web-works",
            title: "How the Web Works",
            type: "Video",
            duration: 3,
            availability: "published",
          },
          {
            id: "workspace",
            title: "Setting Up Your Workspace",
            type: "Reading",
            duration: 5,
            availability: "published",
          },
          {
            id: "first-html",
            title: "Your First HTML Page",
            type: "Reading",
            duration: 8,
            availability: "published",
          },
        ],
      },
      {
        id: "styling-css",
        title: "Styling with CSS",
        lessons: [
          {
            id: "css-selectors",
            title: "Selectors and the Cascade",
            type: "Reading",
            duration: 7,
            availability: "draft",
          },
          {
            id: "responsive",
            title: "Responsive Layouts",
            type: "Reading",
            duration: 10,
            availability: "scheduled",
            publishAt: "2026-12-19T09:00:00+05:30",
          },
        ],
      },
      { id: "publishing", title: "Publishing Your Website", lessons: [] },
    ],
  },
  {
    id: "database-design-essentials",
    title: "Database Design Essentials",
    materials: 0,
    modules: [
      {
        id: "relational-basics",
        title: "Relational Database Basics",
        lessons: [
          {
            id: "tables-keys",
            title: "Tables and Keys",
            type: "Reading",
            duration: 6,
            availability: "published",
          },
        ],
      },
    ],
  },
  {
    id: "modern-javascript-patterns",
    title: "Modern JavaScript Patterns",
    materials: 0,
    modules: [],
  },
];

function storageKey(userId) {
  return `lms_course_content_v1:${userId}`;
}

export function readSavedCourseContent(userId) {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey(userId)));
    if (Array.isArray(saved)) return saved;
  } catch {
    // Unavailable browser storage is treated as an empty lesson cache.
  }

  return [];
}

export function readCourseContent(userId) {
  const saved = readSavedCourseContent(userId);
  const savedIds = new Set(saved.map(({ id }) => id));

  return [
    ...saved,
    ...structuredClone(demoCourses.filter(({ id }) => !savedIds.has(id))),
  ];
}

export function updateCourseContent(userId, courseId, update, courseMetadata) {
  const courses = courseMetadata
    ? readSavedCourseContent(userId)
    : readCourseContent(userId);
  let course = courses.find(({ id }) => id === courseId);

  if (!course && courseMetadata?.id === courseId) {
    course = {
      id: courseId,
      title: courseMetadata.title,
      materials: 0,
      modules: [],
    };
    courses.push(course);
  }

  if (!course) throw new Error("This course is no longer available.");

  update(course);

  try {
    localStorage.setItem(storageKey(userId), JSON.stringify(courses));
  } catch {
    throw new Error(
      "Could not save in this browser. Check your browser storage settings and try again.",
    );
  }

  return courses;
}

export function lessonStatus(lesson, now = Date.now()) {
  if (
    lesson.availability === "scheduled" &&
    Date.parse(lesson.publishAt) <= now
  ) {
    return "published";
  }

  return lesson.availability;
}

export function moveItem(items, id, direction) {
  const from = items.findIndex((item) => item.id === id);
  const to = from + direction;

  if (from < 0 || to < 0 || to >= items.length) return;

  [items[from], items[to]] = [items[to], items[from]];
}
