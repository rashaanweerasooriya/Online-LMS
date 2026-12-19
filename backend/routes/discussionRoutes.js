import { Router } from 'express';
import * as d from '../controllers/discussionController.js';

const router = Router();
router.get('/topics', d.listTopics);
router.post('/topics', d.createTopic);
router.get('/topics/:id', d.getTopic);
router.put('/topics/:id', d.updateTopic);
router.delete('/topics/:id', d.deleteTopic);
router.post('/topics/:id/comments', d.addComment);
router.put('/comments/:commentId', d.updateComment);
router.delete('/comments/:commentId', d.deleteComment);

export default router;