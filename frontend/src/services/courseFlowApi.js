import api from "./api";

const base = (api.defaults.baseURL ?? "").replace(/\/+$/, "");
const version = base.endsWith("/v1") ? "" : "/v1";

export const courseFlowPaths = {
  catalogue: "/catalogue",
  detail: (id) => `/catalogue/${encodeURIComponent(id)}`,
  enrollments: "/student/enrollments",
  myCourses: "/student/courses",
  approvals: "/admin/enrollments",
};

export async function readCourseFlow(path, signal) {
  const { data } = await api.get(version + path, { signal });
  return data.data;
}

export async function requestCourseEnrollment(courseId) {
  const { data } = await api.post(version + courseFlowPaths.enrollments, {
    courseId,
  });
  return data.data;
}

export async function cancelCourseEnrollment(id) {
  await api.delete(
    `${version}${courseFlowPaths.enrollments}/${encodeURIComponent(id)}`,
  );
}

export async function approveCourseEnrollment(id) {
  await api.post(
    `${version}${courseFlowPaths.approvals}/${encodeURIComponent(id)}/approve`,
  );
}

export function courseForDisplay(course) {
  return {
    ...course,
    id: String(course.id),
    category: course.category?.name ?? "General",
    instructor: course.instructor?.name ?? "Unassigned",
    level: course.level ?? "Beginner",
    price: course.isFree ? 0 : Number(course.price),
    duration: course.duration || "—",
    description: course.description ?? "",
    open: true,
    icon: "code",
  };
}

export function enrollmentForDisplay(row) {
  return {
    ...row,
    courseId: String(row.courseId),
    status: row.status === "COMPLETED" ? "approved" : row.status.toLowerCase(),
    requestedAt: row.enrolledAt,
    studentName: row.student?.name,
    course: courseForDisplay(row.course),
  };
}

export async function completeCourseLesson(lessonPath) {
  const { data } = await api.put(`${version}${lessonPath}/completion`);
  return data.data;
}
