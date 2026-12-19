import { Routes, Route, Navigate } from 'react-router-dom';
import Login from '../pages/auth/Login';
import Register from '../pages/auth/Register';
import DashboardLayout from '../layouts/DashboardLayout';

import InstructorQuizList from '../pages/instructor/quiz/QuizList';
import InstructorQuizCreate from '../pages/instructor/quiz/QuizCreate';
import InstructorQuizEdit from '../pages/instructor/quiz/QuizEdit';
import QuizQuestionBuilder from '../pages/instructor/quiz/QuizQuestionBuilder';
import InstructorAssignmentList from '../pages/instructor/assignment/AssignmentList';
import AssignmentCreate from '../pages/instructor/assignment/AssignmentCreate';
import SubmissionList from '../pages/instructor/assignment/SubmissionList';
import SubmissionEvaluate from '../pages/instructor/assignment/SubmissionEvaluate';
import AnnouncementList from '../pages/instructor/AnnouncementList';

import StudentQuizList from '../pages/student/quiz/QuizList';
import StudentQuizAttempt from '../pages/student/quiz/QuizAttempt';
import StudentQuizResult from '../pages/student/quiz/QuizResult';
import StudentAssignmentList from '../pages/student/assignment/AssignmentList';
import AssignmentSubmit from '../pages/student/assignment/AssignmentSubmit';
import StudentProgress from '../pages/student/assignment/ProgressDashboard';
import NotificationList from '../pages/student/NotificationList';
import AcademicPerformance from '../pages/AcademicPerformance';
import CertificateList from '../pages/CertificateList';
import DiscussionForum from '../pages/DiscussionForum';
import ReportsAnalytics from '../pages/ReportsAnalytics';

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/" element={<Navigate to="/login" replace />} />

      <Route element={<DashboardLayout role="INSTRUCTOR" />}>
        <Route path="/instructor/quizzes" element={<InstructorQuizList />} />
        <Route path="/instructor/quizzes/create" element={<InstructorQuizCreate />} />
        <Route path="/instructor/quizzes/:id/edit" element={<InstructorQuizEdit />} />
        <Route path="/instructor/quizzes/:id/questions" element={<QuizQuestionBuilder />} />
        <Route path="/instructor/assignments" element={<InstructorAssignmentList />} />
        <Route path="/instructor/assignments/create" element={<AssignmentCreate />} />
        <Route path="/instructor/assignments/:id/submissions" element={<SubmissionList />} />
        <Route path="/instructor/assignments/:id/submissions/:subId/evaluate" element={<SubmissionEvaluate />} />
        <Route path="/instructor/announcements" element={<AnnouncementList />} />
        <Route path="/instructor/discussions" element={<DiscussionForum />} />
        <Route path="/instructor/reports" element={<ReportsAnalytics />} />
      </Route>

      <Route element={<DashboardLayout role="STUDENT" />}>
        <Route path="/student/quizzes" element={<StudentQuizList />} />
        <Route path="/student/quizzes/:id/attempt" element={<StudentQuizAttempt />} />
        <Route path="/student/quizzes/attempt/:attemptId/result" element={<StudentQuizResult />} />
        <Route path="/student/assignments" element={<StudentAssignmentList />} />
        <Route path="/student/assignments/:id/submit" element={<AssignmentSubmit />} />
        <Route path="/student/progress/:id" element={<StudentProgress />} />
        <Route path="/student/progress" element={<StudentProgress />} />
        <Route path="/student/notifications" element={<NotificationList />} />
        <Route path="/student/performance" element={<AcademicPerformance />} />
        <Route path="/student/performance/:id" element={<AcademicPerformance />} />
        <Route path="/student/certificates" element={<CertificateList />} />
        <Route path="/student/discussions" element={<DiscussionForum />} />
      </Route>

      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}