import { Router } from 'express';
import * as p from '../controllers/progressController.js';

const router = Router();
router.get('/:id/progress', p.studentProgress);

export default router;