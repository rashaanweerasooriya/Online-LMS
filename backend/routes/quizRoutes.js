import { Router } from 'express';
import * as q from '../controllers/quizController.js';
import * as qq from '../controllers/questionController.js';

const router = Router();
router.get('/', q.listQuizzes);
router.post('/', q.createQuiz);
router.get('/course/:courseId', q.quizzesByCourse);
router.get('/:id', q.getQuiz);
router.put('/:id', q.updateQuiz);
router.delete('/:id', q.deleteQuiz);
router.patch('/:id/publish', q.togglePublish);

// Questions nested under quiz
router.get('/:quizId/questions', qq.listQuestions);
router.post('/:quizId/questions', qq.createQuestion);

export default router;