import prisma from '../lib/prisma.js';

export const listAnnouncements = async (req, res) => {
  try {
    const { courseId, published } = req.query;
    const where = {};
    if (courseId) where.courseId = Number(courseId);
    if (published === "true") where.isPublished = true;
    if (published === "false") where.isPublished = false;
    const items = await prisma.announcement.findMany({
      where,
      orderBy: { createdAt: 'desc' },
    });
    res.json(items);
  } catch (e) { res.status(500).json({ error: e.message }); }
};

export const getAnnouncement = async (req, res) => {
  try {
    const a = await prisma.announcement.findUnique({
      where: { announcementId: Number(req.params.id) },
    });
    if (!a) return res.status(404).json({ error: 'Announcement not found' });
    res.json(a);
  } catch (e) { res.status(500).json({ error: e.message }); }
};

export const createAnnouncement = async (req, res) => {
  try {
    const { title, message, courseId, scheduledAt } = req.body;
    if (!title) return res.status(400).json({ error: 'Title required' });
    const a = await prisma.announcement.create({
      data: {
        title,
        message: message || '',
        courseId: courseId ? Number(courseId) : null,
        scheduledAt: scheduledAt ? new Date(scheduledAt) : null,
      },
    });
    res.status(201).json(a);
  } catch (e) { res.status(400).json({ error: e.message }); }
};

export const updateAnnouncement = async (req, res) => {
  try {
    const id = Number(req.params.id);
    const data = { ...req.body };
    if (data.courseId !== undefined) data.courseId = data.courseId ? Number(data.courseId) : null;
    if (data.scheduledAt) data.scheduledAt = new Date(data.scheduledAt);
    if (data.isPublished !== undefined) {
      data.isPublished = Boolean(data.isPublished);
      data.publishedAt = data.isPublished ? new Date() : null;
    }
    const a = await prisma.announcement.update({ where: { announcementId: id }, data });
    res.json(a);
  } catch (e) { res.status(400).json({ error: e.message }); }
};

export const deleteAnnouncement = async (req, res) => {
  try {
    await prisma.announcement.delete({ where: { announcementId: Number(req.params.id) } });
    res.json({ message: 'Deleted' });
  } catch (e) { res.status(400).json({ error: e.message }); }
};

export const togglePublish = async (req, res) => {
  try {
    const id = Number(req.params.id);
    const existing = await prisma.announcement.findUnique({ where: { announcementId: id } });
    if (!existing) return res.status(404).json({ error: 'Not found' });
    const updated = await prisma.announcement.update({
      where: { announcementId: id },
      data: {
        isPublished: !existing.isPublished,
        publishedAt: !existing.isPublished ? new Date() : null,
      },
    });
    res.json(updated);
  } catch (e) { res.status(400).json({ error: e.message }); }
};