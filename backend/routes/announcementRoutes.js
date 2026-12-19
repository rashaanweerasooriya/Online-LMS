import { Router } from 'express';
import * as a from '../controllers/announcementController.js';

const router = Router();
router.get('/', a.listAnnouncements);
router.post('/', a.createAnnouncement);
router.get('/:id', a.getAnnouncement);
router.put('/:id', a.updateAnnouncement);
router.delete('/:id', a.deleteAnnouncement);
router.patch('/:id/publish', a.togglePublish);

export default router;