const prisma = require('../config/database');
const { COURSE_STATUS, PAYMENT_STATUS } = require('../constants/roles');

const COURSE_BASE_SELECT = {
  id: true,
  code: true,
  title: true,
  description: true,
  thumbnailUrl: true,
  price: true,
  isFree: true,
  level: true,
  duration: true,
  maxEnrollments: true,
  status: true,
  categoryId: true,
  organizationId: true,
  instructorId: true,
  createdAt: true,
  updatedAt: true,
  category: {
    select: {
      id: true,
      name: true,
      slug: true,
    },
  },
  organization: {
    select: {
      id: true,
      code: true,
      name: true,
    },
  },
  instructor: {
    select: {
      id: true,
      name: true,
      email: true,
      qualification: true,
      expertise: true,
    },
  },
  _count: {
    select: {
      enrollments: true,
      payments: true,
    },
  },
};

const courseRepository = {
  async findCourses({ where, skip, take }) {
    const [courses, total] = await Promise.all([
      prisma.course.findMany({
        where,
        skip,
        take,
        orderBy: { createdAt: 'desc' },
        select: COURSE_BASE_SELECT,
      }),
      prisma.course.count({ where }),
    ]);

    return { courses, total };
  },

  async getSummaryCounts() {
    const [total, published, draft, archived, freeCourses, assignedCourses] =
      await Promise.all([
        prisma.course.count(),
        prisma.course.count({ where: { status: COURSE_STATUS.PUBLISHED } }),
        prisma.course.count({ where: { status: COURSE_STATUS.DRAFT } }),
        prisma.course.count({ where: { status: COURSE_STATUS.ARCHIVED } }),
        prisma.course.count({ where: { isFree: true } }),
        prisma.course.count({ where: { instructorId: { not: null } } }),
      ]);

    return { total, published, draft, archived, freeCourses, assignedCourses };
  },

  async findByIdWithDetails(id) {
    const [course, verifiedRevenueAgg] = await Promise.all([
      prisma.course.findUnique({
        where: { id },
        select: {
          ...COURSE_BASE_SELECT,
          enrollments: {
            take: 15,
            orderBy: { enrolledAt: 'desc' },
            select: {
              id: true,
              enrollmentCode: true,
              status: true,
              progress: true,
              enrolledAt: true,
              student: {
                select: { id: true, name: true, email: true },
              },
            },
          },
        },
      }),
      prisma.payment.aggregate({
        where: {
          courseId: id,
          status: PAYMENT_STATUS.VERIFIED,
        },
        _sum: { amount: true, netSettled: true },
        _count: { id: true },
      }),
    ]);

    if (!course) return null;

    return {
      ...course,
      revenue: {
        verifiedRevenue: Number(verifiedRevenueAgg._sum.amount || 0),
        verifiedNet: Number(verifiedRevenueAgg._sum.netSettled || 0),
        verifiedPaymentsCount: verifiedRevenueAgg._count.id || 0,
      },
    };
  },

  findById(id) {
    return prisma.course.findUnique({
      where: { id },
      select: COURSE_BASE_SELECT,
    });
  },

  findByCode(code) {
    return prisma.course.findUnique({
      where: { code },
      select: { id: true, code: true },
    });
  },

  findCategoryById(id) {
    return prisma.category.findUnique({
      where: { id },
      select: { id: true },
    });
  },

  findOrganizationById(id) {
    return prisma.organization.findUnique({
      where: { id },
      select: { id: true },
    });
  },

  findUserById(id) {
    return prisma.user.findUnique({
      where: { id },
      select: { id: true, name: true, role: true, status: true },
    });
  },

  create(data) {
    return prisma.course.create({
      data,
      select: COURSE_BASE_SELECT,
    });
  },

  update(id, data) {
    return prisma.course.update({
      where: { id },
      data,
      select: COURSE_BASE_SELECT,
    });
  },

  delete(id) {
    return prisma.course.delete({
      where: { id },
      select: { id: true, code: true, title: true },
    });
  },
};

module.exports = courseRepository;