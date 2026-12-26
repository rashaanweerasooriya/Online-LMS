import { Router } from 'express';
import * as g from '../controllers/gradingController.js';

const router = Router();
router.get('/quizzes/:quizId/pending', g.pendingSubjective);
router.get('/answers/essays', g.essayAnswers);
router.get('/answers/short', g.shortAnswers);
router.put('/answers/:answerId/grade', g.gradeAnswer);
router.put('/answers/:answerId/update', g.updateGrade);
router.post('/attempts/:attemptId/finalize', g.finalizeGrading);
router.get('/attempts/:attemptId/status', g.gradingStatus);

export default router;