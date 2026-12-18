import ModulePlaceholder from "../components/project-specific/ModulePlaceholder";
import StudentDashboard from "../pages/assessment/StudentDashboard";

export const assessmentAdminRoutes = [
  {
    path: "announcements",
    element: (
      <ModulePlaceholder
        taskId="FE-31"
        owner="Eshan"
        title="Organization Announcements"
      />
    ),
  },
  {
    path: "reports",
    element: (
      <ModulePlaceholder
        taskId="FE-33"
        owner="Eshan"
        title="Admin Reports & Analytics"
      />
    ),
  },
];

export const assessmentInstructorRoutes = [
  {
    path: "quizzes",
    element: (
      <ModulePlaceholder
        taskId="FE-21"
        owner="Eshan"
        title="Quizzes & Exams Management"
      />
    ),
  },
  {
    path: "assignments",
    element: (
      <ModulePlaceholder
        taskId="FE-24 & FE-26"
        owner="Eshan"
        title="Assignments & Submission Evaluation"
      />
    ),
  },
  {
    path: "performance",
    element: (
      <ModulePlaceholder
        taskId="FE-28 & FE-33"
        owner="Eshan"
        title="Student Performance & Reports"
      />
    ),
  },
  {
    path: "discussions",
    element: (
      <ModulePlaceholder
        taskId="FE-32"
        owner="Eshan"
        title="Course Discussion Forum"
      />
    ),
  },
  {
    path: "announcements",
    element: (
      <ModulePlaceholder
        taskId="FE-31"
        owner="Eshan"
        title="Course Announcements"
      />
    ),
  },
];

export const assessmentStudentRoutes = [
  { path: "dashboard", element: <StudentDashboard /> },
  {
    path: "quizzes",
    element: (
      <ModulePlaceholder
        taskId="FE-22 & FE-23"
        owner="Eshan"
        title="Quizzes & Results"
      />
    ),
  },
  {
    path: "assignments",
    element: (
      <ModulePlaceholder
        taskId="FE-25"
        owner="Eshan"
        title="Assignment Submission"
      />
    ),
  },
  {
    path: "discussions",
    element: (
      <ModulePlaceholder
        taskId="FE-32"
        owner="Eshan"
        title="Discussion Forum"
      />
    ),
  },
  {
    path: "progress",
    element: (
      <ModulePlaceholder
        taskId="FE-27 & FE-28"
        owner="Eshan"
        title="Learning Progress & Performance"
      />
    ),
  },
  {
    path: "certificates",
    element: (
      <ModulePlaceholder taskId="FE-29" owner="Eshan" title="Certificates" />
    ),
  },
  {
    path: "notifications",
    element: (
      <ModulePlaceholder taskId="FE-30" owner="Eshan" title="Notifications" />
    ),
  },
];
