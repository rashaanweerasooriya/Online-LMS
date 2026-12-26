import prisma from '../lib/prisma.js';

// List all subjective answers pending grading for a quiz
export const pendingSubjective = async (req, res) => {
  try {
    const quizId = Number(req.params.quizId);
    const answers = await prisma.quizAnswer.findMany({
      where: {
        attempt: { quizId },
        question: { type: { in: ["SHORT", "ESSAY"] } },
        marksAwarded: null,
      },
      include: {
        attempt: true,
        question: true,
      },
      orderBy: { answerId: 'desc' },
    });
    res.json(answers);
  } catch (e) { res.status(500).json({ error: e.message }); }
};

// List all essay answers
export const essayAnswers = async (req, res) => {
  try {
    const answers = await prisma.quizAnswer.findMany({
      where: {
        question: { type: "ESSAY" },
        textAnswer: { not: null },
      },
      include: { attempt: { include: { quiz: true } }, question: true },
      orderBy: { answerId: 'desc' },
    });
    res.json(answers);
  } catch (e) { res.status(500).json({ error: e.message }); }
};

// List all short answer submissions
export const shortAnswers = async (req, res) => {
  try {
    const answers = await prisma.quizAnswer.findMany({
      where: {
        question: { type: "SHORT" },
        textAnswer: { not: null },
      },
      include: { attempt: { include: { quiz: true } }, question: true },
      orderBy: { answerId: 'desc' },
    });
    res.json(answers);
  } catch (e) { res.status(500).json({ error: e.message }); }
};

// Assign marks + feedback to a single answer
export const gradeAnswer = async (req, res) => {
  try {
    const answerId = Number(req.params.answerId);
    const { marksAwarded, feedback } = req.body;
    if (marksAwarded === undefined) return res.status(400).json({ error: 'marksAwarded required' });

    const answer = await prisma.quizAnswer.findUnique({
      where: { answerId },
      include: { question: true, attempt: true },
    });
    if (!answer) return res.status(404).json({ error: 'Answer not found' });

    if (marksAwarded > answer.question.marks) {
      return res.status(400).json({ error: `Marks cannot exceed ${answer.question.marks}` });
    }

    const updated = await prisma.quizAnswer.update({
      where: { answerId },
      data: { marksAwarded: Number(marksAwarded), feedback: feedback || null, gradedAt: new Date() },
    });

    // Recalculate attempt total score
    await recalculateAttemptScore(answer.attemptId);

    res.json(updated);
  } catch (e) { res.status(400).json({ error: e.message }); }
};

// Update an already-graded answer
export const updateGrade = async (req, res) => {
  try {
    const answerId = Number(req.params.answerId);
    const { marksAwarded, feedback } = req.body;
    const answer = await prisma.quizAnswer.findUnique({
      where: { answerId },
      include: { question: true },
    });
    if (!answer) return res.status(404).json({ error: 'Answer not found' });
    if (marksAwarded > answer.question.marks) {
      return res.status(400).json({ error: `Marks cannot exceed ${answer.question.marks}` });
    }
    const updated = await prisma.quizAnswer.update({
      where: { answerId },
      data: { marksAwarded: Number(marksAwarded), feedback: feedback || null, gradedAt: new Date() },
    });
    await recalculateAttemptScore(answer.attemptId);
    res.json(updated);
  } catch (e) { res.status(400).json({ error: e.message }); }
};

// Helper: recalculate an attempt's total score from its answers
async function recalculateAttemptScore(attemptId) {
  const answers = await prisma.quizAnswer.findMany({ where: { attemptId } });
  const total = answers.reduce((sum, a) => sum + (a.marksAwarded || 0), 0);
  const pending = answers.filter(a => a.marksAwarded === null).length;

  await prisma.quizAttempt.update({
    where: { attemptId },
    data: {
      score: total,
      gradingStatus: pending > 0 ? "PENDING" : "COMPLETED",
    },
  });
}

// Finalize grading for an attempt (marks as completed even if some are 0)
export const finalizeGrading = async (req, res) => {
  try {
    const attemptId = Number(req.params.attemptId);
    const answers = await prisma.quizAnswer.findMany({ where: { attemptId } });
    // Set any null marks to 0
    for (const a of answers) {
      if (a.marksAwarded === null) {
        await prisma.quizAnswer.update({
          where: { answerId: a.answerId },
          data: { marksAwarded: 0, gradedAt: new Date() },
        });
      }
    }
    await recalculateAttemptScore(attemptId);
    const attempt = await prisma.quizAttempt.findUnique({ where: { attemptId } });
    res.json(attempt);
  } catch (e) { res.status(400).json({ error: e.message }); }
};

// Grading status for an attempt
export const gradingStatus = async (req, res) => {
  try {
    const attemptId = Number(req.params.attemptId);
    const attempt = await prisma.quizAttempt.findUnique({
      where: { attemptId },
      include: { answers: true },
    });
    if (!attempt) return res.status(404).json({ error: 'Attempt not found' });
    const total = attempt.answers.length;
    const graded = attempt.answers.filter(a => a.marksAwarded !== null).length;
    const pending = total - graded;
    res.json({ attemptId, total, graded, pending, status: pending === 0 ? "COMPLETED" : "PENDING", attempt });
  } catch (e) { res.status(500).json({ error: e.message }); }
};