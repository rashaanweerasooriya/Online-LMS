import { Router } from 'express';
import * as n from '../controllers/notificationController.js';

const router = Router();
router.get('/', n.listNotifications);
router.get('/unread/count', n.getUnreadCount);
router.post('/', n.createNotification);
router.patch('/read-all', n.markAllAsRead);
router.patch('/:id/read', n.markAsRead);
router.delete('/:id', n.deleteNotification);

export default router;