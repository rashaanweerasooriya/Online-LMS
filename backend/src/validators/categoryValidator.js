const { CATEGORY_STATUS } = require('../constants/roles');

const VALID_STATUSES = Object.values(CATEGORY_STATUS);
const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

const validateCreateCategory = (req) => {
  const { name, slug, status } = req.body || {};
  const errors = [];

  if (!name || typeof name !== 'string' || name.trim().length < 2) {
    errors.push({ field: 'name', message: 'Category name must be at least 2 characters long.' });
  }

  if (slug !== undefined && slug !== '') {
    const cleanSlug = String(slug).trim().toLowerCase();
    if (!SLUG_REGEX.test(cleanSlug)) {
      errors.push({
        field: 'slug',
        message: 'Slug must contain only lowercase letters, numbers, and hyphens.',
      });
    }
  }

  if (status && !VALID_STATUSES.includes(String(status).toUpperCase())) {
    errors.push({ field: 'status', message: `Status must be one of: ${VALID_STATUSES.join(', ')}.` });
  }

  return errors;
};

const validateUpdateCategory = (req) => {
  const { name, slug, status } = req.body || {};
  const errors = [];

  if (name !== undefined && (typeof name !== 'string' || name.trim().length < 2)) {
    errors.push({ field: 'name', message: 'Category name must be at least 2 characters long.' });
  }

  if (slug !== undefined && slug !== '') {
    const cleanSlug = String(slug).trim().toLowerCase();
    if (!SLUG_REGEX.test(cleanSlug)) {
      errors.push({
        field: 'slug',
        message: 'Slug must contain only lowercase letters, numbers, and hyphens.',
      });
    }
  }

  if (status !== undefined && !VALID_STATUSES.includes(String(status).toUpperCase())) {
    errors.push({ field: 'status', message: `Status must be one of: ${VALID_STATUSES.join(', ')}.` });
  }

  return errors;
};

const validateUpdateCategoryStatus = (req) => {
  const { status } = req.body || {};
  const errors = [];

  if (!status || !VALID_STATUSES.includes(String(status).toUpperCase())) {
    errors.push({ field: 'status', message: `Status must be one of: ${VALID_STATUSES.join(', ')}.` });
  }

  return errors;
};

module.exports = {
  validateCreateCategory,
  validateUpdateCategory,
  validateUpdateCategoryStatus,
};