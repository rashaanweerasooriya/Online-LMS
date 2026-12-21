import api from "./api";

export const COURSE_CATEGORIES = [
  "Software Engineering",
  "Data Science",
  "UI/UX Design",
  "Cloud Computing",
  "Business & Management",
  "Cybersecurity",
];

export const DIFFICULTY_LEVELS = ["Beginner", "Intermediate", "Advanced"];

export const LANGUAGE_OPTIONS = ["English", "Sinhala", "Tamil"];

export const ORGANIZATION_OPTIONS = [
  "Horizon Tech Academy",
  "Colombo Business Institute",
  "NextGen IT Labs",
  "Kandy Digital College",
  "Southern Academy of Finance",
  "Lanka Digital University",
];

export const DEMO_INSTRUCTOR_ID = "2";

export const AVAILABLE_INSTRUCTORS = [
  {
    id: DEMO_INSTRUCTOR_ID,
    name: "Yuwantha Ravihara",
    shortName: "Yuwantha K.",
    roleTitle: "Instructor",
    qualification: "Web Development & Database Design",
    initials: "YK",
  },
  {
    id: "USR-1042",
    name: "Dr. Nimal Perera",
    shortName: "Dr. Nimal Perera",
    roleTitle: "Lead Instructor",
    qualification: "PhD in Computer Science",
    initials: "NP",
  },
  {
    id: "USR-1051",
    name: "Dilshan Bandara",
    shortName: "Dilshan B.",
    roleTitle: "Co-Instructor",
    qualification: "Backend & Database Specialist",
    initials: "DB",
  },
  {
    id: "USR-1044",
    name: "Sarah Fernando",
    shortName: "Sarah Fernando",
    roleTitle: "Senior Instructor",
    qualification: "MBA in Business Analytics",
    initials: "SF",
  },
  {
    id: "USR-1055",
    name: "Kasun Bandara",
    shortName: "Kasun Bandara",
    roleTitle: "Lead Instructor",
    qualification: "Product Design & Figma Specialist",
    initials: "KB",
  },
  {
    id: "USR-1060",
    name: "Tharindu Jayasekara",
    shortName: "Tharindu J.",
    roleTitle: "Cloud Architect",
    qualification: "AWS & DevOps Certified Trainer",
    initials: "TJ",
  },
];

