import prisma from '../lib/prisma.js';

export const createStudent = async (req, res) => {
  try {
    const { studentName, email, course } = req.body;
    const student = await prisma.student.create({
      data: { studentName, email, course },
    });
    res.status(201).json(student);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

export const getStudents = async (req, res) => {
  try {
    const students = await prisma.student.findMany({
      orderBy: { studentId: 'asc' },
    });
    res.json(students);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const getStudentById = async (req, res) => {
  try {
    const student = await prisma.student.findUnique({
      where: { studentId: Number(req.params.id) },
    });
    if (!student) return res.status(404).json({ error: 'Student not found' });
    res.json(student);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const updateStudent = async (req, res) => {
  try {
    const student = await prisma.student.update({
      where: { studentId: Number(req.params.id) },
      data: req.body,
    });
    res.json(student);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

export const deleteStudent = async (req, res) => {
  try {
    await prisma.student.delete({
      where: { studentId: Number(req.params.id) },
    });
    res.json({ message: 'Student deleted successfully' });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};