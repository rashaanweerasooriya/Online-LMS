const { ROLES, USER_STATUS } = require('../constants/roles');

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const VALID_ROLES = Object.values(ROLES);
const VALID_STATUSES = Object.values(USER_STATUS);

const validateCreateUser = (req) => {
  const { name, email, password, role, status, organizationId } = req.body || {};
  const errors = [];

  if (!name || typeof name !== 'string' || name.trim().length < 2) {
    errors.push({ field: 'name', message: 'Full name must be at least 2 characters long.' });
  }

  if (!email || typeof email !== 'string' || !EMAIL_REGEX.test(email.trim())) {
    errors.push({ field: 'email', message: 'Please provide a valid email address.' });
  }

  if (!password || typeof password !== 'string' || password.length < 8) {
    errors.push({ field: 'password', message: 'Password must be at least 8 characters long.' });
  }

  if (role && !VALID_ROLES.includes(String(role).toUpperCase())) {
    errors.push({ field: 'role', message: `Role must be one of: ${VALID_ROLES.join(', ')}.` });
  }

  if (status && !VALID_STATUSES.includes(String(status).toUpperCase())) {
    errors.push({ field: 'status', message: `Status must be one of: ${VALID_STATUSES.join(', ')}.` });
  }

  if (organizationId !== undefined && organizationId !== null && organizationId !== '') {
    const parsedOrgId = Number(organizationId);
    if (!Number.isInteger(parsedOrgId) || parsedOrgId < 1) {
      errors.push({ field: 'organizationId', message: 'Organization ID must be a positive integer.' });
    }
  }

  return errors;
};

const validateUpdateUser = (req) => {
  const { name, email, password, role, status, organizationId } = req.body || {};
  const errors = [];

  if (name !== undefined && (typeof name !== 'string' || name.trim().length < 2)) {
    errors.push({ field: 'name', message: 'Full name must be at least 2 characters long.' });
  }

  if (email !== undefined && (typeof email !== 'string' || !EMAIL_REGEX.test(email.trim()))) {
    errors.push({ field: 'email', message: 'Please provide a valid email address.' });
  }

  if (password !== undefined && password !== '' && (typeof password !== 'string' || password.length < 8)) {
    errors.push({ field: 'password', message: 'Password must be at least 8 characters long.' });
  }

  if (role !== undefined && !VALID_ROLES.includes(String(role).toUpperCase())) {
    errors.push({ field: 'role', message: `Role must be one of: ${VALID_ROLES.join(', ')}.` });
  }

  if (status !== undefined && !VALID_STATUSES.includes(String(status).toUpperCase())) {
    errors.push({ field: 'status', message: `Status must be one of: ${VALID_STATUSES.join(', ')}.` });
  }

  if (organizationId !== undefined && organizationId !== null && organizationId !== '') {
    const parsedOrgId = Number(organizationId);
    if (!Number.isInteger(parsedOrgId) || parsedOrgId < 1) {
      errors.push({ field: 'organizationId', message: 'Organization ID must be a positive integer.' });
    }
  }

  return errors;
};

const validateUpdateUserStatus = (req) => {
  const { status } = req.body || {};
  const errors = [];

  if (!status || !VALID_STATUSES.includes(String(status).toUpperCase())) {
    errors.push({ field: 'status', message: `Status must be one of: ${VALID_STATUSES.join(', ')}.` });
  }

  return errors;
};

module.exports = {
  validateCreateUser,
  validateUpdateUser,
  validateUpdateUserStatus,
};