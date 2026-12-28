const crypto = require('crypto');
const organizationRepository = require('../repositories/organizationRepository');
const { getPaginationParams, buildPaginationMeta } = require('../utils/pagination');
const AppError = require('../utils/appError');
const { ORGANIZATION_STATUS } = require('../constants/roles');

const VALID_STATUSES = Object.values(ORGANIZATION_STATUS);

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

const generateOrgCode = (name) => {
  const words = String(name)
    .replace(/[^a-zA-Z0-9\s]/g, '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  const initials =
    words.length >= 2
      ? words.slice(0, 3).map((w) => w[0]).join('').toUpperCase()
      : (words[0] || 'ORG').slice(0, 3).toUpperCase();

  const suffix = crypto.randomInt(10, 100);
  return `ORG-${initials}-${suffix}`;
};

const organizationService = {
  async listOrganizations(query = {}) {
    const { page, limit, skip } = getPaginationParams(query, 10, 100);
    const where = {};

    if (query.search && String(query.search).trim()) {
      const term = String(query.search).trim();
      where.OR = [
        { name: { contains: term } },
        { code: { contains: term } },
        { email: { contains: term } },
        { phone: { contains: term } },
      ];
    }

    if (query.status && String(query.status).toUpperCase() !== 'ALL') {
      const normalizedStatus = String(query.status).toUpperCase();
      if (VALID_STATUSES.includes(normalizedStatus)) {
        where.status = normalizedStatus;
      }
    }

    const [{ organizations, total }, summary] = await Promise.all([
      organizationRepository.findOrganizations({ where, skip, take: limit }),
      organizationRepository.getSummaryCounts(),
    ]);

    return {
      organizations,
      summary,
      pagination: buildPaginationMeta(total, page, limit),
    };
  },

  async getOrganizationById(rawId) {
    const id = parsePositiveInt(rawId, 'organization ID');
    const organization = await organizationRepository.findByIdWithDetails(id);

    if (!organization) {
      throw new AppError('Organization not found.', 404);
    }

    return { organization };
  },

  async createOrganization(payload) {
    const name = payload.name.trim();
    const email = String(payload.email).trim().toLowerCase();

    const existingEmail = await organizationRepository.findByEmail(email);
    if (existingEmail) {
      throw new AppError('An organization with this email address already exists.', 409);
    }

    let code = payload.code && String(payload.code).trim()
      ? String(payload.code).trim().toUpperCase()
      : generateOrgCode(name);

    const existingCode = await organizationRepository.findByCode(code);
    if (existingCode) {
      if (payload.code && String(payload.code).trim()) {
        throw new AppError('An organization with this code already exists.', 409);
      }
      code = `${code}-${crypto.randomInt(100, 999)}`;
    }

    const organization = await organizationRepository.create({
      code,
      name,
      email,
      phone: normalizeOptionalString(payload.phone) ?? null,
      address: normalizeOptionalString(payload.address) ?? null,
      website: normalizeOptionalString(payload.website) ?? null,
      logoUrl: normalizeOptionalString(payload.logoUrl) ?? null,
      status: payload.status
        ? String(payload.status).toUpperCase()
        : ORGANIZATION_STATUS.ACTIVE,
    });

    return { organization };
  },

  async updateOrganization(rawId, payload) {
    const id = parsePositiveInt(rawId, 'organization ID');
    const existing = await organizationRepository.findById(id);

    if (!existing) {
      throw new AppError('Organization not found.', 404);
    }

    const updateData = {};

    if (payload.name !== undefined) {
      updateData.name = payload.name.trim();
    }

    if (payload.email !== undefined) {
      const nextEmail = String(payload.email).trim().toLowerCase();
      if (nextEmail !== existing.email) {
        const duplicateEmail = await organizationRepository.findByEmail(nextEmail);
        if (duplicateEmail) {
          throw new AppError('Another organization with this email address already exists.', 409);
        }
        updateData.email = nextEmail;
      }
    }

    if (payload.code !== undefined) {
      const nextCode = String(payload.code).trim().toUpperCase();
      if (nextCode !== existing.code) {
        const duplicateCode = await organizationRepository.findByCode(nextCode);
        if (duplicateCode) {
          throw new AppError('Another organization with this code already exists.', 409);
        }
        updateData.code = nextCode;
      }
    }

    if (payload.status !== undefined) {
      updateData.status = String(payload.status).toUpperCase();
    }

    if (payload.phone !== undefined) updateData.phone = normalizeOptionalString(payload.phone);
    if (payload.address !== undefined) updateData.address = normalizeOptionalString(payload.address);
    if (payload.website !== undefined) updateData.website = normalizeOptionalString(payload.website);
    if (payload.logoUrl !== undefined) updateData.logoUrl = normalizeOptionalString(payload.logoUrl);

    const organization = await organizationRepository.update(id, updateData);
    return { organization };
  },

  async updateOrganizationStatus(rawId, status) {
    const id = parsePositiveInt(rawId, 'organization ID');
    const existing = await organizationRepository.findById(id);

    if (!existing) {
      throw new AppError('Organization not found.', 404);
    }

    const organization = await organizationRepository.update(id, {
      status: String(status).toUpperCase(),
    });
    return { organization };
  },

  async deleteOrganization(rawId) {
    const id = parsePositiveInt(rawId, 'organization ID');
    const existing = await organizationRepository.findById(id);

    if (!existing) {
      throw new AppError('Organization not found.', 404);
    }

    const deleted = await organizationRepository.delete(id);
    return { deleted };
  },
};

module.exports = organizationService;