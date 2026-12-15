import { Router } from 'express';
import * as qq from '../controllers/questionController.js';

const router = Router();
router.put('/:id', qq.updateQuestion);
router.delete('/:id', qq.deleteQuestion);

export default router;