import { Router } from 'express';
import * as s from '../controllers/submissionController.js';

const router = Router();
router.put('/:id/evaluate', s.evaluate);
router.get('/student/:studentId', s.studentSubmissions);

export default router;