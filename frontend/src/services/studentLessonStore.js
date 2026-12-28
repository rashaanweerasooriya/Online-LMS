import { lessonStatus, readCourseContent } from "./courseContentStore.js";
import {
  catalogueCourse,
  studentAccessibleCourses,
} from "./studentCatalogueStore.js";
import { readUploadedLessonMaterials } from "./learningMaterialsStore.js";

export const lessonViewerPath = "/student/lesson-viewer";

const demoContent = {
  "web-development-fundamentals": {
    "web-works": {
      description:
        "Explore how browsers request pages from servers, then turn HTML, CSS and JavaScript into a website.",
      previewFile: "how-the-web-works-preview.mp4",
      resources: [
        {
          file: "how-the-web-works.pdf",
          name: "How the Web Works — Lesson Notes.pdf",
        },
        {
          file: "web-starter-checklist.txt",
          name: "Web Development Starter Checklist.txt",
        },
      ],
    },
    workspace: {
      description:
        "Set up a project folder, a code editor, and a browser before writing your first web page.",
      reading: [
        "Create a folder for your project and open it in VS Code.",
        "Add an index.html file, save it, and open it in a browser.",
        "Open Developer Tools to inspect the page and spot errors.",
      ],
      resources: [
        {
          file: "web-starter-checklist.txt",
          name: "Web Development Starter Checklist.txt",
        },
      ],
    },
    "first-html": {
      description:
        "Write a simple HTML document with a title, heading, and paragraph.",
      reading: [
        "Start with the HTML doctype and add the html, head, and body elements.",
        "Put your page title in head and add a heading and paragraph inside body.",
        "Save the file and refresh your browser to see the result.",
      ],
      resources: [
        {
          file: "your-first-html-page.pdf",
          name: "Your First HTML Page — Quick Guide.pdf",
        },
      ],
    },
    responsive: {
      description:
        "Use flexible layouts and media queries to make a page work at different screen widths.",
      reading: [
        "Set a flexible max width for the main content.",
        "Use media queries to adjust columns and spacing.",
        "Check the page in a narrow viewport and confirm it can be read without horizontal scrolling.",
      ],
    },
  },
  "ui-ux-design-foundations": {
    "product-brief": {
      description:
        "Identify the audience, the user problem, and the expected outcome in a product brief.",
      reading: [
        "Start by listing the target users and their needs.",
        "Write down the main task users must complete.",
        "Identify the constraints and decide how you will evaluate the design.",
      ],
    },
  },
  "database-design-essentials": {
    "tables-keys": {
      description:
        "Learn how tables organize data and how keys identify and relate records.",
      reading: [
        "Use a primary key to identify each record uniquely.",
        "Use a foreign key to reference a record in another table.",
        "Choose constraints that keep invalid records out of the database.",
      ],
    },
  },
};

const demoProgress = {
  "web-development-fundamentals": ["workspace"],
  "ui-ux-design-foundations": ["product-brief"],
};

export function studentLessonCourses(userId, preview = false) {
  return studentAccessibleCourses(userId, preview);
}

export function studentLessonCourse(userId, courseId, preview = false) {
  if (!studentLessonCourses(userId, preview).some(({ id }) => id === courseId))
    return undefined;

  const course = catalogueCourse(userId, courseId);
  const source = readCourseContent(userId).find(({ id }) => id === courseId);
  return {
    ...course,
    modules: (source?.modules ?? course.modules).map(
      ({ id, title, lessons }) => ({
        id,
        title,
        lessons: lessons.map((lesson) => {
          const availability = lesson.availability
            ? lessonStatus(lesson)
            : "published";
          const metadata = { id: lesson.id, title: lesson.title, availability };
          if (availability !== "published")
            return { ...metadata, publishAt: lesson.publishAt };
          return {
            ...metadata,
            type: lesson.type,
            duration: lesson.duration,
            ...demoContent[courseId]?.[lesson.id],
            description:
              lesson.description ||
              demoContent[courseId]?.[lesson.id]?.description,
          };
        }),
      }),
    ),
  };
}

function progressKey(userId, courseId, preview) {
  return `lms_lesson_progress_v1:${userId}:${preview ? "preview" : "student"}:${courseId}`;
}

export function completedLessonIds(userId, courseId, preview = false) {
  try {
    const saved = JSON.parse(
      localStorage.getItem(progressKey(userId, courseId, preview)),
    );
    if (Array.isArray(saved)) return saved;
  } catch {
    // Demo progress is available even when local storage is unavailable.
  }
  return preview ? [...(demoProgress[courseId] ?? [])] : [];
}

export function completeStudentLesson(
  userId,
  courseId,
  lessonId,
  preview = false,
) {
  const course = studentLessonCourse(userId, courseId, preview);
  const canOpen = course?.modules.some(({ lessons }) =>
    lessons.some(
      ({ id, availability }) => id === lessonId && availability === "published",
    ),
  );
  if (!canOpen) throw new Error("This lesson is unavailable.");

  const completed = completedLessonIds(userId, courseId, preview);
  if (completed.includes(lessonId)) return completed;
  const next = [...completed, lessonId];

  try {
    localStorage.setItem(
      progressKey(userId, courseId, preview),
      JSON.stringify(next),
    );
  } catch {
    throw new Error(
      "Could not save your progress in this browser. Check your storage settings.",
    );
  }

  return next;
}

export function studentCourseSummaries(userId, preview = false) {
  return studentAccessibleCourses(userId, preview).map((course) => {
    const { modules } = catalogueCourse(userId, course.id);
    const published = modules.flatMap(({ lessons }) => lessons);
    const completedIds = new Set(
      completedLessonIds(userId, course.id, preview),
    );
    const completed = published.filter(({ id }) => completedIds.has(id)).length;

    return {
      ...course,
      moduleCount: modules.length,
      lessonCount: published.length,
      completed,
      progress: published.length
        ? Math.round((completed / published.length) * 100)
        : 0,
    };
  });
}

export async function studentLessonMaterials(
  userId,
  courseId,
  lessonId,
  preview = false,
) {
  const course = studentLessonCourse(userId, courseId, preview);
  const canOpen = course?.modules.some(({ lessons }) =>
    lessons.some(
      ({ id, availability }) => id === lessonId && availability === "published",
    ),
  );

  if (!canOpen) return [];
  return readUploadedLessonMaterials(courseId, lessonId);
}
