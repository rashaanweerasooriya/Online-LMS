const { SETTING_SECTIONS } = require('../constants/defaultSettings');

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const validateGeneralSection = (general, errors) => {
  if (!general || typeof general !== 'object' || Array.isArray(general)) {
    errors.push({ field: 'general', message: 'General settings must be an object.' });
    return;
  }

  if (
    general.platformName !== undefined &&
    (typeof general.platformName !== 'string' || general.platformName.trim().length < 2)
  ) {
    errors.push({
      field: 'general.platformName',
      message: 'Platform name must be at least 2 characters long.',
    });
  }

  if (
    general.supportEmail !== undefined &&
    (typeof general.supportEmail !== 'string' || !EMAIL_REGEX.test(general.supportEmail.trim()))
  ) {
    errors.push({
      field: 'general.supportEmail',
      message: 'Please provide a valid support email address.',
    });
  }

  if (
    general.defaultCurrency !== undefined &&
    (typeof general.defaultCurrency !== 'string' || general.defaultCurrency.trim().length < 3)
  ) {
    errors.push({
      field: 'general.defaultCurrency',
      message: 'Default currency must be a valid 3-letter currency code (e.g., LKR, USD).',
    });
  }
};

const validateAcademicSection = (academic, errors) => {
  if (!academic || typeof academic !== 'object' || Array.isArray(academic)) {
    errors.push({ field: 'academic', message: 'Academic settings must be an object.' });
    return;
  }

  if (academic.passingScorePercent !== undefined) {
    const score = Number(academic.passingScorePercent);
    if (Number.isNaN(score) || score < 0 || score > 100) {
      errors.push({
        field: 'academic.passingScorePercent',
        message: 'Passing score percentage must be between 0 and 100.',
      });
    }
  }

  if (academic.maxEnrollmentLimitPerCourse !== undefined) {
    const maxEnroll = Number(academic.maxEnrollmentLimitPerCourse);
    if (!Number.isInteger(maxEnroll) || maxEnroll < 1) {
      errors.push({
        field: 'academic.maxEnrollmentLimitPerCourse',
        message: 'Max enrollment limit per course must be a positive integer.',
      });
    }
  }
};

const validatePaymentsSection = (payments, errors) => {
  if (!payments || typeof payments !== 'object' || Array.isArray(payments)) {
    errors.push({ field: 'payments', message: 'Payment settings must be an object.' });
    return;
  }

  if (
    payments.activeGateway !== undefined &&
    (typeof payments.activeGateway !== 'string' || payments.activeGateway.trim().length < 2)
  ) {
    errors.push({
      field: 'payments.activeGateway',
      message: 'Active payment gateway name is required.',
    });
  }

  if (payments.processingFeePercent !== undefined) {
    const fee = Number(payments.processingFeePercent);
    if (Number.isNaN(fee) || fee < 0 || fee > 100) {
      errors.push({
        field: 'payments.processingFeePercent',
        message: 'Processing fee percentage must be between 0 and 100.',
      });
    }
  }
};

const validateSecuritySection = (security, errors) => {
  if (!security || typeof security !== 'object' || Array.isArray(security)) {
    errors.push({ field: 'security', message: 'Security settings must be an object.' });
    return;
  }

  if (security.minPasswordLength !== undefined) {
    const minLen = Number(security.minPasswordLength);
    if (!Number.isInteger(minLen) || minLen < 6 || minLen > 64) {
      errors.push({
        field: 'security.minPasswordLength',
        message: 'Minimum password length must be an integer between 6 and 64.',
      });
    }
  }

  if (security.sessionTimeoutMinutes !== undefined) {
    const timeout = Number(security.sessionTimeoutMinutes);
    if (!Number.isInteger(timeout) || timeout < 5 || timeout > 1440) {
      errors.push({
        field: 'security.sessionTimeoutMinutes',
        message: 'Session timeout must be between 5 and 1440 minutes.',
      });
    }
  }
};

const SECTION_VALIDATORS = {
  general: validateGeneralSection,
  academic: validateAcademicSection,
  payments: validatePaymentsSection,
  security: validateSecuritySection,
};

const validateUpdateSettings = (req) => {
  const body = req.body || {};
  const errors = [];

  const providedSections = SETTING_SECTIONS.filter((section) => body[section] !== undefined);
  if (providedSections.length === 0) {
    errors.push({
      field: 'body',
      message: `Provide at least one settings section: ${SETTING_SECTIONS.join(', ')}.`,
    });
    return errors;
  }

  for (const section of providedSections) {
    SECTION_VALIDATORS[section](body[section], errors);
  }

  return errors;
};

const validateUpdateSection = (req) => {
  const section = String(req.params.section || '').toLowerCase();
  const errors = [];

  if (!SETTING_SECTIONS.includes(section)) {
    errors.push({
      field: 'section',
      message: `Invalid settings section. Must be one of: ${SETTING_SECTIONS.join(', ')}.`,
    });
    return errors;
  }

  const payload = req.body && typeof req.body === 'object' ? req.body : null;
  if (!payload || Array.isArray(payload) || Object.keys(payload).length === 0) {
    errors.push({
      field: 'body',
      message: `Request body must contain fields to update for "${section}".`,
    });
    return errors;
  }

  SECTION_VALIDATORS[section](payload, errors);
  return errors;
};

const validateResetSettings = (req) => {
  const section = req.body?.section ?? req.query?.section;
  const errors = [];

  if (section !== undefined && section !== '' && section !== null) {
    const normalized = String(section).toLowerCase();
    if (!SETTING_SECTIONS.includes(normalized)) {
      errors.push({
        field: 'section',
        message: `Section must be one of: ${SETTING_SECTIONS.join(', ')}.`,
      });
    }
  }

  return errors;
};

module.exports = {
  validateUpdateSettings,
  validateUpdateSection,
  validateResetSettings,
};