let MOCK_COURSES = [
  {
    id: "CRS-2026-014",
    code: "FS",
    badgeBg: "bg-blue-600",
    coverTitle: "React + Node.js",
    coverSubtitle: "Full-Stack Bootcamp",
    title: "Full-Stack React & Node.js",
    organization: "Horizon Tech Academy",
    category: "Software Engineering",
    level: "Intermediate",
    duration: "12 Weeks (48 Hours)",
    shortDuration: "12 Weeks",
    totalHours: 48,
    language: "English",
    description:
      "Comprehensive full-stack program covering React.js component architecture, Express.js REST APIs, JWT role-based authentication, MySQL relational modeling, and Prisma ORM schema migrations.",
    enrollmentType: "Paid",
    fee: 25000,
    enrolledCount: 78,
    pendingApprovals: 6,
    completionRate: 84,
    certificatesIssued: 52,
    revenue: 1950000,
    status: "Active",
    createdOn: "Oct 18, 2026",
    thumbnailUrl: "",
    instructors: [
      {
        id: "USR-1042",
        name: "Dr. Nimal Perera",
        shortName: "Dr. Nimal Perera",
        roleTitle: "Lead Instructor",
        qualification: "PhD in Computer Science",
        initials: "NP",
      },
      {
        id: "USR-1051",
        name: "Dilshan Bandara",
        shortName: "Dilshan B.",
        roleTitle: "Co-Instructor",
        qualification: "Backend & Database Specialist",
        initials: "DB",
      },
    ],
    modulesCount: 6,
    lessonsCount: 28,
    modules: [
      {
        id: "MOD-1",
        title: "Module 1: Modern JavaScript & React Fundamentals",
        lessons: 5,
        assessments: "1 Quiz • 1 Assignment",
        duration: "8 Hours",
        status: "Published",
      },
      {
        id: "MOD-2",
        title: "Module 2: State Management & Protected Routing",
        lessons: 4,
        assessments: "1 Quiz • 1 Assignment",
        duration: "7 Hours",
        status: "Published",
      },
      {
        id: "MOD-3",
        title: "Module 3: Node.js, Express & REST API Design",
        lessons: 6,
        assessments: "1 Quiz • 2 Assignments",
        duration: "10 Hours",
        status: "Published",
      },
      {
        id: "MOD-4",
        title: "Module 4: MySQL & Prisma ORM Data Modeling",
        lessons: 5,
        assessments: "1 Quiz • 1 Assignment",
        duration: "9 Hours",
        status: "Published",
      },
    ],
  },
  {
    id: "CRS-2026-015",
    code: "DA",
    badgeBg: "bg-emerald-600",
    coverTitle: "Data Analytics",
    coverSubtitle: "Python & Power BI",
    title: "Applied Data Analytics",
    organization: "Horizon Tech Academy",
    category: "Data Science",
    level: "Beginner",
    duration: "10 Weeks (40 Hours)",
    shortDuration: "10 Weeks",
    totalHours: 40,
    language: "English",
    description:
      "Practical analytics track covering Python pandas workflows, data cleaning, exploratory analysis, and interactive Power BI dashboards.",
    enrollmentType: "Paid",
    fee: 18500,
    enrolledCount: 64,
    pendingApprovals: 4,
    completionRate: 79,
    certificatesIssued: 41,
    revenue: 1184000,
    status: "Active",
    createdOn: "Oct 24, 2026",
    thumbnailUrl: "",
    instructors: [
      {
        id: "USR-1044",
        name: "Sarah Fernando",
        shortName: "Sarah Fernando",
        roleTitle: "Senior Instructor",
        qualification: "MBA in Business Analytics",
        initials: "SF",
      },
    ],
    modulesCount: 5,
    lessonsCount: 22,
    modules: [
      {
        id: "MOD-DA1",
        title: "Module 1: Python & Pandas Foundations",
        lessons: 5,
        assessments: "1 Quiz • 1 Assignment",
        duration: "8 Hours",
        status: "Published",
      },
      {
        id: "MOD-DA2",
        title: "Module 2: Data Visualization with Power BI",
        lessons: 6,
        assessments: "1 Quiz • 1 Assignment",
        duration: "10 Hours",
        status: "Published",
      },
    ],
  },
  {
    id: "CRS-2026-016",
    code: "UI",
    badgeBg: "bg-amber-500",
    coverTitle: "UI/UX Figma",
    coverSubtitle: "Design Systems",
    title: "UI/UX Design Systems with Figma",
    organization: "NextGen IT Labs",
    category: "UI/UX Design",
    level: "Beginner",
    duration: "6 Weeks (24 Hours)",
    shortDuration: "6 Weeks",
    totalHours: 24,
    language: "English",
    description:
      "Hands-on product design course focusing on reusable Figma component libraries, auto-layout, tokens, and developer handoff.",
    enrollmentType: "Free",
    fee: 0,
    enrolledCount: 112,
    pendingApprovals: 0,
    completionRate: 68,
    certificatesIssued: 65,
    revenue: 0,
    status: "Active",
    createdOn: "Nov 2, 2026",
    thumbnailUrl: "",
    instructors: [
      {
        id: "USR-1055",
        name: "Kasun Bandara",
        shortName: "Kasun Bandara",
        roleTitle: "Lead Instructor",
        qualification: "Product Design & Figma Specialist",
        initials: "KB",
      },
    ],
    modulesCount: 4,
    lessonsCount: 16,
    modules: [
      {
        id: "MOD-UI1",
        title: "Module 1: Layout Grids & Visual Hierarchy",
        lessons: 4,
        assessments: "1 Assignment",
        duration: "6 Hours",
        status: "Published",
      },
    ],
  },
  {
    id: "CRS-2026-017",
    code: "CL",
    badgeBg: "bg-indigo-600",
    coverTitle: "Cloud Architecture",
    coverSubtitle: "Enterprise AWS & Docker",
    title: "Enterprise Cloud Architecture",
    organization: "Colombo Business Institute",
    category: "Cloud Computing",
    level: "Advanced",
    duration: "8 Weeks (36 Hours)",
    shortDuration: "8 Weeks",
    totalHours: 36,
    language: "English",
    description:
      "Design scalable, high-availability cloud deployments using containers, CI/CD pipelines, load balancers, and zero-trust security controls.",
    enrollmentType: "Paid",
    fee: 32000,
    enrolledCount: 0,
    pendingApprovals: 0,
    completionRate: 0,
    certificatesIssued: 0,
    revenue: 0,
    status: "Draft",
    createdOn: "Nov 28, 2026",
    thumbnailUrl: "",
    instructors: [
      {
        id: "USR-1042",
        name: "Dr. Nimal Perera",
        shortName: "Dr. Nimal Perera",
        roleTitle: "Lead Instructor",
        qualification: "PhD in Computer Science",
        initials: "NP",
      },
    ],
    modulesCount: 4,
    lessonsCount: 14,
    modules: [],
  },
  {
    id: "CRS-2026-018",
    code: "DB",
    badgeBg: "bg-slate-600",
    coverTitle: "Legacy SQL 2024",
    coverSubtitle: "Database Administration",
    title: "Legacy SQL Administration 2024",
    organization: "Horizon Tech Academy",
    category: "Software Engineering",
    level: "Intermediate",
    duration: "8 Weeks (32 Hours)",
    shortDuration: "8 Weeks",
    totalHours: 32,
    language: "English",
    description:
      "Archived syllabus covering legacy relational database administration, backup routines, and query tuning.",
    enrollmentType: "Paid",
    fee: 15000,
    enrolledCount: 45,
    pendingApprovals: 0,
    completionRate: 91,
    certificatesIssued: 41,
    revenue: 675000,
    status: "Archived",
    createdOn: "Jan 12, 2026",
    thumbnailUrl: "",
    instructors: [
      {
        id: "USR-1051",
        name: "Dilshan Bandara",
        shortName: "Dilshan Bandara",
        roleTitle: "Lead Instructor",
        qualification: "Backend & Database Specialist",
        initials: "DB",
      },
    ],
    modulesCount: 5,
    lessonsCount: 20,
    modules: [],
  },
  {
    id: "CRS-2026-019",
    code: "CS",
    badgeBg: "bg-teal-600",
    coverTitle: "Cybersecurity",
    coverSubtitle: "Risk & Compliance",
    title: "Cybersecurity & IS Audit Essentials",
    organization: "Colombo Business Institute",
    category: "Cybersecurity",
    level: "Intermediate",
    duration: "8 Weeks (30 Hours)",
    shortDuration: "8 Weeks",
    totalHours: 30,
    language: "English",
    description:
      "Introduction to enterprise security controls, OWASP hardening, governance frameworks, and information systems auditing.",
    enrollmentType: "Paid",
    fee: 22000,
    enrolledCount: 53,
    pendingApprovals: 3,
    completionRate: 81,
    certificatesIssued: 34,
    revenue: 1166000,
    status: "Active",
    createdOn: "Nov 10, 2026",
    thumbnailUrl: "",
    instructors: [
      {
        id: "USR-1060",
        name: "Tharindu Jayasekara",
        shortName: "Tharindu J.",
        roleTitle: "Lead Instructor",
        qualification: "AWS & DevOps Certified Trainer",
        initials: "TJ",
      },
    ],
    modulesCount: 5,
    lessonsCount: 18,
    modules: [],
  },
];

