import prisma from '../lib/prisma.js';

// Simplified progress: based on assignments submitted + quizzes count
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

    const avgMarks =
      graded.length > 0
        ? graded.reduce((s, g) => s + (g.marks || 0), 0) / graded.length
        : 0;

    const progressPct =
      totalAssignments > 0 ? Math.round((submitted / totalAssignments) * 100) : 0;

    res.json({
      studentId,
      totalAssignments,
      submittedAssignments: submitted,
      totalQuizzes: totalQuizCount,
      gradedAssignments: graded.length,
      averageMarks: Math.round(avgMarks * 100) / 100,
      attendancePercentage: 0, // not tracked yet
      courseCompletionPercentage: progressPct,
    });
  } catch (e) { res.status(500).json({ error: e.message }); }
};