import prisma from '../lib/prisma.js';

export const listQuestions = async (req, res) => {
  try {
    const questions = await prisma.question.findMany({
      where: { quizId: Number(req.params.quizId) },
      include: { options: true },
      orderBy: { order: 'asc' },
    });
    res.json(questions);
  } catch (e) { res.status(500).json({ error: e.message }); }
};

export const createQuestion = async (req, res) => {
  try {
    const quizId = Number(req.params.quizId);
    const { questionText, type, marks, options } = req.body;
    if (!questionText) return res.status(400).json({ error: 'Question text is required' });

    const count = await prisma.question.count({ where: { quizId } });

    const question = await prisma.question.create({
      data: {
        quizId,
        questionText,
        type: type || 'MCQ',
        marks: Number(marks) || 1,
        order: count,
        options: {
          create: (options || []).map((o) => ({
            optionText: o.optionText,
            isCorrect: Boolean(o.isCorrect),
          })),
        },
      },
      include: { options: true },
    });
    res.status(201).json(question);
  } catch (e) { res.status(400).json({ error: e.message }); }
};

export const updateQuestion = async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { questionText, type, marks, options } = req.body;

    await prisma.question.update({
      where: { questionId: id },
      data: {
        questionText,
        type,
        marks: marks ? Number(marks) : undefined,
      },
    });

    if (Array.isArray(options)) {
      await prisma.quizOption.deleteMany({ where: { questionId: id } });
      await prisma.quizOption.createMany({
        data: options.map((o) => ({
          questionId: id,
          optionText: o.optionText,
          isCorrect: Boolean(o.isCorrect),
        })),
      });
    }

    const updated = await prisma.question.findUnique({
      where: { questionId: id },
      include: { options: true },
    });
    res.json(updated);
  } catch (e) { res.status(400).json({ error: e.message }); }
};

export const deleteQuestion = async (req, res) => {
  try {
    await prisma.question.delete({ where: { questionId: Number(req.params.id) } });
    res.json({ message: 'Question deleted' });
  } catch (e) { res.status(400).json({ error: e.message }); }
};