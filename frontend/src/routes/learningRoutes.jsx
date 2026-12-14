import ModulePlaceholder from "../components/project-specific/ModulePlaceholder";
import InstructorDashboard from "../pages/learning/InstructorDashboard";

export const learningAdminRoutes = [
  {
    path: "enrollments",
    element: (
      <ModulePlaceholder
        taskId="FE-16"
        owner="Yuwantha"
        title="Enrollment Approval Management"
      />
    ),
  },
];

export const learningInstructorRoutes = [
  { path: "dashboard", element: <InstructorDashboard /> },
  {
    path: "my-courses",
    element: (
      <ModulePlaceholder
        taskId="FE-11"
        owner="Yuwantha"
        title="My Assigned Courses"
      />
    ),
  },
  {
    path: "modules-lessons",
    element: (
      <ModulePlaceholder
        taskId="FE-12 & FE-13"
        owner="Yuwantha"
        title="Modules & Lessons Management"
      />
    ),
  },
  {
    path: "materials",
    element: (
      <ModulePlaceholder
        taskId="FE-14"
        owner="Yuwantha"
        title="Learning Material Management"
      />
    ),
  },
  {
    path: "live-classes",
    element: (
      <ModulePlaceholder
        taskId="FE-19"
        owner="Yuwantha"
        title="Live Class Interface (Instructor)"
      />
    ),
  },
  {
    path: "attendance",
    element: (
      <ModulePlaceholder
        taskId="FE-20"
        owner="Yuwantha"
        title="Attendance Management"
      />
    ),
  },
];

export const learningStudentRoutes = [
  {
    path: "catalogue",
    element: (
      <ModulePlaceholder
        taskId="FE-15"
        owner="Yuwantha"
        title="Student Course Catalogue"
      />
    ),
  },
  {
    path: "enrollments",
    element: (
      <ModulePlaceholder
        taskId="FE-16"
        owner="Yuwantha"
        title="Enrollment Requests & Status"
      />
    ),
  },
  {
    path: "my-courses",
    element: (
      <ModulePlaceholder
        taskId="FE-17 & FE-18"
        owner="Yuwantha"
        title="My Courses & Lesson Viewer"
      />
    ),
  },
  {
    path: "live-classes",
    element: (
      <ModulePlaceholder
        taskId="FE-19"
        owner="Yuwantha"
        title="Live Classes (Student)"
      />
    ),
  },
];
