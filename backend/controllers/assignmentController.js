import prisma from '../lib/prisma.js';

export const listAssignments = async (req, res) => {
  try {
    const assignments = await prisma.assignment.findMany({
      orderBy: { createdAt: 'desc' },
      include: { _count: { select: { submissions: true } } },
    });
    res.json(assignments);
  } catch (e) { res.status(500).json({ error: e.message }); }
};

export const getAssignment = async (req, res) => {
  try {
    const a = await prisma.assignment.findUnique({
      where: { assignmentId: Number(req.params.id) },
      include: { submissions: true },
    });
    if (!a) return res.status(404).json({ error: 'Assignment not found' });
    res.json(a);
  } catch (e) { res.status(500).json({ error: e.message }); }
};

export const createAssignment = async (req, res) => {
  try {
    const { title, description, instructions, deadline, maxMarks } = req.body;
    if (!title) return res.status(400).json({ error: 'Title required' });
    if (!deadline) return res.status(400).json({ error: 'Deadline required' });
    const a = await prisma.assignment.create({
      data: {
        title,
        description: description || null,
        instructions: instructions || null,
        deadline: new Date(deadline),
        maxMarks: Number(maxMarks) || 100,
      },
    });
    res.status(201).json(a);
  } catch (e) { res.status(400).json({ error: e.message }); }
};

export const updateAssignment = async (req, res) => {
  try {
    const data = { ...req.body };
    if (data.deadline) data.deadline = new Date(data.deadline);
    if (data.maxMarks) data.maxMarks = Number(data.maxMarks);
    if (data.isPublished !== undefined) data.isPublished = Boolean(data.isPublished);
    const a = await prisma.assignment.update({
      where: { assignmentId: Number(req.params.id) },
      data,
    });
    res.json(a);
  } catch (e) { res.status(400).json({ error: e.message }); }
};

export const deleteAssignment = async (req, res) => {
  try {
    await prisma.assignment.delete({
      where: { assignmentId: Number(req.params.id) },
    });
    res.json({ message: 'Assignment deleted' });
  } catch (e) { res.status(400).json({ error: e.message }); }
};

export const togglePublish = async (req, res) => {
  try {
    const id = Number(req.params.id);
    const a = await prisma.assignment.findUnique({ where: { assignmentId: id } });
    if (!a) return res.status(404).json({ error: 'Not found' });
    const updated = await prisma.assignment.update({
      where: { assignmentId: id },
      data: { isPublished: !a.isPublished },
    });
    res.json(updated);
  } catch (e) { res.status(400).json({ error: e.message }); }
};