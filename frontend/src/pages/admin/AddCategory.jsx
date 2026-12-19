import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import categoryService, {
  CATEGORY_ACCENT_COLORS,
  getAccentStyle,
  slugifyCategory,
  generateShortCode,
} from '../../services/categoryService';

export default function AddCategory() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: '',
    slug: '',
    shortCode: '',
    displayOrder: 13,
    description: '',
    accentColor: 'blue',
    isActive: true,
  });

  const [slugTouched, setSlugTouched] = useState(false);
  const [codeTouched, setCodeTouched] = useState(false);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    categoryService.getNextDisplayOrder().then((nextOrder) => {
      setFormData((prev) => ({ ...prev, displayOrder: nextOrder }));
    });
  }, []);

  const handleNameChange = (value) => {
    setFormData((prev) => ({
      ...prev,
      name: value,
      slug: slugTouched ? prev.slug : slugifyCategory(value),
      shortCode: codeTouched ? prev.shortCode : value.trim() ? generateShortCode(value) : '',
    }));
    if (errors.name) setErrors((prev) => ({ ...prev, name: '' }));
  };

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: '' }));
  };

  const validate = () => {
    const next = {};
    if (!formData.name.trim()) next.name = 'Category name is required.';
    if (!formData.slug.trim()) next.slug = 'URL slug is required.';
    if (!formData.description.trim()) {
      next.description = 'Category description is required.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    try {
      setSubmitting(true);
      await categoryService.createCategory(formData);
      navigate('/admin/categories');
    } catch (err) {
      setErrors({ form: err?.message || 'Failed to create category.' });
    } finally {
      setSubmitting(false);
    }
  };

  const previewAccent = getAccentStyle(formData.accentColor);
  const previewName = formData.name.trim() || 'Artificial Intelligence';
  const previewSlug = formData.slug.trim() || 'artificial-intelligence';
  const previewCode = formData.shortCode.trim().toUpperCase() || 'AI';

  return (
    <div className="space-y-5">
      <div>
        <Link
          to="/admin/categories"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-600 hover:text-blue-700"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Category List
        </Link>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900">
          Create New Category
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Define a new academic category so courses can be grouped and browsed easily by students.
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

        {/* Category Details */}
        <section className="space-y-4 border-b border-slate-100 pb-6">
          <h2 className="text-sm font-semibold text-slate-900">Category Details</h2>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-700">
                Category Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => handleNameChange(e.target.value)}
                placeholder="e.g. Artificial Intelligence"
                className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm text-slate-800 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none"
              />
              {errors.name && <p className="mt-1 text-xs text-red-600">{errors.name}</p>}
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-700">
                URL Slug <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={formData.slug}
                onChange={(e) => {
                  setSlugTouched(true);
                  handleChange('slug', slugifyCategory(e.target.value));
                }}
                placeholder="artificial-intelligence"
                className="h-10 w-full rounded-lg border border-slate-200 px-3 font-mono text-sm text-slate-800 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none"
              />
              <p className="mt-1 text-[11px] text-slate-400">
                Auto-generated from name; used in catalogue filter URLs.
              </p>
              {errors.slug && <p className="mt-1 text-xs text-red-600">{errors.slug}</p>}
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-700">
                Short Code / Abbreviation
              </label>
              <input
                type="text"
                maxLength={3}
                value={formData.shortCode}
                onChange={(e) => {
                  setCodeTouched(true);
                  handleChange('shortCode', e.target.value.toUpperCase());
                }}
                placeholder="e.g. AI"
                className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm uppercase text-slate-800 placeholder:normal-case placeholder:text-slate-400 focus:border-blue-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-700">
                Display Order
              </label>
              <input
                type="number"
                min={1}
                value={formData.displayOrder}
                onChange={(e) => handleChange('displayOrder', e.target.value)}
                className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm text-slate-800 focus:border-blue-500 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-700">
              Description <span className="text-red-500">*</span>
            </label>
            <textarea
              rows={3}
              value={formData.description}
              onChange={(e) => handleChange('description', e.target.value)}
              placeholder="Summarize the topics and courses covered under this category..."
              className="w-full rounded-lg border border-slate-200 p-3 text-sm text-slate-800 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none"
            />
            {errors.description && (
              <p className="mt-1 text-xs text-red-600">{errors.description}</p>
            )}
          </div>
        </section>

        {/* Badge Appearance & Preview */}
        <section className="space-y-3">
          <h2 className="text-sm font-semibold text-slate-900">
            Badge Appearance &amp; Preview
          </h2>

          <div className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xs font-medium text-slate-600">Select Accent Color</p>
              <div className="mt-2.5 flex items-center gap-2.5">
                {CATEGORY_ACCENT_COLORS.map((color) => {
                  const selected = formData.accentColor === color.key;
                  return (
                    <button
                      key={color.key}
                      type="button"
                      title={color.label}
                      aria-label={`Select ${color.label} accent color`}
                      onClick={() => handleChange('accentColor', color.key)}
                      className={`h-8 w-8 rounded-lg ${color.swatch} transition ${
                        selected
                          ? 'ring-2 ring-slate-900 ring-offset-2'
                          : 'opacity-85 hover:opacity-100'
                      }`}
                    />
                  );
                })}
              </div>
            </div>

            {/* Live Badge Preview */}
            <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-2xs">
              <div
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-xs font-bold ${previewAccent.badgeBg} ${previewAccent.badgeText}`}
              >
                {previewCode}
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-slate-800">
                  {previewName}
                </p>
                <p className="truncate font-mono text-xs text-slate-400">
                  /{previewSlug}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Show in Student Course Catalogue Toggle */}
        <div className="flex items-center justify-between gap-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
          <div>
            <p className="text-sm font-semibold text-slate-900">
              Show in Student Course Catalogue
            </p>
            <p className="mt-0.5 text-xs text-slate-500">
              Allow students to filter and browse available courses under this category immediately.
            </p>
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={formData.isActive}
            onClick={() => handleChange('isActive', !formData.isActive)}
            className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition ${
              formData.isActive ? 'bg-blue-600' : 'bg-slate-300'
            }`}
          >
            <span
              className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                formData.isActive ? 'translate-x-6' : 'translate-x-1'
              }`}
            />
          </button>
        </div>

        {/* Footer Buttons */}
        <div className="flex items-center justify-end gap-3 pt-1">
          <button
            type="button"
            onClick={() => navigate('/admin/categories')}
            className="h-10 rounded-lg border border-slate-200 bg-white px-5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="h-10 rounded-lg bg-blue-600 px-5 text-sm font-medium text-white shadow-xs transition hover:bg-blue-700 disabled:opacity-60"
          >
            {submitting ? 'Creating...' : 'Create Category'}
          </button>
        </div>
      </form>
    </div>
  );
}