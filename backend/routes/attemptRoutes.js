import { Router } from 'express';
import * as at from '../controllers/attemptController.js';

const router = Router();
router.post('/quizzes/:quizId/start', at.startAttempt);
router.put('/attempts/:attemptId/save', at.saveAnswers);
router.put('/attempts/:attemptId/answer', at.updateSubmittedAnswer);
router.post('/attempts/:attemptId/submit', at.submitAttempt);
router.get('/attempts/:attemptId/result', at.getAttemptResult);
router.get('/students/:studentId/attempts', at.listAttempts);
router.get('/quizzes/:quizId/attempts', at.quizAttempts);

export default router;