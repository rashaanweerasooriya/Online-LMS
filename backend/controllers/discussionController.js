import prisma from '../lib/prisma.js';

export const listTopics = async (req, res) => {
  try {
    const { search, courseId } = req.query;
    const where = {};
    if (courseId) where.courseId = Number(courseId);
    if (search) {
      where.OR = [
        { title: { contains: search } },
        { content: { contains: search } },
      ];
    }
    const topics = await prisma.discussionTopic.findMany({
      where,
      include: { _count: { select: { comments: true } } },
      orderBy: { createdAt: 'desc' },
    });
    res.json(topics);
  } catch (e) { res.status(500).json({ error: e.message }); }
};

export const getTopic = async (req, res) => {
  try {
    const topic = await prisma.discussionTopic.findUnique({
      where: { topicId: Number(req.params.id) },
      include: { comments: { orderBy: { createdAt: 'asc' } } },
    });
    if (!topic) return res.status(404).json({ error: 'Topic not found' });
    res.json(topic);
  } catch (e) { res.status(500).json({ error: e.message }); }
};

export const createTopic = async (req, res) => {
  try {
    const { title, content, courseId, authorId, authorName } = req.body;
    if (!title) return res.status(400).json({ error: 'Title required' });
    const topic = await prisma.discussionTopic.create({
      data: {
        title,
        content: content || '',
        courseId: courseId ? Number(courseId) : null,
        authorId: Number(authorId) || 1,
        authorName: authorName || 'User',
      },
    });
    res.status(201).json(topic);
  } catch (e) { res.status(400).json({ error: e.message }); }
};

export const updateTopic = async (req, res) => {
  try {
    const { title, content } = req.body;
    const topic = await prisma.discussionTopic.update({
      where: { topicId: Number(req.params.id) },
      data: { title, content },
    });
    res.json(topic);
  } catch (e) { res.status(400).json({ error: e.message }); }
};

export const deleteTopic = async (req, res) => {
  try {
    await prisma.discussionTopic.delete({ where: { topicId: Number(req.params.id) } });
    res.json({ message: 'Deleted' });
  } catch (e) { res.status(400).json({ error: e.message }); }
};

export const addComment = async (req, res) => {
  try {
    const topicId = Number(req.params.id);
    const { content, authorId, authorName } = req.body;
    if (!content) return res.status(400).json({ error: 'Content required' });
    const comment = await prisma.discussionComment.create({
      data: {
        topicId,
        content,
        authorId: Number(authorId) || 1,
        authorName: authorName || 'User',
      },
    });
    res.status(201).json(comment);
  } catch (e) { res.status(400).json({ error: e.message }); }
};

export const updateComment = async (req, res) => {
  try {
    const comment = await prisma.discussionComment.update({
      where: { commentId: Number(req.params.commentId) },
      data: { content: req.body.content },
    });
    res.json(comment);
  } catch (e) { res.status(400).json({ error: e.message }); }
};

export const deleteComment = async (req, res) => {
  try {
    await prisma.discussionComment.delete({ where: { commentId: Number(req.params.commentId) } });
    res.json({ message: 'Deleted' });
  } catch (e) { res.status(400).json({ error: e.message }); }
};