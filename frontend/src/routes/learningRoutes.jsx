import ModulePlaceholder from "../components/project-specific/ModulePlaceholder";
import InstructorDashboard from "../pages/learning/InstructorDashboard";
import CourseContent from "../pages/learning/CourseContent";
import CourseContentForm from "../pages/learning/CourseContentForm";
import LearningMaterials from "../pages/learning/LearningMaterials";
import LearningMaterialForm from "../pages/learning/LearningMaterialForm";
import LiveClasses from "../pages/learning/LiveClasses";
import LiveClassForm from "../pages/learning/LiveClassForm";
import InstructorAttendance from "../pages/learning/InstructorAttendance";
import StudentCourseCatalogue from "../pages/learning/StudentCourseCatalogue";
import StudentCourseDetails from "../pages/learning/StudentCourseDetails";
import StudentEnrollments from "../pages/learning/StudentEnrollments";
import StudentLessonViewer from "../pages/learning/StudentLessonViewer";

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
  { path: "modules-lessons", element: <CourseContent /> },
  {
    path: "modules-lessons/modules/new",
    element: <CourseContentForm kind="module" />,
  },
  {
    path: "modules-lessons/modules/:moduleId/edit",
    element: <CourseContentForm kind="module" editing />,
  },
  {
    path: "modules-lessons/lessons/new",
    element: <CourseContentForm kind="lesson" />,
  },
  {
    path: "modules-lessons/modules/:moduleId/lessons/:lessonId/edit",
    element: <CourseContentForm kind="lesson" editing />,
  },
  { path: "materials", element: <LearningMaterials /> },
  { path: "materials/upload", element: <LearningMaterialForm /> },
  { path: "materials/:materialId/edit", element: <LearningMaterialForm /> },
  { path: "live-classes", element: <LiveClasses /> },
  { path: "live-classes/schedule", element: <LiveClassForm /> },
  { path: "live-classes/:classId/edit", element: <LiveClassForm /> },
  { path: "attendance", element: <InstructorAttendance /> },
];

export const learningStudentRoutes = [
  { path: "catalogue", element: <StudentCourseCatalogue /> },
  { path: "catalogue/:courseId", element: <StudentCourseDetails /> },
  { path: "enrollments", element: <StudentEnrollments /> },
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
  { path: "lesson-viewer", element: <StudentLessonViewer /> },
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
