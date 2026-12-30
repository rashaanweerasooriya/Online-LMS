const { ORGANIZATION_STATUS } = require('../constants/roles');

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const VALID_STATUSES = Object.values(ORGANIZATION_STATUS);

const validateCreateOrganization = (req) => {
  const { name, email, code, status } = req.body || {};
  const errors = [];

  if (!name || typeof name !== 'string' || name.trim().length < 2) {
    errors.push({ field: 'name', message: 'Organization name must be at least 2 characters long.' });
  }

  if (!email || typeof email !== 'string' || !EMAIL_REGEX.test(email.trim())) {
    errors.push({ field: 'email', message: 'Please provide a valid organization email address.' });
  }

  if (code !== undefined && code !== '' && (typeof code !== 'string' || code.trim().length < 3)) {
    errors.push({ field: 'code', message: 'Organization code must be at least 3 characters long.' });
  }

  if (status && !VALID_STATUSES.includes(String(status).toUpperCase())) {
    errors.push({ field: 'status', message: `Status must be one of: ${VALID_STATUSES.join(', ')}.` });
  }

  return errors;
};

const validateUpdateOrganization = (req) => {
  const { name, email, code, status } = req.body || {};
  const errors = [];

  if (name !== undefined && (typeof name !== 'string' || name.trim().length < 2)) {
    errors.push({ field: 'name', message: 'Organization name must be at least 2 characters long.' });
  }

  if (email !== undefined && (typeof email !== 'string' || !EMAIL_REGEX.test(email.trim()))) {
    errors.push({ field: 'email', message: 'Please provide a valid organization email address.' });
  }

  if (code !== undefined && (typeof code !== 'string' || code.trim().length < 3)) {
    errors.push({ field: 'code', message: 'Organization code must be at least 3 characters long.' });
  }

  if (status !== undefined && !VALID_STATUSES.includes(String(status).toUpperCase())) {
    errors.push({ field: 'status', message: `Status must be one of: ${VALID_STATUSES.join(', ')}.` });
  }

  return errors;
};

const validateUpdateOrganizationStatus = (req) => {
  const { status } = req.body || {};
  const errors = [];

  if (!status || !VALID_STATUSES.includes(String(status).toUpperCase())) {
    errors.push({ field: 'status', message: `Status must be one of: ${VALID_STATUSES.join(', ')}.` });
  }

  return errors;
};

module.exports = {
  validateCreateOrganization,
  validateUpdateOrganization,
  validateUpdateOrganizationStatus,
};