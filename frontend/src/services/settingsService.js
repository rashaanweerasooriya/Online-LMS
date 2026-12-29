import api, { getApiErrorMessage } from './api';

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

const settingsService = {
  async getSettings() {
    try {
      const response = await api.get('/admin/settings');
      return response.data?.data?.settings || structuredClone(DEFAULT_SYSTEM_SETTINGS);
    } catch (error) {
      throw new Error(getApiErrorMessage(error, 'Failed to load system settings.'));
    }
  },

  async updateSettings(payload) {
    try {
      const response = await api.put('/admin/settings', payload);
      return response.data?.data?.settings || payload;
    } catch (error) {
      throw new Error(getApiErrorMessage(error, 'Failed to save system settings.'));
    }
  },

  async resetSettings() {
    try {
      const response = await api.post('/admin/settings/reset', {});
      return response.data?.data?.settings || structuredClone(DEFAULT_SYSTEM_SETTINGS);
    } catch (error) {
      throw new Error(getApiErrorMessage(error, 'Failed to reset settings.'));
    }
  },
};

export default settingsService;