import prisma from '../lib/prisma.js';

// Calculate final quiz marks for an attempt
export const finalizeResult = async (req, res) => {
  try {
    const attemptId = Number(req.params.attemptId);
    const attempt = await prisma.quizAttempt.findUnique({
      where: { attemptId },
      include: { answers: true, quiz: true },
    });
    if (!attempt) return res.status(404).json({ error: 'Attempt not found' });

    const totalScore = attempt.answers.reduce((s, a) => s + (a.marksAwarded || 0), 0);
    const updated = await prisma.quizAttempt.update({
      where: { attemptId },
      data: { score: totalScore, status: 'SUBMITTED' },
    });
    res.json(updated);
  } catch (e) { res.status(400).json({ error: e.message }); }
};

// Get individual attempt result with correct/incorrect answers
export const attemptResult = async (req, res) => {
  try {
    const attemptId = Number(req.params.attemptId);
    const attempt = await prisma.quizAttempt.findUnique({
      where: { attemptId },
      include: {
        quiz: { include: { questions: { include: { options: true }, orderBy: { order: 'asc' } } } },
        answers: true,
      },
    });
    if (!attempt) return res.status(404).json({ error: 'Attempt not found' });

    const passThreshold = (attempt.totalMarks || 0) * 0.5;
    const passed = (attempt.score || 0) >= passThreshold;

    const correctCount = attempt.answers.filter(a => a.isCorrect === true).length;
    const incorrectCount = attempt.answers.filter(a => a.isCorrect === false).length;

    res.json({
      attempt,
      passStatus: passed ? "PASS" : "FAIL",
      correctCount,
      incorrectCount,
      passThreshold,
    });
  } catch (e) { res.status(500).json({ error: e.message }); }
};

// All quiz results for a student
export const studentResults = async (req, res) => {
  try {
    const studentId = Number(req.params.studentId);
    const attempts = await prisma.quizAttempt.findMany({
      where: { studentId, status: 'SUBMITTED' },
      include: { quiz: true },
      orderBy: { submittedAt: 'desc' },
    });
    const results = attempts.map(a => {
      const passThreshold = (a.totalMarks || 0) * 0.5;
      return {
        attemptId: a.attemptId,
        quizId: a.quizId,
        quizTitle: a.quiz.title,
        score: a.score,
        totalMarks: a.totalMarks,
        percentage: a.totalMarks ? Math.round((a.score || 0) / a.totalMarks * 100) : 0,
        passStatus: (a.score || 0) >= passThreshold ? "PASS" : "FAIL",
        submittedAt: a.submittedAt,
      };
    });
    res.json(results);
  } catch (e) { res.status(500).json({ error: e.message }); }
};

// Publish quiz results (make them visible to students)
export const publishResults = async (req, res) => {
  try {
    const quizId = Number(req.params.quizId);
    const quiz = await prisma.quiz.update({
      where: { quizId },
      data: { resultsPublished: true },
    });
    res.json(quiz);
  } catch (e) { res.status(400).json({ error: e.message }); }
};

export const unpublishResults = async (req, res) => {
  try {
    const quizId = Number(req.params.quizId);
    const quiz = await prisma.quiz.update({
      where: { quizId },
      data: { resultsPublished: false },
    });
    res.json(quiz);
  } catch (e) { res.status(400).json({ error: e.message }); }
};

// Update published results (recalculate for all)
export const refreshResults = async (req, res) => {
  try {
    const quizId = Number(req.params.quizId);
    const attempts = await prisma.quizAttempt.findMany({ where: { quizId } });
    for (const a of attempts) {
      const answers = await prisma.quizAnswer.findMany({ where: { attemptId: a.attemptId } });
      const total = answers.reduce((s, x) => s + (x.marksAwarded || 0), 0);
      await prisma.quizAttempt.update({
        where: { attemptId: a.attemptId },
        data: { score: total },
      });
    }
    res.json({ message: 'Results refreshed', count: attempts.length });
  } catch (e) { res.status(400).json({ error: e.message }); }
};

// Quiz performance summary
export const quizPerformance = async (req, res) => {
  try {
    const quizId = Number(req.params.quizId);
    const attempts = await prisma.quizAttempt.findMany({
      where: { quizId, status: 'SUBMITTED' },
    });
    if (attempts.length === 0) return res.json({ attempts: 0, averageScore: 0, passRate: 0 });

    const totalScore = attempts.reduce((s, a) => s + (a.score || 0), 0);
    const avgScore = totalScore / attempts.length;
    const passCount = attempts.filter(a => (a.score || 0) >= (a.totalMarks || 0) * 0.5).length;

    const quiz = await prisma.quiz.findUnique({ where: { quizId } });

    res.json({
      quizId,
      quizTitle: quiz?.title,
      attempts: attempts.length,
      averageScore: Math.round(avgScore * 100) / 100,
      totalMarks: quiz?.totalMarks || 0,
      passCount,
      failCount: attempts.length - passCount,
      passRate: Math.round((passCount / attempts.length) * 100),
      highestScore: Math.max(...attempts.map(a => a.score || 0)),
      lowestScore: Math.min(...attempts.map(a => a.score || 0)),
    });
  } catch (e) { res.status(500).json({ error: e.message }); }
};

// Quiz attempt history
export const attemptHistory = async (req, res) => {
  try {
    const quizId = Number(req.params.quizId);
    const attempts = await prisma.quizAttempt.findMany({
      where: { quizId },
      orderBy: { startedAt: 'desc' },
      include: { answers: true },
    });
    res.json(attempts);
  } catch (e) { res.status(500).json({ error: e.message }); }
};