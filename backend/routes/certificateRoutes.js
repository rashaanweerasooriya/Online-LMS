import { Router } from 'express';
import * as c from '../controllers/certificateController.js';

const router = Router();
router.get('/', c.listCertificates);
router.post('/', c.createCertificate);
router.get('/verify/:code', c.verifyCertificate);
router.get('/:id', c.getCertificate);
router.delete('/:id', c.deleteCertificate);

export default router;