import { Router } from 'express';
import * as r from '../controllers/resultController.js';

const router = Router();
router.post('/attempts/:attemptId/finalize', r.finalizeResult);
router.get('/attempts/:attemptId/result', r.attemptResult);
router.get('/students/:studentId/results', r.studentResults);
router.patch('/quizzes/:quizId/publish-results', r.publishResults);
router.patch('/quizzes/:quizId/unpublish-results', r.unpublishResults);
router.post('/quizzes/:quizId/refresh-results', r.refreshResults);
router.get('/quizzes/:quizId/performance', r.quizPerformance);
router.get('/quizzes/:quizId/attempts', r.attemptHistory);

export default router;