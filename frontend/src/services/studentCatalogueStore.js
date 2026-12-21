import { lessonStatus, readCourseContent } from "./courseContentStore.js";

export const cataloguePath = "/student/catalogue";

const catalogue = [
  {
    id: "web-development-fundamentals",
    title: "Web Development Fundamentals",
    description:
      "Build a responsive website from scratch with HTML, CSS and JavaScript.",
    about:
      "Learn how web pages are built, styled and made interactive. Work through short lessons and build a website that works on desktop and mobile.",
    objectives: [
      "Structure web pages with HTML",
      "Style responsive layouts with CSS",
      "Add interactions with JavaScript",
      "Publish a website",
    ],
    category: "Development",
    level: "Beginner",
    instructor: "Yuwantha Ravihara",
    weeks: 6,
    price: 0,
    open: true,
    icon: "code",
  },
  {
    id: "database-design-essentials",
    title: "Database Design Essentials",
    description:
      "Model relational data and write SQL queries to answer practical questions.",
    about:
      "Design relational tables and practice writing queries that retrieve and combine real-world data.",
    objectives: [
      "Design related tables",
      "Use primary and foreign keys",
      "Query data with SQL",
      "Combine tables with joins",
    ],
    category: "Data & Analytics",
    level: "Intermediate",
    instructor: "Yuwantha Ravihara",
    weeks: 5,
    price: 4500,
    open: true,
    icon: "database",
  },
  {
    id: "ui-ux-design-foundations",
    title: "UI/UX Design Foundations",
    description:
      "Turn a product brief into wireframes, design systems and interactive prototypes.",
    about:
      "Work from a design brief to a prototype by organizing content, building reusable components and testing the main flow.",
    objectives: [
      "Interpret a design brief",
      "Create wireframes",
      "Build a UI kit",
      "Prototype a user flow",
    ],
    category: "Design",
    level: "Beginner",
    instructor: "Anjali Perera",
    weeks: 4,
    price: 0,
    open: true,
    icon: "design",
  },
  {
    id: "modern-javascript-patterns",
    title: "Modern JavaScript Patterns",
    description:
      "Organize frontend logic with modules, asynchronous functions and modern JavaScript.",
    about:
      "Use modules and asynchronous APIs to organize and maintain a modern frontend codebase.",
    objectives: [
      "Organize code into modules",
      "Work with promises and async functions",
    ],
    category: "Development",
    level: "Advanced",
    instructor: "Yuwantha Ravihara",
    weeks: 8,
    price: 6200,
    open: false,
    icon: "advanced",
  },
];

const designModules = [
  {
    id: "design-foundations",
    title: "Design Foundations",
    lessons: [
      {
        id: "product-brief",
        title: "Reading a Product Brief",
        type: "Reading",
        duration: 6,
        availability: "published",
      },
    ],
  },
];

export const catalogueCourses = catalogue;

export function catalogueCourse(userId, courseId) {
  const course = catalogue.find(({ id }) => id === courseId);
  if (!course) return undefined;

  const source = readCourseContent(userId).find(({ id }) => id === courseId);
  const modules =
    source?.modules ?? (course.icon === "design" ? designModules : []);
  return {
    ...course,
    modules: modules.map(({ id, title, lessons }) => ({
      id,
      title,
      lessons: lessons
        .filter((lesson) => lessonStatus(lesson) === "published")
        .map(({ id, title, type, duration }) => ({
          id,
          title,
          type,
          duration,
        })),
    })),
  };
}

export function filterCatalogue(courses, params) {
  const term = (params.get("q") ?? "").trim().toLowerCase();
  const category = params.get("category");
  const instructor = params.get("instructor");
  const level = params.get("level");
  const price = params.get("price");
  const availability = params.get("availability");

  return courses.filter(
    (course) =>
      (!term ||
        [
          course.title,
          course.description,
          course.category,
          course.instructor,
        ].some((value) => value.toLowerCase().includes(term))) &&
      (!category || course.category === category) &&
      (!instructor || course.instructor === instructor) &&
      (!level || course.level === level) &&
      (!price || (price === "free" ? course.price === 0 : course.price > 0)) &&
      (!availability || course.open === (availability === "open")),
  );
}

export function coursePrice(price) {
  return price ? `LKR ${new Intl.NumberFormat("en-LK").format(price)}` : "Free";
}

const demoEnrollments = [
  {
    courseId: "web-development-fundamentals",
    status: "active",
    requestedAt: "2026-11-25T09:00:00+05:30",
  },
  {
    courseId: "database-design-essentials",
    status: "pending",
    requestedAt: "2026-12-01T09:00:00+05:30",
  },
  {
    courseId: "ui-ux-design-foundations",
    status: "approved",
    requestedAt: "2026-12-03T09:00:00+05:30",
  },
];

export const studentEnrollmentsPath = "/student/enrollments";

function enrollmentKey(userId, preview = false) {
  return `lms_student_enrollments_v1:${userId}${preview ? "::preview" : ""}`;
}

