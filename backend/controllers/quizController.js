import prisma from '../lib/prisma.js';

export const listQuizzes = async (req, res) => {
  try {
    const { courseId, published } = req.query;
    const where = {};
    if (courseId) where.courseId = Number(courseId);
    if (published === "true") where.isPublished = true;
    if (published === "false") where.isPublished = false;
    const quizzes = await prisma.quiz.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: { _count: { select: { questions: true, attempts: true } } },
    });
    res.json(quizzes);
  } catch (e) { res.status(500).json({ error: e.message }); }
};

export const getQuiz = async (req, res) => {
  try {
    const quiz = await prisma.quiz.findUnique({
      where: { quizId: Number(req.params.id) },
      include: {
        questions: {
          include: { options: true },
          orderBy: { order: 'asc' },
        },
        _count: { select: { attempts: true } },
      },
    });
    if (!quiz) return res.status(404).json({ error: 'Quiz not found' });
    res.json(quiz);
  } catch (e) { res.status(500).json({ error: e.message }); }
};

export const createQuiz = async (req, res) => {
  try {
    const { title, description, instructions, durationMins, totalMarks, courseId, availableFrom, availableUntil, allowMultipleAttempts } = req.body;
    if (!title) return res.status(400).json({ error: 'Title is required' });
    const quiz = await prisma.quiz.create({
      data: {
        title,
        description: description || null,
        instructions: instructions || null,
        durationMins: Number(durationMins) || 30,
        totalMarks: Number(totalMarks) || 0,
        courseId: courseId ? Number(courseId) : null,
        availableFrom: availableFrom ? new Date(availableFrom) : null,
        availableUntil: availableUntil ? new Date(availableUntil) : null,
        allowMultipleAttempts: Boolean(allowMultipleAttempts),
      },
    });
    res.status(201).json(quiz);
  } catch (e) { res.status(400).json({ error: e.message }); }
};

export const updateQuiz = async (req, res) => {
  try {
    const id = Number(req.params.id);
    const data = { ...req.body };
    if (data.durationMins) data.durationMins = Number(data.durationMins);
    if (data.totalMarks) data.totalMarks = Number(data.totalMarks);
    if (data.courseId !== undefined) data.courseId = data.courseId ? Number(data.courseId) : null;
    if (data.isPublished !== undefined) data.isPublished = Boolean(data.isPublished);
    if (data.resultsPublished !== undefined) data.resultsPublished = Boolean(data.resultsPublished);
    if (data.allowMultipleAttempts !== undefined) data.allowMultipleAttempts = Boolean(data.allowMultipleAttempts);
    if (data.availableFrom) data.availableFrom = new Date(data.availableFrom);
    if (data.availableUntil) data.availableUntil = new Date(data.availableUntil);
    const quiz = await prisma.quiz.update({ where: { quizId: id }, data });
    res.json(quiz);
  } catch (e) { res.status(400).json({ error: e.message }); }
};

export const deleteQuiz = async (req, res) => {
  try {
    await prisma.quiz.delete({ where: { quizId: Number(req.params.id) } });
    res.json({ message: 'Quiz deleted' });
  } catch (e) { res.status(400).json({ error: e.message }); }
};

export const togglePublish = async (req, res) => {
  try {
    const id = Number(req.params.id);
    const quiz = await prisma.quiz.findUnique({ where: { quizId: id } });
    if (!quiz) return res.status(404).json({ error: 'Quiz not found' });
    const updated = await prisma.quiz.update({
      where: { quizId: id },
      data: { isPublished: !quiz.isPublished },
    });
    res.json(updated);
  } catch (e) { res.status(400).json({ error: e.message }); }
};

// BE-23: Retrieve quizzes by course
export const quizzesByCourse = async (req, res) => {
  try {
    const courseId = Number(req.params.courseId);
    const quizzes = await prisma.quiz.findMany({
      where: { courseId, isPublished: true },
      include: { _count: { select: { questions: true, attempts: true } } },
      orderBy: { createdAt: 'desc' },
    });
    res.json(quizzes);
  } catch (e) { res.status(500).json({ error: e.message }); }
};