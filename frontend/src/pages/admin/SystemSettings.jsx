import { useEffect, useRef, useState } from 'react';
import {
  Globe,
  GraduationCap,
  CreditCard,
  ShieldCheck,
  Save,
  RotateCcw,
  Upload,
  CheckCircle2,
  ChevronDown,
  AlertTriangle,
} from 'lucide-react';
import settingsService from '../../services/settingsService';
import LoadingSpinner from '../../components/project-specific/LoadingSpinner';
import ErrorAlert from '../../components/project-specific/ErrorAlert';

const TABS = [
  { id: 'general', label: 'General & Platform', icon: Globe },
  { id: 'academic', label: 'Enrollment & Academic', icon: GraduationCap },
  { id: 'payments', label: 'Payments & Gateway', icon: CreditCard },
  { id: 'security', label: 'Notifications & Security', icon: ShieldCheck },
];

function SettingToggle({ title, description, checked, onChange, tone = 'blue' }) {
  const activeBg =
    tone === 'emerald'
      ? 'bg-emerald-600'
      : tone === 'amber'
      ? 'bg-amber-500'
      : 'bg-blue-600';

  return (
    <div className="flex items-center justify-between gap-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
      <div>
        <p className="text-sm font-semibold text-slate-900">{title}</p>
        <p className="mt-0.5 text-xs text-slate-500">{description}</p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition ${
          checked ? activeBg : 'bg-slate-300'
        }`}
      >
        <span
          className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
            checked ? 'translate-x-6' : 'translate-x-1'
          }`}
        />
      </button>
    </div>
  );
}

