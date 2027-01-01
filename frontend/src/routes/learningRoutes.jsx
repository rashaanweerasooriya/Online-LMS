import ClassRecordings from "../pages/learning/ClassRecordings";
import InstructorDashboard from "../pages/learning/InstructorDashboard";
import InstructorMyCourses from "../pages/learning/InstructorMyCourses";
import CourseContent from "../pages/learning/CourseContent";
import CourseContentForm from "../pages/learning/CourseContentForm";
import LearningMaterials from "../pages/learning/LearningMaterials";
import LearningMaterialForm from "../pages/learning/LearningMaterialForm";
import LiveClasses from "../pages/learning/LiveClasses";
import LiveClassForm from "../pages/learning/LiveClassForm";
import StudentAttendance from "../pages/learning/AttendanceHistory";
import InstructorAttendance from "../pages/learning/InstructorAttendance";
import StudentCourseCatalogue from "../pages/learning/StudentCourseCatalogue";
import StudentCourseDetails from "../pages/learning/StudentCourseDetails";
import StudentEnrollments from "../pages/learning/StudentEnrollments";
import StudentMyCourses from "../pages/learning/StudentMyCourses";
import AdminEnrollmentApproval from "../pages/learning/AdminEnrollmentApproval";
import StudentLessonViewer from "../pages/learning/StudentLessonViewer";
import StudentLiveClasses from "../pages/learning/StudentLiveClasses";

export const learningAdminRoutes = [
  { path: "enrollments", element: <AdminEnrollmentApproval /> },
];

export const learningInstructorRoutes = [
  { path: "dashboard", element: <InstructorDashboard /> },
  { path: "my-courses", element: <InstructorMyCourses /> },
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
  { path: "live-classes/:classId/recordings", element: <ClassRecordings /> },
  { path: "attendance", element: <InstructorAttendance /> },
];

export const learningStudentRoutes = [
  { path: "attendance", element: <StudentAttendance /> },
  { path: "catalogue", element: <StudentCourseCatalogue /> },
  { path: "catalogue/:courseId", element: <StudentCourseDetails /> },
  { path: "enrollments", element: <StudentEnrollments /> },
  { path: "my-courses", element: <StudentMyCourses /> },
  { path: "lesson-viewer", element: <StudentLessonViewer /> },
  { path: "live-classes", element: <StudentLiveClasses /> },
  {
    path: "live-classes/:classId/recordings",
    element: <ClassRecordings readOnly />,
  },
];
