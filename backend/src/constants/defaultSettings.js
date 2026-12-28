const SYSTEM_CONFIG_KEY = 'system_config';

const SETTING_SECTIONS = Object.freeze(['general', 'academic', 'payments', 'security']);

const DEFAULT_SYSTEM_SETTINGS = Object.freeze({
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
});

const cloneDefaultSettings = () => ({
  general: { ...DEFAULT_SYSTEM_SETTINGS.general },
  academic: { ...DEFAULT_SYSTEM_SETTINGS.academic },
  payments: { ...DEFAULT_SYSTEM_SETTINGS.payments },
  security: { ...DEFAULT_SYSTEM_SETTINGS.security },
});

module.exports = {
  SYSTEM_CONFIG_KEY,
  SETTING_SECTIONS,
  DEFAULT_SYSTEM_SETTINGS,
  cloneDefaultSettings,
};