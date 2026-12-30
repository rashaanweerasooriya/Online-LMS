const userRepository = require('../repositories/userRepository');
const { hashPassword } = require('../utils/password');
const { getPaginationParams, buildPaginationMeta } = require('../utils/pagination');
const AppError = require('../utils/appError');
const { ROLES, USER_STATUS } = require('../constants/roles');

const VALID_ROLES = Object.values(ROLES);
const VALID_STATUSES = Object.values(USER_STATUS);

const parsePositiveInt = (rawId, label = 'ID') => {
  const parsed = Number.parseInt(rawId, 10);
  if (Number.isNaN(parsed) || parsed < 1 || String(parsed) !== String(rawId).trim()) {
    throw new AppError(`Invalid ${label}.`, 400);
  }
  return parsed;
};

const normalizeOptionalString = (value) => {
  if (value === undefined) return undefined;
  if (value === null) return null;
  const trimmed = String(value).trim();
  return trimmed.length > 0 ? trimmed : null;
};

const userService = {
  async listUsers(query = {}) {
    const { page, limit, skip } = getPaginationParams(query, 10, 100);
    const where = {};

    if (query.search && String(query.search).trim()) {
      const term = String(query.search).trim();
      where.OR = [
        { name: { contains: term } },
        { email: { contains: term } },
        { phone: { contains: term } },
      ];
    }

    if (query.role && String(query.role).toUpperCase() !== 'ALL') {
      const normalizedRole = String(query.role).toUpperCase();
      if (VALID_ROLES.includes(normalizedRole)) {
        where.role = normalizedRole;
      }
    }

    if (query.status && String(query.status).toUpperCase() !== 'ALL') {
      const normalizedStatus = String(query.status).toUpperCase();
      if (VALID_STATUSES.includes(normalizedStatus)) {
        where.status = normalizedStatus;
      }
    }

    if (query.organizationId && String(query.organizationId) !== 'ALL') {
      const orgId = Number.parseInt(query.organizationId, 10);
      if (!Number.isNaN(orgId) && orgId > 0) {
        where.organizationId = orgId;
      }
    }

    const [{ users, total }, summary] = await Promise.all([
      userRepository.findUsers({ where, skip, take: limit }),
      userRepository.getSummaryCounts(),
    ]);

    return {
      users,
      summary,
      pagination: buildPaginationMeta(total, page, limit),
    };
  },

  async getUserById(rawId) {
    const id = parsePositiveInt(rawId, 'user ID');
    const user = await userRepository.findById(id);
    if (!user) {
      throw new AppError('User not found.', 404);
    }
    return { user };
  },

  async createUser(payload) {
    const email = String(payload.email).trim().toLowerCase();
    const existing = await userRepository.findByEmail(email);
    if (existing) {
      throw new AppError('A user with this email address already exists.', 409);
    }

    let organizationId = null;
    if (payload.organizationId !== undefined && payload.organizationId !== null && payload.organizationId !== '') {
      organizationId = Number(payload.organizationId);
      const org = await userRepository.findOrganizationById(organizationId);
      if (!org) {
        throw new AppError('Selected organization was not found.', 404);
      }
    }

    const passwordHash = await hashPassword(payload.password);

    const user = await userRepository.create({
      name: payload.name.trim(),
      email,
      passwordHash,
      role: payload.role ? String(payload.role).toUpperCase() : ROLES.STUDENT,
      status: payload.status ? String(payload.status).toUpperCase() : USER_STATUS.ACTIVE,
      phone: normalizeOptionalString(payload.phone) ?? null,
      avatarUrl: normalizeOptionalString(payload.avatarUrl) ?? null,
      qualification: normalizeOptionalString(payload.qualification) ?? null,
      expertise: normalizeOptionalString(payload.expertise) ?? null,
      emailVerified: payload.emailVerified !== undefined ? Boolean(payload.emailVerified) : true,
      organizationId,
    });

    return { user };
  },

  async updateUser(rawId, payload, currentAdminId) {
    const id = parsePositiveInt(rawId, 'user ID');
    const existingUser = await userRepository.findById(id);
    if (!existingUser) {
      throw new AppError('User not found.', 404);
    }

    const updateData = {};

    if (payload.name !== undefined) {
      updateData.name = payload.name.trim();
    }

    if (payload.email !== undefined) {
      const nextEmail = String(payload.email).trim().toLowerCase();
      if (nextEmail !== existingUser.email) {
        const duplicate = await userRepository.findByEmail(nextEmail);
        if (duplicate) {
          throw new AppError('Another user with this email address already exists.', 409);
        }
        updateData.email = nextEmail;
      }
    }

    if (payload.role !== undefined) {
      const nextRole = String(payload.role).toUpperCase();
      if (id === currentAdminId && nextRole !== ROLES.ADMIN) {
        throw new AppError('You cannot remove your own ADMIN role.', 400);
      }
      updateData.role = nextRole;
    }

    if (payload.status !== undefined) {
      const nextStatus = String(payload.status).toUpperCase();
      if (id === currentAdminId && nextStatus !== USER_STATUS.ACTIVE) {
        throw new AppError('You cannot deactivate or suspend your own account.', 400);
      }
      updateData.status = nextStatus;
    }

    if (payload.organizationId !== undefined) {
      if (payload.organizationId === null || payload.organizationId === '') {
        updateData.organizationId = null;
      } else {
        const orgId = Number(payload.organizationId);
        const org = await userRepository.findOrganizationById(orgId);
        if (!org) {
          throw new AppError('Selected organization was not found.', 404);
        }
        updateData.organizationId = orgId;
      }
    }

    if (payload.phone !== undefined) updateData.phone = normalizeOptionalString(payload.phone);
    if (payload.avatarUrl !== undefined) updateData.avatarUrl = normalizeOptionalString(payload.avatarUrl);
    if (payload.qualification !== undefined) updateData.qualification = normalizeOptionalString(payload.qualification);
    if (payload.expertise !== undefined) updateData.expertise = normalizeOptionalString(payload.expertise);
    if (payload.emailVerified !== undefined) updateData.emailVerified = Boolean(payload.emailVerified);

    if (payload.password && String(payload.password).length >= 8) {
      updateData.passwordHash = await hashPassword(payload.password);
    }

    const user = await userRepository.update(id, updateData);
    return { user };
  },

  async updateUserStatus(rawId, status, currentAdminId) {
    const id = parsePositiveInt(rawId, 'user ID');
    const nextStatus = String(status).toUpperCase();

    if (id === currentAdminId && nextStatus !== USER_STATUS.ACTIVE) {
      throw new AppError('You cannot deactivate or suspend your own account.', 400);
    }

    const existingUser = await userRepository.findById(id);
    if (!existingUser) {
      throw new AppError('User not found.', 404);
    }

    const user = await userRepository.update(id, { status: nextStatus });
    return { user };
  },

  async deleteUser(rawId, currentAdminId) {
    const id = parsePositiveInt(rawId, 'user ID');

    if (id === currentAdminId) {
      throw new AppError('You cannot delete your own administrator account.', 400);
    }

    const existingUser = await userRepository.findById(id);
    if (!existingUser) {
      throw new AppError('User not found.', 404);
    }

    const deleted = await userRepository.delete(id);
    return { deleted };
  },
};

module.exports = userService;