import { Router } from 'express';
import * as qq from '../controllers/questionController.js';

const router = Router();
router.get('/:id', qq.getQuestion);
router.put('/:id', qq.updateQuestion);
router.delete('/:id', qq.deleteQuestion);
router.post('/reorder', qq.reorderQuestions);

export default router;