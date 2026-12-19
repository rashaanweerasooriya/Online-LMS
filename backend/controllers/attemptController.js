import prisma from '../lib/prisma.js';

export const startAttempt = async (req, res) => {
  try {
    const quizId = Number(req.params.quizId);
    const { studentId } = req.body;
    const quiz = await prisma.quiz.findUnique({
      where: { quizId },
      include: { questions: { include: { options: true } } },
    });
    if (!quiz) return res.status(404).json({ error: 'Quiz not found' });
    if (!quiz.isPublished) return res.status(400).json({ error: 'Quiz not published' });
    const attempt = await prisma.quizAttempt.create({
      data: { quizId, studentId: Number(studentId), totalMarks: quiz.totalMarks, status: 'IN_PROGRESS' },
    });
    res.status(201).json({ attempt, quiz });
  } catch (e) { res.status(400).json({ error: e.message }); }
};

export const saveAnswers = async (req, res) => {
  try {
    const attemptId = Number(req.params.attemptId);
    const { answers } = req.body;
    await prisma.quizAnswer.deleteMany({ where: { attemptId } });
    const created = await prisma.quizAnswer.createMany({
      data: answers.map(a => ({ attemptId, questionId: Number(a.questionId), selectedOptionId: a.selectedOptionId ? Number(a.selectedOptionId) : null })),
    });
    res.json({ saved: created.count });
  } catch (e) { res.status(400).json({ error: e.message }); }
};

export const submitAttempt = async (req, res) => {
  try {
    const attemptId = Number(req.params.attemptId);
    const { answers } = req.body;
    const attempt = await prisma.quizAttempt.findUnique({
      where: { attemptId },
      include: { quiz: { include: { questions: { include: { options: true } } } } },
    });
    if (!attempt) return res.status(404).json({ error: 'Attempt not found' });
    let score = 0;
    const graded = [];
    for (const q of attempt.quiz.questions) {
      const ans = answers.find(a => Number(a.questionId) === q.questionId);
      const selectedOption = ans?.selectedOptionId ? Number(ans.selectedOptionId) : null;
      const correctOption = q.options.find(o => o.isCorrect);
      const isCorrect = selectedOption === correctOption?.optionId;
      if (isCorrect) score += q.marks;
      graded.push({ questionId: q.questionId, selectedOptionId: selectedOption, isCorrect });
    }
    await prisma.quizAnswer.deleteMany({ where: { attemptId } });
    await prisma.quizAnswer.createMany({
      data: graded.map(g => ({ attemptId, questionId: g.questionId, selectedOptionId: g.selectedOptionId, isCorrect: g.isCorrect })),
    });
    const updated = await prisma.quizAttempt.update({
      where: { attemptId },
      data: { submittedAt: new Date(), score, status: 'SUBMITTED' },
    });
    res.json({ attempt: updated, score, totalMarks: attempt.totalMarks });
  } catch (e) { res.status(400).json({ error: e.message }); }
};

export const getAttemptResult = async (req, res) => {
  try {
    const attemptId = Number(req.params.attemptId);
    const attempt = await prisma.quizAttempt.findUnique({
      where: { attemptId },
      include: { quiz: { include: { questions: { include: { options: true }, orderBy: { order: 'asc' } } } }, answers: true },
    });
    if (!attempt) return res.status(404).json({ error: 'Attempt not found' });
    res.json(attempt);
  } catch (e) { res.status(500).json({ error: e.message }); }
};

export const listAttempts = async (req, res) => {
  try {
    const studentId = Number(req.params.studentId);
    const attempts = await prisma.quizAttempt.findMany({
      where: { studentId, status: 'SUBMITTED' },
      include: { quiz: true },
      orderBy: { submittedAt: 'desc' },
    });
    res.json(attempts);
  } catch (e) { res.status(500).json({ error: e.message }); }
};