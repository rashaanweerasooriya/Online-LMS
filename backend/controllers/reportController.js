import prisma from '../lib/prisma.js';

export const dashboardAnalytics = async (req, res) => {
  try {
    const studentCount = await prisma.student.count();
    const quizCount = await prisma.quiz.count();
    const assignmentCount = await prisma.assignment.count();
    const attemptCount = await prisma.quizAttempt.count();
    const submissionCount = await prisma.assignmentSubmission.count();
    const certificateCount = await prisma.certificate.count();
    res.json({ studentCount, quizCount, assignmentCount, attemptCount, submissionCount, certificateCount });
  } catch (e) { res.status(500).json({ error: e.message }); }
};

export const studentPerformanceReport = async (req, res) => {
  try {
    const { from, to, course } = req.query;
    const students = await prisma.student.findMany({
      where: course ? { course: { contains: course } } : {},
    });
    const dateWhere = {};
    if (from) dateWhere.gte = new Date(from);
    if (to) dateWhere.lte = new Date(to + "T23:59:59");

    const rows = [];
    for (const s of students) {
      const quizAttempts = await prisma.quizAttempt.findMany({
        where: {
          studentId: s.studentId,
          status: 'SUBMITTED',
          ...(from || to ? { submittedAt: dateWhere } : {}),
        },
      });
      const subs = await prisma.assignmentSubmission.findMany({
        where: {
          studentId: s.studentId,
          status: 'GRADED',
          ...(from || to ? { submittedAt: dateWhere } : {}),
        },
      });
      const quizAvg = quizAttempts.length
        ? Math.round(quizAttempts.reduce((sum, a) => sum + ((a.score || 0) / (a.totalMarks || 1)) * 100, 0) / quizAttempts.length)
        : 0;
      const subAvg = subs.length
        ? Math.round(subs.reduce((sum, x) => sum + (x.marks || 0), 0) / subs.length)
        : 0;
      rows.push({
        studentId: s.studentId,
        studentName: s.studentName,
        email: s.email,
        course: s.course,
        quizAttempts: quizAttempts.length,
        quizAverage: quizAvg,
        assignmentsSubmitted: subs.length,
        assignmentAverage: subAvg,
      });
    }
    res.json(rows);
  } catch (e) { res.status(500).json({ error: e.message }); }
};

export const quizReport = async (req, res) => {
  try {
    const { from, to } = req.query;
    const dateWhere = {};
    if (from) dateWhere.gte = new Date(from);
    if (to) dateWhere.lte = new Date(to + "T23:59:59");

    const quizzes = await prisma.quiz.findMany({
      where: from || to ? { createdAt: dateWhere } : {},
      include: { _count: { select: { attempts: true, questions: true } } },
    });
    res.json(quizzes.map(q => ({
      quizId: q.quizId,
      title: q.title,
      totalMarks: q.totalMarks,
      durationMins: q.durationMins,
      isPublished: q.isPublished,
      attempts: q._count.attempts,
      questions: q._count.questions,
    })));
  } catch (e) { res.status(500).json({ error: e.message }); }
};

export const assignmentReport = async (req, res) => {
  try {
    const { from, to } = req.query;
    const dateWhere = {};
    if (from) dateWhere.gte = new Date(from);
    if (to) dateWhere.lte = new Date(to + "T23:59:59");

    const assignments = await prisma.assignment.findMany({
      where: from || to ? { createdAt: dateWhere } : {},
      include: { _count: { select: { submissions: true } } },
    });
    res.json(assignments.map(a => ({
      assignmentId: a.assignmentId,
      title: a.title,
      maxMarks: a.maxMarks,
      deadline: a.deadline,
      isPublished: a.isPublished,
      submissions: a._count.submissions,
    })));
  } catch (e) { res.status(500).json({ error: e.message }); }
};

export const enrollmentReport = async (req, res) => {
  try {
    if (prisma.enrollment) {
      const data = await prisma.enrollment.findMany();
      res.json(data);
    } else {
      res.json({ placeholder: true, message: 'Enrollment model not yet in schema. Awaiting Yuwantha BE-17.' });
    }
  } catch (e) { res.status(500).json({ error: e.message }); }
};

export const attendanceReport = async (req, res) => {
  try {
    if (prisma.attendance) {
      const data = await prisma.attendance.findMany();
      res.json(data);
    } else {
      res.json({ placeholder: true, message: 'Attendance model not yet in schema. Awaiting Yuwantha BE-21.' });
    }
  } catch (e) { res.status(500).json({ error: e.message }); }
};

export const paymentReport = async (req, res) => {
  try {
    if (prisma.payment) {
      const data = await prisma.payment.findMany();
      res.json(data);
    } else {
      res.json({ placeholder: true, message: 'Payment model not yet in schema. Awaiting Rashaan BE-11.' });
    }
  } catch (e) { res.status(500).json({ error: e.message }); }
};