export function getDemoInstructorCourses(instructorId) {
  if (instructorId == null) return [];

  return MOCK_COURSES.filter((course) =>
    course.instructors.some(({ id }) => String(id) === String(instructorId)),
  );
}

export function getCourseCode(title = "") {
  const words = title.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return "CR";
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return `${words[0][0]}${words[1][0]}`.toUpperCase();
}

const courseService = {
  async getCourses(params = {}) {
    try {
      const response = await api.get("/admin/courses", { params });
      return response.data;
    } catch {
      const activeCount = MOCK_COURSES.filter(
        (c) => c.status === "Active",
      ).length;
      const paidCount = MOCK_COURSES.filter(
        (c) => c.enrollmentType === "Paid",
      ).length;
      const freeCount = MOCK_COURSES.filter(
        (c) => c.enrollmentType === "Free",
      ).length;
      const archivedCount = MOCK_COURSES.filter(
        (c) => c.status === "Archived",
      ).length;
      const orgCount = new Set(MOCK_COURSES.map((c) => c.organization)).size;

      return {
        courses: [...MOCK_COURSES],
        summary: {
          totalCourses: MOCK_COURSES.length,
          organizationsCount: orgCount,
          publishedActive: activeCount,
          paidCount,
          freeCount,
          archivedCourses: archivedCount,
        },
      };
    }
  },

  async getCourseById(id) {
    try {
      const response = await api.get(`/admin/courses/${id}`);
      return response.data;
    } catch {
      const found = MOCK_COURSES.find((c) => String(c.id) === String(id));
      if (!found) throw new Error("Course not found.");
      return {
        ...found,
        instructors: [...(found.instructors || [])],
        modules: [...(found.modules || [])],
      };
    }
  },

  async createCourse(payload) {
    try {
      const response = await api.post("/admin/courses", payload);
      return response.data;
    } catch {
      const nextNum = String(MOCK_COURSES.length + 14).padStart(3, "0");
      const today = new Date().toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      });

      const feeValue =
        payload.enrollmentType === "Paid" ? Number(payload.fee || 0) : 0;
      const shortDuration = payload.duration.split("/")[0].split("(")[0].trim();

      const newCourse = {
        id: `CRS-2026-${nextNum}`,
        code: getCourseCode(payload.title),
        badgeBg: "bg-blue-600",
        coverTitle: payload.title.trim().slice(0, 20),
        coverSubtitle: payload.category,
        title: payload.title.trim(),
        organization: payload.organization,
        category: payload.category,
        level: payload.level,
        duration: payload.duration.trim(),
        shortDuration: shortDuration || payload.duration.trim(),
        totalHours: 0,
        language: payload.language || "English",
        description: payload.description.trim(),
        enrollmentType: payload.enrollmentType,
        fee: feeValue,
        enrolledCount: 0,
        pendingApprovals: 0,
        completionRate: 0,
        certificatesIssued: 0,
        revenue: 0,
        status: payload.publishImmediately ? "Active" : "Draft",
        createdOn: today,
        thumbnailUrl: payload.thumbnailUrl || "",
        instructors: payload.instructors || [],
        modulesCount: 0,
        lessonsCount: 0,
        modules: [],
      };

      MOCK_COURSES = [newCourse, ...MOCK_COURSES];
      return newCourse;
    }
  },

  async updateCourse(id, payload) {
    try {
      const response = await api.put(`/admin/courses/${id}`, payload);
      return response.data;
    } catch {
      let updated = null;
      MOCK_COURSES = MOCK_COURSES.map((course) => {
        if (String(course.id) !== String(id)) return course;
        const feeValue =
          payload.enrollmentType === "Paid" ? Number(payload.fee || 0) : 0;
        const shortDuration = payload.duration
          .split("/")[0]
          .split("(")[0]
          .trim();
        updated = {
          ...course,
          code: getCourseCode(payload.title),
          title: payload.title.trim(),
          organization: payload.organization,
          category: payload.category,
          level: payload.level,
          duration: payload.duration.trim(),
          shortDuration: shortDuration || course.shortDuration,
          status: payload.status || course.status,
          description: payload.description.trim(),
          enrollmentType: payload.enrollmentType,
          fee: feeValue,
          instructors: payload.instructors || course.instructors,
          thumbnailUrl: payload.thumbnailUrl ?? course.thumbnailUrl,
        };
        return updated;
      });
      if (!updated) throw new Error("Course not found.");
      return updated;
    }
  },

  async updateCourseStatus(id, nextStatus) {
    try {
      const response = await api.patch(`/admin/courses/${id}/status`, {
        status: nextStatus,
      });
      return response.data;
    } catch {
      let updated = null;
      MOCK_COURSES = MOCK_COURSES.map((course) => {
        if (String(course.id) !== String(id)) return course;
        updated = { ...course, status: nextStatus };
        return updated;
      });
      if (!updated) throw new Error("Course not found.");
      return updated;
    }
  },

  async assignInstructor(courseId, instructor) {
    try {
      const response = await api.post(
        `/admin/courses/${courseId}/instructors`,
        {
          instructorId: instructor.id,
        },
      );
      return response.data;
    } catch {
      let updated = null;
      MOCK_COURSES = MOCK_COURSES.map((course) => {
        if (String(course.id) !== String(courseId)) return course;
        const exists = course.instructors.some((i) => i.id === instructor.id);
        updated = {
          ...course,
          instructors: exists
            ? course.instructors
            : [...course.instructors, instructor],
        };
        return updated;
      });
      if (!updated) throw new Error("Course not found.");
      return updated;
    }
  },

  async removeInstructor(courseId, instructorId) {
    try {
      const response = await api.delete(
        `/admin/courses/${courseId}/instructors/${instructorId}`,
      );
      return response.data;
    } catch {
      let updated = null;
      MOCK_COURSES = MOCK_COURSES.map((course) => {
        if (String(course.id) !== String(courseId)) return course;
        updated = {
          ...course,
          instructors: course.instructors.filter((i) => i.id !== instructorId),
        };
        return updated;
      });
      if (!updated) throw new Error("Course not found.");
      return updated;
    }
  },
};

export default courseService;