export function readEnrollmentRequests(userId, preview = false) {
  try {
    const saved =
      localStorage.getItem(enrollmentKey(userId, preview)) ??
      (preview ? localStorage.getItem(enrollmentKey(userId)) : null);
    if (saved !== null) {
      const requests = JSON.parse(saved);
      if (Array.isArray(requests)) return requests;
    }
  } catch {
    // Keep the Student portal usable when preview storage is unavailable.
  }

  return preview ? demoEnrollments.map((request) => ({ ...request })) : [];
}

function writeEnrollmentRequests(userId, requests, preview) {
  try {
    localStorage.setItem(
      enrollmentKey(userId, preview),
      JSON.stringify(requests),
    );
  } catch {
    throw new Error(
      "Could not save your request in this browser. Check your storage settings.",
    );
  }
  return requests;
}

export function requestEnrollment(userId, courseId, preview = false) {
  if (!catalogue.some(({ id, open }) => id === courseId && open)) {
    throw new Error("Enrollment is closed for this course.");
  }
  const requests = readEnrollmentRequests(userId, preview);
  const existing = requests.find((request) => request.courseId === courseId);
  if (existing) return existing;

  const request = {
    courseId,
    status: "pending",
    requestedAt: new Date().toISOString(),
  };
  writeEnrollmentRequests(userId, [...requests, request], preview);
  return request;
}

export function cancelEnrollmentRequest(userId, courseId, preview = false) {
  const requests = readEnrollmentRequests(userId, preview);
  if (
    !requests.some(
      (request) =>
        request.courseId === courseId && request.status === "pending",
    )
  ) {
    throw new Error("Only pending enrollment requests can be cancelled.");
  }
  return writeEnrollmentRequests(
    userId,
    requests.filter((request) => request.courseId !== courseId),
    preview,
  );
}

export function previewEnrollmentApproval(userId, courseId, preview = false) {
  const requests = readEnrollmentRequests(userId, preview);
  const course = catalogue.find(({ id }) => id === courseId);
  const request = requests.find((item) => item.courseId === courseId);
  if (!preview || course?.price !== 0 || request?.status !== "pending") {
    throw new Error(
      "Approval preview is available for pending free courses in the demo session.",
    );
  }
  return writeEnrollmentRequests(
    userId,
    requests.map((item) =>
      item.courseId === courseId ? { ...item, status: "approved" } : item,
    ),
    preview,
  );
}

export function hasEnrollmentAccess(request) {
  return request?.status === "active" || request?.status === "approved";
}

export function studentAccessibleCourses(userId, preview = false) {
  const accessByCourse = new Map(
    readEnrollmentRequests(userId, preview)
      .filter(hasEnrollmentAccess)
      .map((request) => [request.courseId, request]),
  );
  return catalogueCourses
    .filter(({ id }) => accessByCourse.has(id))
    .map((course) => ({
      ...course,
      enrollmentStatus: accessByCourse.get(course.id).status,
    }));
}

const demoAdminToken = "demo-jwt-admin";
const demoStudentId = "3";

export function demoAdminEnrollmentRequests(token) {
  if (token !== demoAdminToken) return [];

  const studentIds = new Set([demoStudentId]);
  const suffix = "::preview";
  const prefix = enrollmentKey("");
  try {
    for (let index = 0; index < localStorage.length; index += 1) {
      const key = localStorage.key(index);
      if (key?.startsWith(prefix) && key.endsWith(suffix)) {
        studentIds.add(key.slice(prefix.length, -suffix.length));
      }
    }
  } catch {
    // The default Student preview can still be shown if storage is unavailable.
  }

  return [...studentIds].flatMap((studentId) =>
    readEnrollmentRequests(studentId, true).flatMap((request) => {
      const course = catalogueCourses.find(({ id }) => id === request.courseId);
      return course
        ? [
            {
              ...request,
              id: `${studentId}:${course.id}`,
              studentId,
              studentName:
                studentId === demoStudentId
                  ? "Eshan Silva"
                  : `Student ${studentId}`,
              course,
            },
          ]
        : [];
    }),
  );
}

export function approveDemoEnrollment(
  token,
  studentId,
  courseId,
  demoPaymentVerified = false,
) {
  if (token !== demoAdminToken)
    throw new Error("Open the Admin preview to approve demo enrollments.");

  const course = catalogueCourses.find(({ id }) => id === courseId);
  const requests = readEnrollmentRequests(studentId, true);
  const request = requests.find((item) => item.courseId === courseId);
  if (!course || request?.status !== "pending")
    throw new Error("This request is no longer pending.");
  if (course.price > 0 && !demoPaymentVerified)
    throw new Error("Confirm demo payment verification first.");

  writeEnrollmentRequests(
    studentId,
    requests.map((item) =>
      item.courseId === courseId ? { ...item, status: "approved" } : item,
    ),
    true,
  );
  return demoAdminEnrollmentRequests(token);
}
