import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, ChevronDown, AlertTriangle, X, Check } from 'lucide-react';
import adminService, {
  ORGANIZATION_OPTIONS,
  getInitials,
} from '../../services/adminService';
import LoadingSpinner from '../../components/project-specific/LoadingSpinner';
import ErrorAlert from '../../components/project-specific/ErrorAlert';

export default function EditUser() {
  const { id } = useParams();
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const [formData, setFormData] = useState(null);
  const [originalName, setOriginalName] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const [resetMessage, setResetMessage] = useState('');
  const [sendingReset, setSendingReset] = useState(false);

  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const loadUser = async () => {
    try {
      setLoading(true);
      setError('');
      const user = await adminService.getUserById(id);
      setOriginalName(user.fullName);
      setFormData({
        fullName: user.fullName || '',
        email: user.email || '',
        phone: user.phone || '',
        role: user.role || 'Student',
        organization: user.organization || ORGANIZATION_OPTIONS[0],
        qualification: user.qualification || '',
        expertise: user.expertise || '',
        bio: user.bio || '',
        isActive: user.status === 'Active',
        avatarUrl: user.avatarUrl || '',
      });
    } catch (err) {
      setError(err?.message || 'Unable to load user profile.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUser();
  }, [id]);

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handlePhotoChange = (e) => {
    const file = e.target.files?.[0];
    if (!file || file.size > 2 * 1024 * 1024) return;
    const reader = new FileReader();
    reader.onloadend = () => handleChange('avatarUrl', reader.result);
    reader.readAsDataURL(file);
  };

  const handleSendPasswordReset = async () => {
    if (!formData?.email) return;
    try {
      setSendingReset(true);
      const res = await adminService.sendPasswordReset(id, formData.email);
      setResetMessage(res.message || `Password reset email sent to ${formData.email}.`);
    } finally {
      setSendingReset(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.fullName.trim() || !formData.email.trim()) return;

    try {
      setSaving(true);
      await adminService.updateUser(id, formData);
      navigate(`/admin/users/${id}`);
    } catch (err) {
      setError(err?.message || 'Failed to update user.');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteUser = async () => {
    try {
      setDeleting(true);
      await adminService.deleteUser(id);
      navigate('/admin/users');
    } catch (err) {
      setError(err?.message || 'Failed to delete user.');
      setDeleting(false);
    }
  };

  if (loading) return <LoadingSpinner message="Loading user profile..." />;
  if (error && !formData) return <ErrorAlert message={error} onRetry={loadUser} />;

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <Link
            to="/admin/users"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-600 hover:text-blue-700"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to User List
          </Link>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900">
            Edit User: {originalName}
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Update user profile, role permissions, organization, or account status.
          </p>
        </div>

        <span
          className={`inline-flex self-start rounded-full px-3 py-1 text-xs font-semibold ${
            formData.isActive
              ? 'bg-emerald-50 text-emerald-700'
              : 'bg-red-50 text-red-600'
          }`}
        >
          {formData.isActive ? 'Account Active' : 'Account Inactive'}
        </span>
      </div>

      {/* Form Card */}
      <form
        onSubmit={handleSubmit}
        className="max-w-4xl space-y-6 rounded-xl border border-slate-200 bg-white p-6"
      >
        {error && <ErrorAlert message={error} />}

        {/* Profile Picture */}
        <section>
          <h2 className="text-sm font-semibold text-slate-900">Profile Picture</h2>
          <div className="mt-4 flex flex-wrap items-center gap-4 border-b border-slate-100 pb-6">
            {formData.avatarUrl ? (
              <img
                src={formData.avatarUrl}
                alt={formData.fullName}
                className="h-14 w-14 rounded-full object-cover"
              />
            ) : (
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-blue-50 text-base font-bold text-blue-600">
                {getInitials(formData.fullName)}
              </div>
            )}

            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/jpeg"
              onChange={handlePhotoChange}
              className="hidden"
            />
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="h-9 rounded-lg border border-slate-200 bg-white px-3.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50"
              >
                Change Photo
              </button>
              <button
                type="button"
                onClick={() => handleChange('avatarUrl', '')}
                className="h-9 rounded-lg border border-slate-200 bg-white px-3.5 text-xs font-medium text-red-600 transition hover:bg-red-50"
              >
                Remove
              </button>
            </div>
          </div>
        </section>

        {/* Personal & Role Information */}
        <section className="border-b border-slate-100 pb-6">
          <h2 className="text-sm font-semibold text-slate-900">
            Personal &amp; Role Information
          </h2>

          <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-700">
                Full Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                value={formData.fullName}
                onChange={(e) => handleChange('fullName', e.target.value)}
                className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm text-slate-800 focus:border-blue-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-700">
                Email Address <span className="text-red-500">*</span>
              </label>
              <input
                type="email"
                required
                value={formData.email}
                onChange={(e) => handleChange('email', e.target.value)}
                className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm text-slate-800 focus:border-blue-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-700">
                Phone Number
              </label>
              <input
                type="tel"
                value={formData.phone}
                onChange={(e) => handleChange('phone', e.target.value)}
                className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm text-slate-800 focus:border-blue-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-700">
                Assigned Role <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <select
                  value={formData.role}
                  onChange={(e) => handleChange('role', e.target.value)}
                  className="h-10 w-full appearance-none rounded-lg border border-slate-200 bg-white pl-3 pr-9 text-sm text-slate-800 focus:border-blue-500 focus:outline-none"
                >
                  <option value="Instructor">Instructor</option>
                  <option value="Student">Student</option>
                  <option value="Administrator">Administrator</option>
                </select>
                <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-700">
                Organization <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <select
                  value={formData.organization}
                  onChange={(e) => handleChange('organization', e.target.value)}
                  className="h-10 w-full appearance-none rounded-lg border border-slate-200 bg-white pl-3 pr-9 text-sm text-slate-800 focus:border-blue-500 focus:outline-none"
                >
                  {ORGANIZATION_OPTIONS.map((org) => (
                    <option key={org} value={org}>
                      {org}
                    </option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-700">
                Password Management
              </label>
              <button
                type="button"
                disabled={sendingReset}
                onClick={handleSendPasswordReset}
                className="flex h-10 w-full items-center justify-center rounded-lg border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-60"
              >
                {sendingReset ? 'Sending...' : 'Send Password Reset Email'}
              </button>
              {resetMessage && (
                <p className="mt-1.5 flex items-center gap-1 text-xs text-emerald-600">
                  <Check className="h-3.5 w-3.5" />
                  {resetMessage}
                </p>
              )}
            </div>
          </div>
        </section>

        {/* Instructor Qualifications & Bio */}
        {formData.role === 'Instructor' && (
          <section className="border-b border-slate-100 pb-6">
            <h2 className="text-sm font-semibold text-slate-900">
              Instructor Qualifications &amp; Bio
            </h2>

            <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-700">
                  Qualification
                </label>
                <input
                  type="text"
                  value={formData.qualification}
                  onChange={(e) => handleChange('qualification', e.target.value)}
                  className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm text-slate-800 focus:border-blue-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-700">
                  Area of Expertise
                </label>
                <input
                  type="text"
                  value={formData.expertise}
                  onChange={(e) => handleChange('expertise', e.target.value)}
                  className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm text-slate-800 focus:border-blue-500 focus:outline-none"
                />
              </div>

              <div className="md:col-span-2">
                <label className="mb-1.5 block text-xs font-medium text-slate-700">
                  Professional Bio
                </label>
                <textarea
                  rows={3}
                  value={formData.bio}
                  onChange={(e) => handleChange('bio', e.target.value)}
                  className="w-full rounded-lg border border-slate-200 p-3 text-sm text-slate-800 focus:border-blue-500 focus:outline-none"
                />
              </div>
            </div>
          </section>
        )}

        {/* Account Status Toggle */}
        <div className="flex items-center justify-between gap-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
          <div>
            <p className="text-sm font-semibold text-slate-900">
              Account Status (Active / Deactivate)
            </p>
            <p className="mt-0.5 text-xs text-slate-500">
              Turn off to temporarily suspend login access without deleting historical records.
            </p>
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={formData.isActive}
            onClick={() => handleChange('isActive', !formData.isActive)}
            className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition ${
              formData.isActive ? 'bg-emerald-600' : 'bg-slate-300'
            }`}
          >
            <span
              className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                formData.isActive ? 'translate-x-6' : 'translate-x-1'
              }`}
            />
          </button>
        </div>

        {/* Footer Actions */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <button
            type="button"
            onClick={() => setShowDeleteModal(true)}
            className="h-10 rounded-lg bg-red-600 px-4 text-sm font-medium text-white transition hover:bg-red-700"
          >
            Delete User
          </button>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => navigate('/admin/users')}
              className="h-10 rounded-lg border border-slate-200 bg-white px-5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="h-10 rounded-lg bg-blue-600 px-5 text-sm font-medium text-white shadow-xs transition hover:bg-blue-700 disabled:opacity-60"
            >
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </div>
      </form>

      {/* Delete Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4">
          <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-xl">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-red-50 text-red-600">
                  <AlertTriangle className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-base font-semibold text-slate-900">
                    Delete {originalName}?
                  </h3>
                  <p className="mt-0.5 text-xs text-slate-500">
                    This will permanently delete the user account.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowDeleteModal(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-6 flex justify-end gap-2.5">
              <button
                type="button"
                disabled={deleting}
                onClick={() => setShowDeleteModal(false)}
                className="h-9 rounded-lg border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={handleDeleteUser}
                className="h-9 rounded-lg bg-red-600 px-4 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-60"
              >
                {deleting ? 'Deleting...' : 'Confirm Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}