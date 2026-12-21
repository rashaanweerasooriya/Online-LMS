import { Router } from 'express';
import * as r from '../controllers/reportController.js';

const router = Router();
router.get('/analytics', r.dashboardAnalytics);
router.get('/students', r.studentPerformanceReport);
router.get('/quizzes', r.quizReport);
router.get('/assignments', r.assignmentReport);
router.get('/enrollments', r.enrollmentReport);
router.get('/attendance', r.attendanceReport);
router.get('/payments', r.paymentReport);

export default router;