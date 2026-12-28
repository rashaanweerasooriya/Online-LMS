const categoryRepository = require('../repositories/categoryRepository');
const { getPaginationParams, buildPaginationMeta } = require('../utils/pagination');
const AppError = require('../utils/appError');
const { CATEGORY_STATUS } = require('../constants/roles');

const VALID_STATUSES = Object.values(CATEGORY_STATUS);

const parsePositiveInt = (rawId, label = 'ID') => {
  const parsed = Number.parseInt(rawId, 10);
  if (Number.isNaN(parsed) || parsed < 1 || String(parsed) !== String(rawId).trim()) {
    throw new AppError(`Invalid ${label}.`, 400);
  }
  return parsed;
};

const slugify = (text) => {
  return String(text)
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
};

const normalizeOptionalString = (value) => {
  if (value === undefined) return undefined;
  if (value === null) return null;
  const trimmed = String(value).trim();
  return trimmed.length > 0 ? trimmed : null;
};

const categoryService = {
  async listCategories(query = {}) {
    const { page, limit, skip } = getPaginationParams(query, 10, 100);
    const where = {};

    if (query.search && String(query.search).trim()) {
      const term = String(query.search).trim();
      where.OR = [
        { name: { contains: term } },
        { slug: { contains: term } },
        { description: { contains: term } },
      ];
    }

    if (query.status && String(query.status).toUpperCase() !== 'ALL') {
      const normalizedStatus = String(query.status).toUpperCase();
      if (VALID_STATUSES.includes(normalizedStatus)) {
        where.status = normalizedStatus;
      }
    }

    const [{ categories, total }, summary] = await Promise.all([
      categoryRepository.findCategories({ where, skip, take: limit }),
      categoryRepository.getSummaryCounts(),
    ]);

    return {
      categories,
      summary,
      pagination: buildPaginationMeta(total, page, limit),
    };
  },

  async getCategoryById(rawId) {
    const id = parsePositiveInt(rawId, 'category ID');
    const category = await categoryRepository.findByIdWithCourses(id);

    if (!category) {
      throw new AppError('Category not found.', 404);
    }

    return { category };
  },

  async createCategory(payload) {
    const name = payload.name.trim();
    const existingName = await categoryRepository.findByName(name);
    if (existingName) {
      throw new AppError('A category with this name already exists.', 409);
    }

    const baseSlug =
      payload.slug && String(payload.slug).trim()
        ? slugify(payload.slug)
        : slugify(name);

    if (!baseSlug) {
      throw new AppError('Unable to generate a valid slug from category name.', 400);
    }

    let slug = baseSlug;
    const existingSlug = await categoryRepository.findBySlug(slug);
    if (existingSlug) {
      if (payload.slug && String(payload.slug).trim()) {
        throw new AppError('A category with this slug already exists.', 409);
      }
      slug = `${baseSlug}-${Date.now().toString().slice(-4)}`;
    }

    const category = await categoryRepository.create({
      name,
      slug,
      description: normalizeOptionalString(payload.description) ?? null,
      status: payload.status
        ? String(payload.status).toUpperCase()
        : CATEGORY_STATUS.ACTIVE,
    });

    return { category };
  },

  async updateCategory(rawId, payload) {
    const id = parsePositiveInt(rawId, 'category ID');
    const existing = await categoryRepository.findById(id);

    if (!existing) {
      throw new AppError('Category not found.', 404);
    }

    const updateData = {};

    if (payload.name !== undefined) {
      const nextName = payload.name.trim();
      if (nextName !== existing.name) {
        const duplicateName = await categoryRepository.findByName(nextName);
        if (duplicateName) {
          throw new AppError('Another category with this name already exists.', 409);
        }
        updateData.name = nextName;
      }
    }

    if (payload.slug !== undefined && String(payload.slug).trim()) {
      const nextSlug = slugify(payload.slug);
      if (nextSlug !== existing.slug) {
        const duplicateSlug = await categoryRepository.findBySlug(nextSlug);
        if (duplicateSlug) {
          throw new AppError('Another category with this slug already exists.', 409);
        }
        updateData.slug = nextSlug;
      }
    }

    if (payload.description !== undefined) {
      updateData.description = normalizeOptionalString(payload.description);
    }

    if (payload.status !== undefined) {
      updateData.status = String(payload.status).toUpperCase();
    }

    const category = await categoryRepository.update(id, updateData);
    return { category };
  },

  async updateCategoryStatus(rawId, status) {
    const id = parsePositiveInt(rawId, 'category ID');
    const existing = await categoryRepository.findById(id);

    if (!existing) {
      throw new AppError('Category not found.', 404);
    }

    const category = await categoryRepository.update(id, {
      status: String(status).toUpperCase(),
    });
    return { category };
  },

  async deleteCategory(rawId) {
    const id = parsePositiveInt(rawId, 'category ID');
    const existing = await categoryRepository.findById(id);

    if (!existing) {
      throw new AppError('Category not found.', 404);
    }

    const deleted = await categoryRepository.delete(id);
    return { deleted };
  },
};

module.exports = categoryService;