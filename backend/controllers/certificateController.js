import prisma from '../lib/prisma.js';

export const listCertificates = async (req, res) => {
  try {
    const certs = await prisma.certificate.findMany({
      orderBy: { issuedAt: 'desc' },
    });
    res.json(certs);
  } catch (e) { res.status(500).json({ error: e.message }); }
};

export const getCertificate = async (req, res) => {
  try {
    const c = await prisma.certificate.findUnique({
      where: { certificateId: Number(req.params.id) },
    });
    if (!c) return res.status(404).json({ error: 'Certificate not found' });
    res.json(c);
  } catch (e) { res.status(500).json({ error: e.message }); }
};

export const verifyCertificate = async (req, res) => {
  try {
    const c = await prisma.certificate.findUnique({
      where: { certificateCode: req.params.code },
    });
    if (!c) return res.json({ valid: false, message: 'Certificate not found' });
    res.json({ valid: true, certificate: c });
  } catch (e) { res.status(500).json({ error: e.message }); }
};

export const createCertificate = async (req, res) => {
  try {
    const { studentId, studentName, courseName, grade, totalMarks } = req.body;
    if (!studentName || !courseName) return res.status(400).json({ error: 'Missing fields' });
    const code = 'CERT-' + Date.now().toString(36).toUpperCase() + '-' + Math.random().toString(36).slice(2, 6).toUpperCase();
    const c = await prisma.certificate.create({
      data: {
        certificateCode: code,
        studentId: Number(studentId) || 1,
        studentName,
        courseName,
        grade: grade || null,
        totalMarks: totalMarks ? Number(totalMarks) : null,
      },
    });
    res.status(201).json(c);
  } catch (e) { res.status(400).json({ error: e.message }); }
};

export const deleteCertificate = async (req, res) => {
  try {
    await prisma.certificate.delete({ where: { certificateId: Number(req.params.id) } });
    res.json({ message: 'Deleted' });
  } catch (e) { res.status(400).json({ error: e.message }); }
};