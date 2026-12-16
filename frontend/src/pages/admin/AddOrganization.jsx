import { useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Building2, ChevronDown } from 'lucide-react';
import organizationService, {
  ORGANIZATION_TYPES,
} from '../../services/organizationService';

export default function AddOrganization() {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const [formData, setFormData] = useState({
    name: '',
    type: ORGANIZATION_TYPES[0],
    email: '',
    phone: '',
    website: '',
    registrationCode: '',
    streetAddress: '',
    city: '',
    province: '',
    postalCode: '',
    description: '',
    activateImmediately: true,
    logoUrl: '',
  });

  const [errors, setErrors] = useState({});
  const [logoError, setLogoError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
  };

  const handleLogoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!['image/png', 'image/svg+xml', 'image/jpeg'].includes(file.type)) {
      setLogoError('Please select a PNG, SVG, or JPG image.');
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setLogoError('Logo must be smaller than 2MB.');
      return;
    }

    setLogoError('');
    const reader = new FileReader();
    reader.onloadend = () => handleChange('logoUrl', reader.result);
    reader.readAsDataURL(file);
  };

  const validate = () => {
    const next = {};
    if (!formData.name.trim()) next.name = 'Organization name is required.';
    if (!formData.email.trim()) {
      next.email = 'Official email address is required.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      next.email = 'Enter a valid email address.';
    }
    if (!formData.phone.trim()) next.phone = 'Contact phone number is required.';
    if (!formData.streetAddress.trim()) next.streetAddress = 'Street address is required.';
    if (!formData.city.trim()) next.city = 'City is required.';
    if (!formData.description.trim()) next.description = 'Organization description is required.';

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    try {
      setSubmitting(true);
      await organizationService.createOrganization(formData);
      navigate('/admin/organizations');
    } catch (err) {
      setErrors({ form: err?.message || 'Failed to register organization.' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <Link
          to="/admin/organizations"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-600 hover:text-blue-700"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Organization List
        </Link>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900">
          Register New Organization
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Create a dedicated institutional workspace with isolated courses, users, enrollments, and academic records.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="max-w-4xl space-y-6 rounded-xl border border-slate-200 bg-white p-6"
      >
        {errors.form && (
          <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {errors.form}
          </div>
        )}

        {/* Organization Logo */}
        <section>
          <h2 className="text-sm font-semibold text-slate-900">Organization Logo</h2>
          <div className="mt-4 flex flex-wrap items-center gap-4 border-b border-slate-100 pb-6">
            {formData.logoUrl ? (
              <img
                src={formData.logoUrl}
                alt="Organization logo preview"
                className="h-16 w-16 rounded-xl border border-slate-200 object-cover"
              />
            ) : (
              <div className="flex h-16 w-16 items-center justify-center rounded-xl border border-dashed border-blue-400 bg-blue-50 text-blue-600">
                <Building2 className="h-6 w-6" />
              </div>
            )}

            <div>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/svg+xml,image/jpeg"
                onChange={handleLogoUpload}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="h-9 rounded-lg border border-slate-200 bg-white px-3.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50"
              >
                Upload Logo
              </button>
              <p className="mt-1.5 text-xs text-slate-400">
                PNG or SVG preferred, max 2MB. Recommended square 400×400px.
              </p>
              {logoError && <p className="mt-1 text-xs text-red-600">{logoError}</p>}
            </div>
          </div>
        </section>

        {/* Organization Details & Contact Information */}
        <section className="border-b border-slate-100 pb-6">
          <h2 className="text-sm font-semibold text-slate-900">
            Organization Details &amp; Contact Information
          </h2>

          <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-700">
                Organization Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => handleChange('name', e.target.value)}
                placeholder="e.g. Horizon Tech Academy"
                className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm text-slate-800 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none"
              />
              {errors.name && <p className="mt-1 text-xs text-red-600">{errors.name}</p>}
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-700">
                Organization Type <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <select
                  value={formData.type}
                  onChange={(e) => handleChange('type', e.target.value)}
                  className="h-10 w-full appearance-none rounded-lg border border-slate-200 bg-white pl-3 pr-9 text-sm text-slate-800 focus:border-blue-500 focus:outline-none"
                >
                  {ORGANIZATION_TYPES.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-700">
                Official Email Address <span className="text-red-500">*</span>
              </label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) => handleChange('email', e.target.value)}
                placeholder="contact@institution.edu.lk"
                className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm text-slate-800 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none"
              />
              {errors.email && <p className="mt-1 text-xs text-red-600">{errors.email}</p>}
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-700">
                Contact Phone Number <span className="text-red-500">*</span>
              </label>
              <input
                type="tel"
                value={formData.phone}
                onChange={(e) => handleChange('phone', e.target.value)}
                placeholder="+94 11 268 4410"
                className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm text-slate-800 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none"
              />
              {errors.phone && <p className="mt-1 text-xs text-red-600">{errors.phone}</p>}
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-700">
                Website URL
              </label>
              <input
                type="url"
                value={formData.website}
                onChange={(e) => handleChange('website', e.target.value)}
                placeholder="https://www.institution.edu.lk"
                className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm text-slate-800 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-700">
                Registration / License Code
              </label>
              <input
                type="text"
                value={formData.registrationCode}
                onChange={(e) => handleChange('registrationCode', e.target.value)}
                placeholder="e.g. REG-EDU-2026-09"
                className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm text-slate-800 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none"
              />
            </div>
          </div>
        </section>

        {/* Address & Description */}
        <section className="space-y-4">
          <h2 className="text-sm font-semibold text-slate-900">
            Address &amp; Description
          </h2>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-700">
              Street Address <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={formData.streetAddress}
              onChange={(e) => handleChange('streetAddress', e.target.value)}
              placeholder="No. 45, Galle Road"
              className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm text-slate-800 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none"
            />
            {errors.streetAddress && (
              <p className="mt-1 text-xs text-red-600">{errors.streetAddress}</p>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-700">
                City <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={formData.city}
                onChange={(e) => handleChange('city', e.target.value)}
                placeholder="Colombo"
                className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm text-slate-800 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none"
              />
              {errors.city && <p className="mt-1 text-xs text-red-600">{errors.city}</p>}
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-700">
                Province / State
              </label>
              <input
                type="text"
                value={formData.province}
                onChange={(e) => handleChange('province', e.target.value)}
                placeholder="Western Province"
                className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm text-slate-800 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-700">
                Postal Code
              </label>
              <input
                type="text"
                value={formData.postalCode}
                onChange={(e) => handleChange('postalCode', e.target.value)}
                placeholder="00300"
                className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm text-slate-800 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-700">
              Organization Description <span className="text-red-500">*</span>
            </label>
            <textarea
              rows={3}
              value={formData.description}
              onChange={(e) => handleChange('description', e.target.value)}
              placeholder="Provide a brief overview of the institution, academic programs, and target learners..."
              className="w-full rounded-lg border border-slate-200 p-3 text-sm text-slate-800 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none"
            />
            {errors.description && (
              <p className="mt-1 text-xs text-red-600">{errors.description}</p>
            )}
          </div>
        </section>

        {/* Activate Workspace Immediately */}
        <div className="flex items-center justify-between gap-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
          <div>
            <p className="text-sm font-semibold text-slate-900">
              Activate Organization Workspace Immediately
            </p>
            <p className="mt-0.5 text-xs text-slate-500">
              Enable isolated user, course, and enrollment management right after registration.
            </p>
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={formData.activateImmediately}
            onClick={() =>
              handleChange('activateImmediately', !formData.activateImmediately)
            }
            className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition ${
              formData.activateImmediately ? 'bg-blue-600' : 'bg-slate-300'
            }`}
          >
            <span
              className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                formData.activateImmediately ? 'translate-x-6' : 'translate-x-1'
              }`}
            />
          </button>
        </div>

        {/* Footer Buttons */}
        <div className="flex items-center justify-end gap-3 pt-1">
          <button
            type="button"
            onClick={() => navigate('/admin/organizations')}
            className="h-10 rounded-lg border border-slate-200 bg-white px-5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="h-10 rounded-lg bg-blue-600 px-5 text-sm font-medium text-white shadow-xs transition hover:bg-blue-700 disabled:opacity-60"
          >
            {submitting ? 'Registering...' : 'Register Organization'}
          </button>
        </div>
      </form>
    </div>
  );
}