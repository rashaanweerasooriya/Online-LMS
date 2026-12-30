const prisma = require('../config/database');
const { ORGANIZATION_STATUS, PAYMENT_STATUS } = require('../constants/roles');

const ORG_BASE_SELECT = {
  id: true,
  code: true,
  name: true,
  email: true,
  phone: true,
  address: true,
  website: true,
  logoUrl: true,
  status: true,
  createdAt: true,
  updatedAt: true,
  _count: {
    select: {
      users: true,
      courses: true,
      payments: true,
    },
  },
};

const organizationRepository = {
  async findOrganizations({ where, skip, take }) {
    const [organizations, total] = await Promise.all([
      prisma.organization.findMany({
        where,
        skip,
        take,
        orderBy: { createdAt: 'desc' },
        select: ORG_BASE_SELECT,
      }),
      prisma.organization.count({ where }),
    ]);

    return { organizations, total };
  },

  async getSummaryCounts() {
    const [total, active, inactive, pending] = await Promise.all([
      prisma.organization.count(),
      prisma.organization.count({ where: { status: ORGANIZATION_STATUS.ACTIVE } }),
      prisma.organization.count({ where: { status: ORGANIZATION_STATUS.INACTIVE } }),
      prisma.organization.count({ where: { status: ORGANIZATION_STATUS.PENDING } }),
    ]);

    return { total, active, inactive, pending };
  },

  async findByIdWithDetails(id) {
    const [organization, verifiedRevenueAgg] = await Promise.all([
      prisma.organization.findUnique({
        where: { id },
        select: {
          ...ORG_BASE_SELECT,
          users: {
            take: 15,
            orderBy: { createdAt: 'desc' },
            select: {
              id: true,
              name: true,
              email: true,
              role: true,
              status: true,
            },
          },
          courses: {
            take: 15,
            orderBy: { createdAt: 'desc' },
            select: {
              id: true,
              code: true,
              title: true,
              price: true,
              status: true,
              instructor: {
                select: { id: true, name: true },
              },
            },
          },
        },
      }),
      prisma.payment.aggregate({
        where: {
          organizationId: id,
          status: PAYMENT_STATUS.VERIFIED,
        },
        _sum: { amount: true, netSettled: true },
        _count: { id: true },
      }),
    ]);

    if (!organization) return null;

    return {
      ...organization,
      revenue: {
        verifiedRevenue: Number(verifiedRevenueAgg._sum.amount || 0),
        verifiedNet: Number(verifiedRevenueAgg._sum.netSettled || 0),
        verifiedPaymentsCount: verifiedRevenueAgg._count.id || 0,
      },
    };
  },

  findById(id) {
    return prisma.organization.findUnique({
      where: { id },
      select: ORG_BASE_SELECT,
    });
  },

  findByEmail(email) {
    return prisma.organization.findUnique({
      where: { email },
      select: { id: true, email: true },
    });
  },

  findByCode(code) {
    return prisma.organization.findUnique({
      where: { code },
      select: { id: true, code: true },
    });
  },

  create(data) {
    return prisma.organization.create({
      data,
      select: ORG_BASE_SELECT,
    });
  },

  update(id, data) {
    return prisma.organization.update({
      where: { id },
      data,
      select: ORG_BASE_SELECT,
    });
  },

  delete(id) {
    return prisma.organization.delete({
      where: { id },
      select: { id: true, code: true, name: true },
    });
  },
};

module.exports = organizationRepository;