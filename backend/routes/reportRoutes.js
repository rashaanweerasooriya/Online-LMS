import { Router } from 'express';
import * as r from '../controllers/reportController.js';

const router = Router();
router.get('/analytics', r.dashboardAnalytics);
router.get('/students', r.studentPerformanceReport);
router.get('/quizzes', r.quizReport);
router.get('/assignments', r.assignmentReport);

export default router;