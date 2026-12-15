import prisma from '../lib/prisma.js';

export const listQuizzes = async (req, res) => {
  try {
    const quizzes = await prisma.quiz.findMany({
      orderBy: { createdAt: 'desc' },
      include: { _count: { select: { questions: true } } },
    });
    res.json(quizzes);
  } catch (e) { res.status(500).json({ error: e.message }); }
};

export const getQuiz = async (req, res) => {
  try {
    const quiz = await prisma.quiz.findUnique({
      where: { quizId: Number(req.params.id) },
      include: { questions: { include: { options: true }, orderBy: { order: 'asc' } } },
    });
    if (!quiz) return res.status(404).json({ error: 'Quiz not found' });
    res.json(quiz);
  } catch (e) { res.status(500).json({ error: e.message }); }
};

export const createQuiz = async (req, res) => {
  try {
    const { title, description, instructions, durationMins, totalMarks } = req.body;
    if (!title) return res.status(400).json({ error: 'Title is required' });
    const quiz = await prisma.quiz.create({
      data: {
        title,
        description: description || null,
        instructions: instructions || null,
        durationMins: Number(durationMins) || 30,
        totalMarks: Number(totalMarks) || 0,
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
    if (data.isPublished !== undefined) data.isPublished = Boolean(data.isPublished);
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