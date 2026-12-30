const prisma = require('../config/database');
const { ROLES, USER_STATUS } = require('../constants/roles');

const USER_PUBLIC_SELECT = {
  id: true,
  name: true,
  email: true,
  role: true,
  status: true,
  phone: true,
  avatarUrl: true,
  qualification: true,
  expertise: true,
  emailVerified: true,
  organizationId: true,
  createdAt: true,
  updatedAt: true,
  organization: {
    select: {
      id: true,
      code: true,
      name: true,
    },
  },
  _count: {
    select: {
      instructedCourses: true,
      enrollments: true,
      payments: true,
    },
  },
};

const userRepository = {
  async findUsers({ where, skip, take }) {
    const [users, total] = await Promise.all([
      prisma.user.findMany({
        where,
        skip,
        take,
        orderBy: { createdAt: 'desc' },
        select: USER_PUBLIC_SELECT,
      }),
      prisma.user.count({ where }),
    ]);

    return { users, total };
  },

  async getSummaryCounts() {
    const [total, active, admins, instructors, students, pending, suspended] =
      await Promise.all([
        prisma.user.count(),
        prisma.user.count({ where: { status: USER_STATUS.ACTIVE } }),
        prisma.user.count({ where: { role: ROLES.ADMIN } }),
        prisma.user.count({ where: { role: ROLES.INSTRUCTOR } }),
        prisma.user.count({ where: { role: ROLES.STUDENT } }),
        prisma.user.count({ where: { status: USER_STATUS.PENDING } }),
        prisma.user.count({ where: { status: USER_STATUS.SUSPENDED } }),
      ]);

    return { total, active, admins, instructors, students, pending, suspended };
  },

  findById(id) {
    return prisma.user.findUnique({
      where: { id },
      select: {
        ...USER_PUBLIC_SELECT,
        instructedCourses: {
          take: 10,
          select: { id: true, code: true, title: true, status: true },
        },
        enrollments: {
          take: 10,
          orderBy: { enrolledAt: 'desc' },
          select: {
            id: true,
            enrollmentCode: true,
            status: true,
            progress: true,
            enrolledAt: true,
            course: { select: { id: true, code: true, title: true } },
          },
        },
      },
    });
  },

  findByEmail(email) {
    return prisma.user.findUnique({
      where: { email },
      select: { id: true, email: true },
    });
  },

  findOrganizationById(id) {
    return prisma.organization.findUnique({
      where: { id },
      select: { id: true },
    });
  },

  create(data) {
    return prisma.user.create({
      data,
      select: USER_PUBLIC_SELECT,
    });
  },

  update(id, data) {
    return prisma.user.update({
      where: { id },
      data,
      select: USER_PUBLIC_SELECT,
    });
  },

  delete(id) {
    return prisma.user.delete({
      where: { id },
      select: { id: true, name: true, email: true },
    });
  },
};

module.exports = userRepository;