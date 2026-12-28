const prisma = require('../config/database');
const { CATEGORY_STATUS } = require('../constants/roles');

const CATEGORY_BASE_SELECT = {
  id: true,
  name: true,
  slug: true,
  description: true,
  status: true,
  createdAt: true,
  updatedAt: true,
  _count: {
    select: {
      courses: true,
    },
  },
};

const categoryRepository = {
  async findCategories({ where, skip, take }) {
    const [categories, total] = await Promise.all([
      prisma.category.findMany({
        where,
        skip,
        take,
        orderBy: { createdAt: 'desc' },
        select: CATEGORY_BASE_SELECT,
      }),
      prisma.category.count({ where }),
    ]);

    return { categories, total };
  },

  async getSummaryCounts() {
    const [total, active, inactive, categorizedCourses] = await Promise.all([
      prisma.category.count(),
      prisma.category.count({ where: { status: CATEGORY_STATUS.ACTIVE } }),
      prisma.category.count({ where: { status: CATEGORY_STATUS.INACTIVE } }),
      prisma.course.count({ where: { categoryId: { not: null } } }),
    ]);

    return { total, active, inactive, categorizedCourses };
  },

  findByIdWithCourses(id) {
    return prisma.category.findUnique({
      where: { id },
      select: {
        ...CATEGORY_BASE_SELECT,
        courses: {
          orderBy: { createdAt: 'desc' },
          select: {
            id: true,
            code: true,
            title: true,
            price: true,
            status: true,
            organization: {
              select: { id: true, name: true },
            },
            instructor: {
              select: { id: true, name: true },
            },
          },
        },
      },
    });
  },

  findById(id) {
    return prisma.category.findUnique({
      where: { id },
      select: CATEGORY_BASE_SELECT,
    });
  },

  findByName(name) {
    return prisma.category.findUnique({
      where: { name },
      select: { id: true, name: true },
    });
  },

  findBySlug(slug) {
    return prisma.category.findUnique({
      where: { slug },
      select: { id: true, slug: true },
    });
  },

  create(data) {
    return prisma.category.create({
      data,
      select: CATEGORY_BASE_SELECT,
    });
  },

  update(id, data) {
    return prisma.category.update({
      where: { id },
      data,
      select: CATEGORY_BASE_SELECT,
    });
  },

  delete(id) {
    return prisma.category.delete({
      where: { id },
      select: { id: true, name: true, slug: true },
    });
  },
};

module.exports = categoryRepository;