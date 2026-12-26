import prisma from '../lib/prisma.js';

export const startAttempt = async (req, res) => {
  try {
    const quizId = Number(req.params.quizId);
    const { studentId } = req.body;
    if (!studentId) return res.status(401).json({ error: 'studentId required' });

    const quiz = await prisma.quiz.findUnique({
      where: { quizId },
      include: { questions: { include: { options: true }, orderBy: { order: 'asc' } } },
    });
    if (!quiz) return res.status(404).json({ error: 'Quiz not found' });
    if (!quiz.isPublished) return res.status(400).json({ error: 'Quiz not published' });

    // Availability check
    const now = new Date();
    if (quiz.availableFrom && now < quiz.availableFrom) {
      return res.status(400).json({ error: 'Quiz not yet available' });
    }
    if (quiz.availableUntil && now > quiz.availableUntil) {
      return res.status(400).json({ error: 'Quiz availability expired' });
    }

    // Multiple attempts check
    if (!quiz.allowMultipleAttempts) {
      const existing = await prisma.quizAttempt.findFirst({
        where: { quizId, studentId: Number(studentId), status: 'SUBMITTED' },
      });
      if (existing) return res.status(400).json({ error: 'Multiple attempts not allowed' });
    }

    // Check in-progress attempt — resume it instead of creating new
    const inProgress = await prisma.quizAttempt.findFirst({
      where: { quizId, studentId: Number(studentId), status: 'IN_PROGRESS' },
    });
    if (inProgress) {
      return res.json({ attempt: inProgress, quiz, resumed: true });
    }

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
    const attempt = await prisma.quizAttempt.findUnique({ where: { attemptId } });
    if (!attempt) return res.status(404).json({ error: 'Attempt not found' });
    if (attempt.status === 'SUBMITTED') return res.status(400).json({ error: 'Attempt already submitted' });

    await prisma.quizAnswer.deleteMany({ where: { attemptId } });
    const created = await prisma.quizAnswer.createMany({
      data: answers.map(a => ({
        attemptId,
        questionId: Number(a.questionId),
        selectedOptionId: a.selectedOptionId ? Number(a.selectedOptionId) : null,
        textAnswer: a.textAnswer || null,
      })),
    });
    res.json({ saved: created.count });
  } catch (e) { res.status(400).json({ error: e.message }); }
};

export const updateSubmittedAnswer = async (req, res) => {
  try {
    const attemptId = Number(req.params.attemptId);
    const { questionId, selectedOptionId, textAnswer } = req.body;
    const attempt = await prisma.quizAttempt.findUnique({ where: { attemptId } });
    if (!attempt) return res.status(404).json({ error: 'Attempt not found' });
    if (attempt.status === 'SUBMITTED') return res.status(400).json({ error: 'Attempt already submitted' });

    const existing = await prisma.quizAnswer.findFirst({
      where: { attemptId, questionId: Number(questionId) },
    });
    let ans;
    if (existing) {
      ans = await prisma.quizAnswer.update({
        where: { answerId: existing.answerId },
        data: {
          selectedOptionId: selectedOptionId ? Number(selectedOptionId) : null,
          textAnswer: textAnswer || null,
        },
      });
    } else {
      ans = await prisma.quizAnswer.create({
        data: {
          attemptId,
          questionId: Number(questionId),
          selectedOptionId: selectedOptionId ? Number(selectedOptionId) : null,
          textAnswer: textAnswer || null,
        },
      });
    }
    res.json(ans);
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
    if (attempt.status === 'SUBMITTED') return res.status(400).json({ error: 'Already submitted' });

    // Time validation
    const startTime = new Date(attempt.startedAt).getTime();
    const elapsed = (Date.now() - startTime) / 1000;
    const maxSeconds = attempt.quiz.durationMins * 60;
    const timeExceeded = elapsed > maxSeconds;

    // Grade automatic questions
    let autoScore = 0;
    const graded = [];
    for (const q of attempt.quiz.questions) {
      const ans = answers.find(a => Number(a.questionId) === q.questionId);
      const selectedOption = ans?.selectedOptionId ? Number(ans.selectedOptionId) : null;
      const textAnswer = ans?.textAnswer || null;

      if (q.type === "MCQ" || q.type === "TF") {
        const correctOption = q.options.find(o => o.isCorrect);
        const isCorrect = selectedOption === correctOption?.optionId;
        if (isCorrect) autoScore += q.marks;
        graded.push({ questionId: q.questionId, selectedOptionId: selectedOption, isCorrect, marksAwarded: isCorrect ? q.marks : 0 });
      } else {
        // Subjective — needs manual grading
        graded.push({ questionId: q.questionId, selectedOptionId: null, textAnswer, isCorrect: null, marksAwarded: null });
      }
    }

    await prisma.quizAnswer.deleteMany({ where: { attemptId } });
    await prisma.quizAnswer.createMany({
      data: graded.map(g => ({
        attemptId,
        questionId: g.questionId,
        selectedOptionId: g.selectedOptionId,
        textAnswer: g.textAnswer || null,
        isCorrect: g.isCorrect,
        marksAwarded: g.marksAwarded,
      })),
    });

    const hasSubjective = attempt.quiz.questions.some(q => q.type === "SHORT" || q.type === "ESSAY");
    const status = "SUBMITTED";
    const gradingStatus = hasSubjective ? "PENDING" : "COMPLETED";

    const updated = await prisma.quizAttempt.update({
      where: { attemptId },
      data: { submittedAt: new Date(), score: autoScore, status, gradingStatus },
    });
    res.json({
      attempt: updated,
      score: autoScore,
      totalMarks: attempt.totalMarks,
      timeExceeded,
      gradingStatus,
      message: hasSubjective ? "Submitted — awaiting manual grading for subjective questions" : "Auto-graded",
    });
  } catch (e) { res.status(400).json({ error: e.message }); }
};

export const getAttemptResult = async (req, res) => {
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

export const quizAttempts = async (req, res) => {
  try {
    const quizId = Number(req.params.quizId);
    const attempts = await prisma.quizAttempt.findMany({
      where: { quizId, status: 'SUBMITTED' },
      include: { answers: true },
      orderBy: { submittedAt: 'desc' },
    });
    res.json(attempts);
  } catch (e) { res.status(500).json({ error: e.message }); }
};