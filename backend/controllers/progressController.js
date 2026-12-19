import prisma from '../lib/prisma.js';

export const studentProgress = async (req, res) => {
  try {
    const studentId = Number(req.params.id);
    const totalAssignments = await prisma.assignment.count({ where: { isPublished: true } });
    const submitted = await prisma.assignmentSubmission.count({
      where: { studentId, status: { in: ['SUBMITTED', 'GRADED'] } },
    });
    const graded = await prisma.assignmentSubmission.findMany({
      where: { studentId, status: 'GRADED' },
      include: { assignment: true },
    });
    const totalQuizCount = await prisma.quiz.count({ where: { isPublished: true } });
    const avgMarks = graded.length > 0
      ? graded.reduce((s, g) => s + (g.marks || 0), 0) / graded.length
      : 0;
    const progressPct = totalAssignments > 0 ? Math.round((submitted / totalAssignments) * 100) : 0;
    res.json({
      studentId,
      totalAssignments,
      submittedAssignments: submitted,
      totalQuizzes: totalQuizCount,
      gradedAssignments: graded.length,
      averageMarks: Math.round(avgMarks * 100) / 100,
      attendancePercentage: 0,
      courseCompletionPercentage: progressPct,
    });
  } catch (e) { res.status(500).json({ error: e.message }); }
};

export const academicPerformance = async (req, res) => {
  try {
    const studentId = Number(req.params.id);

    // Quiz attempts
    const quizAttempts = await prisma.quizAttempt.findMany({
      where: { studentId, status: 'SUBMITTED' },
      include: { quiz: true },
      orderBy: { submittedAt: 'desc' },
    });
    const quizScores = quizAttempts.map(a => ({
      quizId: a.quizId,
      title: a.quiz.title,
      score: a.score || 0,
      totalMarks: a.totalMarks || 0,
      percentage: a.totalMarks ? Math.round(((a.score || 0) / a.totalMarks) * 100) : 0,
      submittedAt: a.submittedAt,
    }));

    // Assignment marks
    const subs = await prisma.assignmentSubmission.findMany({
      where: { studentId, status: 'GRADED' },
      include: { assignment: true },
      orderBy: { submittedAt: 'desc' },
    });
    const assignmentScores = subs.map(s => ({
      assignmentId: s.assignmentId,
      title: s.assignment.title,
      marks: s.marks || 0,
      maxMarks: s.assignment.maxMarks,
      percentage: s.assignment.maxMarks ? Math.round(((s.marks || 0) / s.assignment.maxMarks) * 100) : 0,
      submittedAt: s.submittedAt,
    }));

    const quizAvg = quizScores.length
      ? Math.round(quizScores.reduce((s, q) => s + q.percentage, 0) / quizScores.length)
      : 0;
    const assignmentAvg = assignmentScores.length
      ? Math.round(assignmentScores.reduce((s, a) => s + a.percentage, 0) / assignmentScores.length)
      : 0;
    const overallAvg = (quizAvg + assignmentAvg) / 2;

    res.json({
      studentId,
      quizScores,
      assignmentScores,
      quizAverage: quizAvg,
      assignmentAverage: assignmentAvg,
      overallAverage: Math.round(overallAvg),
      passStatus: overallAvg >= 50 ? "PASS" : "FAIL",
      grade: overallAvg >= 90 ? "A+" : overallAvg >= 80 ? "A" : overallAvg >= 70 ? "B" : overallAvg >= 60 ? "C" : overallAvg >= 50 ? "D" : "F",
    });
  } catch (e) { res.status(500).json({ error: e.message }); }
};