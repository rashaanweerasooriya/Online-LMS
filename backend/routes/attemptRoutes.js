import { Router } from 'express';
import * as at from '../controllers/attemptController.js';

const router = Router();
router.post('/quizzes/:quizId/start', at.startAttempt);
router.put('/attempts/:attemptId/save', at.saveAnswers);
router.post('/attempts/:attemptId/submit', at.submitAttempt);
router.get('/attempts/:attemptId/result', at.getAttemptResult);
router.get('/students/:studentId/attempts', at.listAttempts);

export default router;