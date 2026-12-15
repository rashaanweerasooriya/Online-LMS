import { Router } from 'express';
import * as a from '../controllers/assignmentController.js';
import * as s from '../controllers/submissionController.js';
import { upload } from '../lib/upload.js';

const router = Router();
router.get('/', a.listAssignments);
router.post('/', a.createAssignment);
router.get('/:id', a.getAssignment);
router.put('/:id', a.updateAssignment);
router.delete('/:id', a.deleteAssignment);
router.patch('/:id/publish', a.togglePublish);

// Submissions nested (Upload single file with field name "file")
router.get('/:assignmentId/submissions', s.listSubmissions);
router.post('/:assignmentId/submissions', upload.single('file'), s.submit);

export default router;