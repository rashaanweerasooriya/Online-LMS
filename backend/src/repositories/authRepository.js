const prisma = require('../config/database');

const USER_WITH_ORG_INCLUDE = {
  organization: {
    select: {
      id: true,
      code: true,
      name: true,
    },
  },
};

const authRepository = {
  findUserByEmail(email) {
    return prisma.user.findUnique({
      where: { email },
      include: USER_WITH_ORG_INCLUDE,
    });
  },

  findUserById(id) {
    return prisma.user.findUnique({
      where: { id },
      include: USER_WITH_ORG_INCLUDE,
    });
  },

  findOrganizationByName(name) {
    return prisma.organization.findFirst({
      where: { name },
      select: { id: true },
    });
  },

  createUser(data) {
    return prisma.user.create({
      data,
      include: USER_WITH_ORG_INCLUDE,
    });
  },

  updateUserById(id, data) {
    return prisma.user.update({
      where: { id },
      data,
      include: USER_WITH_ORG_INCLUDE,
    });
  },
};

module.exports = authRepository;