export default function SystemSettings() {
  const fileInputRef = useRef(null);

  const [activeTab, setActiveTab] = useState('general');
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [logoError, setLogoError] = useState('');
  const [saving, setSaving] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');

  const loadSettings = async () => {
    try {
      setLoading(true);
      setError('');
      const data = await settingsService.getSettings();
      setSettings(data);
    } catch (err) {
      setError(err?.message || 'Failed to load system settings.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSettings();
  }, []);

  const updateField = (section, field, value) => {
    setSuccessMessage('');
    setSettings((prev) => ({
      ...prev,
      [section]: {
        ...prev[section],
        [field]: value,
      },
    }));
  };

  const handleLogoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!['image/png', 'image/jpeg', 'image/svg+xml'].includes(file.type)) {
      setLogoError('Please choose a PNG, JPG, or SVG file.');
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setLogoError('Logo image must be under 2MB.');
      return;
    }
    setLogoError('');
    const reader = new FileReader();
    reader.onloadend = () => updateField('general', 'logoUrl', reader.result);
    reader.readAsDataURL(file);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!settings) return;
    try {
      setSaving(true);
      setError('');
      const updated = await settingsService.updateSettings(settings);
      setSettings(updated);
      setSuccessMessage('System settings saved successfully.');
    } catch (err) {
      setError(err?.message || 'Failed to save system settings.');
    } finally {
      setSaving(false);
    }
  };

  const handleResetDefaults = async () => {
    try {
      setResetting(true);
      setError('');
      const defaults = await settingsService.resetSettings();
      setSettings(defaults);
      setSuccessMessage('All settings restored to default values.');
    } catch (err) {
      setError(err?.message || 'Failed to reset settings.');
    } finally {
      setResetting(false);
    }
  };

  if (loading && !settings) {
    return <LoadingSpinner message="Loading system settings..." />;
  }

  if (error && !settings) {
    return <ErrorAlert message={error} onRetry={loadSettings} />;
  }

  return (
    <form onSubmit={handleSave} className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            System Settings
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Configure platform branding, enrollment policies, payment gateways, notifications, and security controls.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            disabled={resetting || saving}
            onClick={handleResetDefaults}
            className="inline-flex h-10 items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-60"
          >
            <RotateCcw className="h-4 w-4 text-slate-500" />
            {resetting ? 'Resetting...' : 'Reset Defaults'}
          </button>

          <button
            type="submit"
            disabled={saving || resetting}
            className="inline-flex h-10 items-center gap-2 rounded-lg bg-blue-600 px-4 text-sm font-medium text-white shadow-xs transition hover:bg-blue-700 disabled:opacity-60"
          >
            <Save className="h-4 w-4" />
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </div>

      {error && <ErrorAlert message={error} onRetry={loadSettings} />}

      {successMessage && (
        <div className="flex items-center gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
          <span>{successMessage}</span>
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 pb-3">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-medium transition ${
                isActive
                  ? 'bg-blue-50 font-semibold text-blue-600'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <Icon className="h-4 w-4" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Main Settings Card */}
      <div className="max-w-4xl rounded-xl border border-slate-200 bg-white p-6">
        {/* TAB 1: General & Platform */}
        {activeTab === 'general' && (
          <div className="space-y-6">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Platform Branding &amp; Regional Preferences
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Basic details displayed across the Administrator, Instructor, and Student portals.
              </p>
            </div>

            {/* Platform Logo */}
            <div className="flex flex-wrap items-center gap-4 border-b border-slate-100 pb-6">
              {settings.general.logoUrl ? (
                <img
                  src={settings.general.logoUrl}
                  alt="Platform logo"
                  className="h-14 w-14 rounded-xl border border-slate-200 object-cover"
                />
              ) : (
                <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-blue-600 text-lg font-bold text-white">
                  L
                </div>
              )}

              <div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/svg+xml"
                  onChange={handleLogoUpload}
                  className="hidden"
                />
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50"
                  >
                    <Upload className="h-3.5 w-3.5" />
                    Upload Platform Logo
                  </button>
                  {settings.general.logoUrl && (
                    <button
                      type="button"
                      onClick={() => updateField('general', 'logoUrl', '')}
                      className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-red-600 hover:bg-red-50"
                    >
                      Remove
                    </button>
                  )}
                </div>
                <p className="mt-1.5 text-xs text-slate-400">
                  PNG, JPG, or SVG up to 2MB. Recommended square 256×256px.
                </p>
                {logoError && <p className="mt-1 text-xs text-red-600">{logoError}</p>}
              </div>
            </div>

            {/* General Inputs */}
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-700">
                  Platform Name
                </label>
                <input
                  type="text"
                  required
                  value={settings.general.platformName}
                  onChange={(e) =>
                    updateField('general', 'platformName', e.target.value)
                  }
                  className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm text-slate-800 focus:border-blue-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-700">
                  Portal Subtitle
                </label>
                <input
                  type="text"
                  value={settings.general.portalSubtitle}
                  onChange={(e) =>
                    updateField('general', 'portalSubtitle', e.target.value)
                  }
                  className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm text-slate-800 focus:border-blue-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-700">
                  Support Email
                </label>
                <input
                  type="email"
                  required
                  value={settings.general.supportEmail}
                  onChange={(e) =>
                    updateField('general', 'supportEmail', e.target.value)
                  }
                  className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm text-slate-800 focus:border-blue-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-700">
                  Support Phone
                </label>
                <input
                  type="tel"
                  value={settings.general.supportPhone}
                  onChange={(e) =>
                    updateField('general', 'supportPhone', e.target.value)
                  }
                  className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm text-slate-800 focus:border-blue-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-700">
                  Default Currency
                </label>
                <div className="relative">
                  <select
                    value={settings.general.defaultCurrency}
                    onChange={(e) =>
                      updateField('general', 'defaultCurrency', e.target.value)
                    }
                    className="h-10 w-full appearance-none rounded-lg border border-slate-200 bg-white pl-3 pr-9 text-sm text-slate-800 focus:border-blue-500 focus:outline-none"
                  >
                    <option value="LKR">LKR — Sri Lankan Rupee</option>
                    <option value="USD">USD — US Dollar</option>
                  </select>
                  <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-700">
                  Timezone
                </label>
                <div className="relative">
                  <select
                    value={settings.general.timezone}
                    onChange={(e) =>
                      updateField('general', 'timezone', e.target.value)
                    }
                    className="h-10 w-full appearance-none rounded-lg border border-slate-200 bg-white pl-3 pr-9 text-sm text-slate-800 focus:border-blue-500 focus:outline-none"
                  >
                    <option value="Asia/Colombo (UTC+5:30)">
                      Asia/Colombo (UTC+5:30)
                    </option>
                    <option value="UTC (UTC+0:00)">UTC (UTC+0:00)</option>
                  </select>
                  <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                </div>
              </div>
            </div>

            <SettingToggle
              title="Maintenance Mode"
              description="Temporarily restrict student and instructor logins while administrators perform system updates."
              checked={settings.general.maintenanceMode}
              onChange={(val) => updateField('general', 'maintenanceMode', val)}
              tone="amber"
            />

            {settings.general.maintenanceMode && (
              <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-800">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                <p>
                  Maintenance Mode is switched on. Remember to click{' '}
                  <span className="font-semibold">Save Changes</span> to apply it across
                  all user sessions.
                </p>
              </div>
            )}
          </div>
        )}

        {/* TAB 2: Enrollment & Academic */}
        {activeTab === 'academic' && (
          <div className="space-y-5">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Enrollment &amp; Academic Policies
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Control course access rules, multi-organization isolation, and completion certificate thresholds.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-700">
                  Minimum Passing Score (%)
                </label>
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={settings.academic.passingScorePercent}
                  onChange={(e) =>
                    updateField(
                      'academic',
                      'passingScorePercent',
                      Number(e.target.value)
                    )
                  }
                  className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm text-slate-800 focus:border-blue-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-700">
                  Default Max Enrollments per Course
                </label>
                <input
                  type="number"
                  min={1}
                  value={settings.academic.maxEnrollmentLimitPerCourse}
                  onChange={(e) =>
                    updateField(
                      'academic',
                      'maxEnrollmentLimitPerCourse',
                      Number(e.target.value)
                    )
                  }
                  className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm text-slate-800 focus:border-blue-500 focus:outline-none"
                />
              </div>
            </div>

            <div className="space-y-3">
              <SettingToggle
                title="Auto-Approve Free Course Enrollments"
                description="Grant immediate course access when students enroll in free courses without manual admin approval."
                checked={settings.academic.autoApproveFreeEnrollments}
                onChange={(val) =>
                  updateField('academic', 'autoApproveFreeEnrollments', val)
                }
              />
              <SettingToggle
                title="Require Verified Payment Before Unlocking Paid Courses"
                description="Block paid course materials until gateway webhook or manual bank verification confirms settlement."
                checked={settings.academic.requireVerifiedPaymentForAccess}
                onChange={(val) =>
                  updateField('academic', 'requireVerifiedPaymentForAccess', val)
                }
                tone="emerald"
              />
              <SettingToggle
                title="Enforce Multi-Organization Data Isolation"
                description="Keep users, courses, enrollments, and academic records strictly isolated per registered organization."
                checked={settings.academic.multiOrgDataIsolation}
                onChange={(val) =>
                  updateField('academic', 'multiOrgDataIsolation', val)
                }
                tone="emerald"
              />
              <SettingToggle
                title="Auto-Issue Completion Certificates"
                description="Automatically generate digital certificates once a student completes all modules and meets the passing score."
                checked={settings.academic.autoIssueCertificates}
                onChange={(val) =>
                  updateField('academic', 'autoIssueCertificates', val)
                }
              />
            </div>
          </div>
        )}

        {/* TAB 3: Payments & Gateway */}
        {activeTab === 'payments' && (
          <div className="space-y-5">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Payment Gateway &amp; Billing Controls
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Manage gateway integration parameters, bank transfer slips, and refund access policies.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-700">
                  Primary Payment Gateway
                </label>
                <div className="relative">
                  <select
                    value={settings.payments.activeGateway}
                    onChange={(e) =>
                      updateField('payments', 'activeGateway', e.target.value)
                    }
                    className="h-10 w-full appearance-none rounded-lg border border-slate-200 bg-white pl-3 pr-9 text-sm text-slate-800 focus:border-blue-500 focus:outline-none"
                  >
                    <option value="PayHere">PayHere (Sri Lanka)</option>
                    <option value="Stripe">Stripe</option>
                    <option value="WebXPay">WebXPay</option>
                  </select>
                  <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-700">
                  Merchant Reference ID
                </label>
                <input
                  type="text"
                  value={settings.payments.merchantId}
                  onChange={(e) =>
                    updateField('payments', 'merchantId', e.target.value)
                  }
                  className="h-10 w-full rounded-lg border border-slate-200 px-3 font-mono text-sm text-slate-800 focus:border-blue-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-700">
                  Gateway Processing Fee (%)
                </label>
                <input
                  type="number"
                  step="0.1"
                  min={0}
                  max={25}
                  value={settings.payments.processingFeePercent}
                  onChange={(e) =>
                    updateField(
                      'payments',
                      'processingFeePercent',
                      Number(e.target.value)
                    )
                  }
                  className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm text-slate-800 focus:border-blue-500 focus:outline-none"
                />
              </div>
            </div>

            <div className="space-y-3">
              <SettingToggle
                title="Sandbox / Test Mode"
                description="Route checkout requests to the payment gateway sandbox environment instead of processing real charges."
                checked={settings.payments.sandboxMode}
                onChange={(val) => updateField('payments', 'sandboxMode', val)}
                tone="amber"
              />
              <SettingToggle
                title="Allow Manual Bank Transfer Verification"
                description="Allow students to submit bank deposit slips for manual verification in Payment Management."
                checked={settings.payments.allowBankTransferUploads}
                onChange={(val) =>
                  updateField('payments', 'allowBankTransferUploads', val)
                }
              />
              <SettingToggle
                title="Auto-Revoke Course Access on Refund"
                description="Automatically suspend course enrollment access whenever an administrator issues a full refund."
                checked={settings.payments.autoRevokeAccessOnRefund}
                onChange={(val) =>
                  updateField('payments', 'autoRevokeAccessOnRefund', val)
                }
                tone="emerald"
              />
            </div>
          </div>
        )}

        {/* TAB 4: Notifications & Security */}
        {activeTab === 'security' && (
          <div className="space-y-6">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Security Policies &amp; Admin Alerts
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Configure authentication requirements, session timeouts, and system notification triggers.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-700">
                  Minimum Password Length
                </label>
                <input
                  type="number"
                  min={6}
                  max={32}
                  value={settings.security.minPasswordLength}
                  onChange={(e) =>
                    updateField(
                      'security',
                      'minPasswordLength',
                      Number(e.target.value)
                    )
                  }
                  className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm text-slate-800 focus:border-blue-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-700">
                  JWT Session Timeout (Minutes)
                </label>
                <input
                  type="number"
                  min={15}
                  max={1440}
                  value={settings.security.sessionTimeoutMinutes}
                  onChange={(e) =>
                    updateField(
                      'security',
                      'sessionTimeoutMinutes',
                      Number(e.target.value)
                    )
                  }
                  className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm text-slate-800 focus:border-blue-500 focus:outline-none"
                />
              </div>
            </div>

            <div className="space-y-3 border-b border-slate-100 pb-6">
              <SettingToggle
                title="Require Email Verification on Registration"
                description="Prevent new student accounts from signing in until their email address is verified."
                checked={settings.security.requireEmailVerification}
                onChange={(val) =>
                  updateField('security', 'requireEmailVerification', val)
                }
                tone="emerald"
              />
              <SettingToggle
                title="Enforce Two-Factor Authentication for Administrators"
                description="Require an additional verification code when logging into Administrator accounts."
                checked={settings.security.enforceAdmin2FA}
                onChange={(val) =>
                  updateField('security', 'enforceAdmin2FA', val)
                }
              />
            </div>

            <div className="space-y-3">
              <h3 className="text-sm font-semibold text-slate-900">
                Administrator Notification Triggers
              </h3>
              <SettingToggle
                title="New Enrollment Requests"
                description="Notify administrators in the top notification bell when students submit enrollment requests."
                checked={settings.security.notifyNewEnrollment}
                onChange={(val) =>
                  updateField('security', 'notifyNewEnrollment', val)
                }
              />
              <SettingToggle
                title="Payment Confirmations & Failures"
                description="Send real-time alerts when gateway payments are verified, pending review, or declined."
                checked={settings.security.notifyPaymentVerified}
                onChange={(val) =>
                  updateField('security', 'notifyPaymentVerified', val)
                }
              />
              <SettingToggle
                title="New Organization Registrations"
                description="Alert administrators whenever a new educational institution registers a workspace."
                checked={settings.security.notifyOrgRegistration}
                onChange={(val) =>
                  updateField('security', 'notifyOrgRegistration', val)
                }
              />
            </div>
          </div>
        )}
      </div>
    </form>
  );
}