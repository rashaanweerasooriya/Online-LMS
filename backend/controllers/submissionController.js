import prisma from '../lib/prisma.js';

export const listSubmissions = async (req, res) => {
  try {
    const subs = await prisma.assignmentSubmission.findMany({
      where: { assignmentId: Number(req.params.assignmentId) },
      orderBy: { submittedAt: 'desc' },
    });
    res.json(subs);
  } catch (e) { res.status(500).json({ error: e.message }); }
};

export const submit = async (req, res) => {
  try {
    const assignmentId = Number(req.params.assignmentId);
    const { studentId, textAnswer } = req.body;
    // If a file was uploaded, multer puts it in req.file
    const fileUrl = req.file ? `/uploads/${req.file.filename}` : null;

    if (!studentId) return res.status(400).json({ error: 'studentId required' });
    const assignment = await prisma.assignment.findUnique({ where: { assignmentId } });
    if (!assignment) return res.status(404).json({ error: 'Assignment not found' });

    const existing = await prisma.assignmentSubmission.findFirst({
      where: { assignmentId, studentId: Number(studentId) },
    });

    let sub;
    if (existing) {
      sub = await prisma.assignmentSubmission.update({
        where: { submissionId: existing.submissionId },
        data: { textAnswer, fileUrl, submittedAt: new Date(), status: 'SUBMITTED' },
      });
    } else {
      sub = await prisma.assignmentSubmission.create({
        data: {
          assignmentId,
          studentId: Number(studentId),
          textAnswer: textAnswer || null,
          fileUrl,
        },
      });
    }
    res.status(201).json(sub);
  } catch (e) { res.status(400).json({ error: e.message }); }
};

export const evaluate = async (req, res) => {
  try {
    const { marks, feedback } = req.body;
    const sub = await prisma.assignmentSubmission.update({
      where: { submissionId: Number(req.params.id) },
      data: {
        marks: marks !== undefined ? Number(marks) : undefined,
        feedback: feedback || null,
        status: 'GRADED',
      },
    });
    res.json(sub);
  } catch (e) { res.status(400).json({ error: e.message }); }
};

export const studentSubmissions = async (req, res) => {
  try {
    const subs = await prisma.assignmentSubmission.findMany({
      where: { studentId: Number(req.params.studentId) },
      include: { assignment: true },
      orderBy: { submittedAt: 'desc' },
    });
    res.json(subs);
  } catch (e) { res.status(500).json({ error: e.message }); }
};