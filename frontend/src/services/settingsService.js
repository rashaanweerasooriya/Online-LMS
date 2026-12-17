import api from './api';

const STORAGE_KEY = 'online_lms_system_settings';

export const DEFAULT_SYSTEM_SETTINGS = {
  general: {
    platformName: 'Online LMS',
    portalSubtitle: 'Administrator Portal',
    supportEmail: 'support@onlinelms.lk',
    supportPhone: '+94 11 268 4410',
    defaultCurrency: 'LKR',
    timezone: 'Asia/Colombo (UTC+5:30)',
    defaultLanguage: 'English',
    logoUrl: '',
    maintenanceMode: false,
  },
  academic: {
    autoApproveFreeEnrollments: true,
    requireVerifiedPaymentForAccess: true,
    multiOrgDataIsolation: true,
    autoIssueCertificates: true,
    passingScorePercent: 60,
    maxEnrollmentLimitPerCourse: 250,
  },
  payments: {
    activeGateway: 'PayHere',
    merchantId: 'PH-LMS-2026-8810',
    sandboxMode: true,
    processingFeePercent: 3.0,
    allowBankTransferUploads: true,
    autoRevokeAccessOnRefund: true,
  },
  security: {
    requireEmailVerification: true,
    enforceAdmin2FA: false,
    minPasswordLength: 8,
    sessionTimeoutMinutes: 60,
    notifyNewEnrollment: true,
    notifyPaymentVerified: true,
    notifyOrgRegistration: true,
  },
};

function readStoredSettings() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return structuredClone(DEFAULT_SYSTEM_SETTINGS);
    const parsed = JSON.parse(raw);
    return {
      general: { ...DEFAULT_SYSTEM_SETTINGS.general, ...(parsed.general || {}) },
      academic: { ...DEFAULT_SYSTEM_SETTINGS.academic, ...(parsed.academic || {}) },
      payments: { ...DEFAULT_SYSTEM_SETTINGS.payments, ...(parsed.payments || {}) },
      security: { ...DEFAULT_SYSTEM_SETTINGS.security, ...(parsed.security || {}) },
    };
  } catch {
    return structuredClone(DEFAULT_SYSTEM_SETTINGS);
  }
}

const settingsService = {
  async getSettings() {
    try {
      const response = await api.get('/admin/settings');
      return response.data;
    } catch {
      return readStoredSettings();
    }
  },

  async updateSettings(payload) {
    try {
      const response = await api.put('/admin/settings', payload);
      return response.data;
    } catch {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
      return { ...payload };
    }
  },

  async resetSettings() {
    try {
      const response = await api.post('/admin/settings/reset');
      return response.data;
    } catch {
      const defaults = structuredClone(DEFAULT_SYSTEM_SETTINGS);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(defaults));
      return defaults;
    }
  },
};

export default settingsService;