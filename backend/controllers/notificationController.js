import prisma from '../lib/prisma.js';

export const listNotifications = async (req, res) => {
  try {
    const { type } = req.query;
    const where = type && type !== "ALL" ? { type } : {};
    const notifications = await prisma.notification.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      take: 100,
    });
    res.json(notifications);
  } catch (e) { res.status(500).json({ error: e.message }); }
};

export const getUnreadCount = async (req, res) => {
  try {
    const count = await prisma.notification.count({ where: { isRead: false } });
    res.json({ count });
  } catch (e) { res.status(500).json({ error: e.message }); }
};

export const createNotification = async (req, res) => {
  try {
    const { userId, title, message, type } = req.body;
    if (!title) return res.status(400).json({ error: 'Title required' });
    const n = await prisma.notification.create({
      data: {
        userId: Number(userId) || 1,
        title,
        message: message || '',
        type: type || 'GENERAL',
      },
    });
    res.status(201).json(n);
  } catch (e) { res.status(400).json({ error: e.message }); }
};

export const markAsRead = async (req, res) => {
  try {
    const n = await prisma.notification.update({
      where: { notificationId: Number(req.params.id) },
      data: { isRead: true },
    });
    res.json(n);
  } catch (e) { res.status(400).json({ error: e.message }); }
};

export const markAllAsRead = async (req, res) => {
  try {
    await prisma.notification.updateMany({ data: { isRead: true } });
    res.json({ message: 'All marked as read' });
  } catch (e) { res.status(400).json({ error: e.message }); }
};

export const deleteNotification = async (req, res) => {
  try {
    await prisma.notification.delete({ where: { notificationId: Number(req.params.id) } });
    res.json({ message: 'Deleted' });
  } catch (e) { res.status(400).json({ error: e.message }); }
};