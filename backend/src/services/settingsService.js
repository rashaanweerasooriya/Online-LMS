const settingsRepository = require('../repositories/settingsRepository');
const {
  SETTING_SECTIONS,
  DEFAULT_SYSTEM_SETTINGS,
  cloneDefaultSettings,
} = require('../constants/defaultSettings');
const AppError = require('../utils/appError');

const mergeWithDefaults = (storedValue = {}) => {
  const defaults = cloneDefaultSettings();
  if (!storedValue || typeof storedValue !== 'object') {
    return defaults;
  }

  return {
    general: { ...defaults.general, ...(storedValue.general || {}) },
    academic: { ...defaults.academic, ...(storedValue.academic || {}) },
    payments: { ...defaults.payments, ...(storedValue.payments || {}) },
    security: { ...defaults.security, ...(storedValue.security || {}) },
  };
};

const sanitizeSectionPatch = (section, input = {}) => {
  const allowedKeys = Object.keys(DEFAULT_SYSTEM_SETTINGS[section]);
  const sanitized = {};

  for (const key of allowedKeys) {
    if (input[key] === undefined) continue;

    const defaultVal = DEFAULT_SYSTEM_SETTINGS[section][key];
    if (typeof defaultVal === 'boolean') {
      sanitized[key] = Boolean(input[key]);
    } else if (typeof defaultVal === 'number') {
      sanitized[key] = Number(input[key]);
    } else {
      sanitized[key] = input[key] === null ? '' : String(input[key]).trim();
    }
  }

  if (section === 'general' && sanitized.defaultCurrency) {
    sanitized.defaultCurrency = sanitized.defaultCurrency.toUpperCase();
  }

  return sanitized;
};

const settingsService = {
  async getAdminSettings() {
    const record = await settingsRepository.findByKey();
    const settings = mergeWithDefaults(record?.value);

    return {
      settings,
      updatedAt: record?.updatedAt || null,
    };
  },

  async getPublicSettings() {
    const record = await settingsRepository.findByKey();
    const { general, security } = mergeWithDefaults(record?.value);

    return {
      settings: {
        platformName: general.platformName,
        portalSubtitle: general.portalSubtitle,
        supportEmail: general.supportEmail,
        supportPhone: general.supportPhone,
        defaultCurrency: general.defaultCurrency,
        timezone: general.timezone,
        defaultLanguage: general.defaultLanguage,
        logoUrl: general.logoUrl,
        maintenanceMode: general.maintenanceMode,
        requireEmailVerification: security.requireEmailVerification,
        minPasswordLength: security.minPasswordLength,
      },
      updatedAt: record?.updatedAt || null,
    };
  },

  async updateSettings(payload = {}) {
    const existingRecord = await settingsRepository.findByKey();
    const current = mergeWithDefaults(existingRecord?.value);

    const nextSettings = { ...current };
    for (const section of SETTING_SECTIONS) {
      if (payload[section] !== undefined) {
        nextSettings[section] = {
          ...current[section],
          ...sanitizeSectionPatch(section, payload[section]),
        };
      }
    }

    const saved = await settingsRepository.upsertByKey(nextSettings);
    return {
      settings: mergeWithDefaults(saved.value),
      updatedAt: saved.updatedAt,
    };
  },

  async updateSection(rawSection, payload = {}) {
    const section = String(rawSection || '').toLowerCase();
    if (!SETTING_SECTIONS.includes(section)) {
      throw new AppError(`Invalid settings section "${rawSection}".`, 400);
    }

    const existingRecord = await settingsRepository.findByKey();
    const current = mergeWithDefaults(existingRecord?.value);

    const nextSettings = {
      ...current,
      [section]: {
        ...current[section],
        ...sanitizeSectionPatch(section, payload),
      },
    };

    const saved = await settingsRepository.upsertByKey(nextSettings);
    return {
      section,
      settings: mergeWithDefaults(saved.value),
      updatedAt: saved.updatedAt,
    };
  },

  async resetSettings(rawSection = null) {
    const defaults = cloneDefaultSettings();
    let nextSettings = defaults;
    let resetScope = 'all';

    if (rawSection) {
      const section = String(rawSection).toLowerCase();
      if (!SETTING_SECTIONS.includes(section)) {
        throw new AppError(`Invalid settings section "${rawSection}".`, 400);
      }
      const existingRecord = await settingsRepository.findByKey();
      const current = mergeWithDefaults(existingRecord?.value);
      nextSettings = {
        ...current,
        [section]: { ...defaults[section] },
      };
      resetScope = section;
    }

    const saved = await settingsRepository.upsertByKey(nextSettings);
    return {
      resetScope,
      settings: mergeWithDefaults(saved.value),
      updatedAt: saved.updatedAt,
    };
  },
};

module.exports = settingsService;