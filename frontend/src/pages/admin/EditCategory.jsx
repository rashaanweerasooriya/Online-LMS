import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Info, AlertTriangle, X } from 'lucide-react';
import categoryService, {
  CATEGORY_ACCENT_COLORS,
  getAccentStyle,
  slugifyCategory,
} from '../../services/categoryService';
import LoadingSpinner from '../../components/project-specific/LoadingSpinner';
import ErrorAlert from '../../components/project-specific/ErrorAlert';

export default function EditCategory() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [formData, setFormData] = useState(null);
  const [originalCategory, setOriginalCategory] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteError, setDeleteError] = useState('');
  const [deleting, setDeleting] = useState(false);

  const loadCategory = async () => {
    try {
      setLoading(true);
      setError('');
      const cat = await categoryService.getCategoryById(id);
      setOriginalCategory(cat);
      setFormData({
        name: cat.name || '',
        slug: cat.slug || '',
        shortCode: cat.shortCode || '',
        displayOrder: cat.displayOrder || 1,
        description: cat.description || '',
        accentColor: cat.accentColor || 'blue',
        isActive: cat.status === 'Active',
      });
    } catch (err) {
      setError(err?.message || 'Unable to load category.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCategory();
  }, [id]);

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.slug.trim()) return;

    try {
      setSaving(true);
      await categoryService.updateCategory(id, formData);
      navigate('/admin/categories');
    } catch (err) {
      setError(err?.message || 'Failed to update category.');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteConfirm = async () => {
    try {
      setDeleting(true);
      setDeleteError('');
      await categoryService.deleteCategory(id);
      navigate('/admin/categories');
    } catch (err) {
      setDeleteError(err?.message || 'Unable to delete category.');
    } finally {
      setDeleting(false);
    }
  };

  if (loading) return <LoadingSpinner message="Loading category details..." />;
  if (error && !formData) return <ErrorAlert message={error} onRetry={loadCategory} />;

  const linkedCourses = originalCategory?.coursesCount ?? 0;
  const previewAccent = getAccentStyle(formData.accentColor);

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <Link
            to="/admin/categories"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-600 hover:text-blue-700"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Category List
          </Link>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900">
            Edit Category: {originalCategory?.name}
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Update category details, display order, badge styling, or catalogue visibility.
          </p>
        </div>

        <span
          className={`inline-flex self-start rounded-full px-3 py-1 text-xs font-semibold ${
            formData.isActive
              ? 'bg-emerald-50 text-emerald-700'
              : 'bg-slate-100 text-slate-600'
          }`}
        >
          {formData.isActive ? 'Active' : 'Inactive'} • {linkedCourses} Linked{' '}
          {linkedCourses === 1 ? 'Course' : 'Courses'}
        </span>
      </div>

      {/* Form Card */}
      <form
        onSubmit={handleSubmit}
        className="max-w-4xl space-y-6 rounded-xl border border-slate-200 bg-white p-6"
      >
        {error && <ErrorAlert message={error} />}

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
                required
                value={formData.name}
                onChange={(e) => handleChange('name', e.target.value)}
                className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm text-slate-800 focus:border-blue-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-700">
                URL Slug <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                value={formData.slug}
                onChange={(e) => handleChange('slug', slugifyCategory(e.target.value))}
                className="h-10 w-full rounded-lg border border-slate-200 px-3 font-mono text-sm text-slate-800 focus:border-blue-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-700">
                Short Code / Abbreviation
              </label>
              <input
                type="text"
                maxLength={3}
                value={formData.shortCode}
                onChange={(e) => handleChange('shortCode', e.target.value.toUpperCase())}
                className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm uppercase text-slate-800 focus:border-blue-500 focus:outline-none"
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
              required
              value={formData.description}
              onChange={(e) => handleChange('description', e.target.value)}
              className="w-full rounded-lg border border-slate-200 p-3 text-sm text-slate-800 focus:border-blue-500 focus:outline-none"
            />
          </div>
        </section>

        {/* Badge Appearance & Preview */}
        <section className="space-y-3">
          <h2 className="text-sm font-semibold text-slate-900">
            Badge Appearance &amp; Preview
          </h2>

          <div className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xs font-medium text-slate-600">Accent Color</p>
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

            <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-2xs">
              <div
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-xs font-bold ${previewAccent.badgeBg} ${previewAccent.badgeText}`}
              >
                {formData.shortCode || 'CT'}
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-slate-800">
                  {formData.name || 'Category Name'}
                </p>
                <p className="truncate font-mono text-xs text-slate-400">
                  /{formData.slug || 'category-slug'}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Category Active Status Toggle */}
        <div className="flex items-center justify-between gap-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
          <div>
            <p className="text-sm font-semibold text-slate-900">
              Category Active Status
            </p>
            <p className="mt-0.5 text-xs text-slate-500">
              Visible to students in the course catalogue filter and course creation dropdowns.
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

        {/* Linked Courses Notice */}
        {linkedCourses > 0 && (
          <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50/80 p-4 text-xs leading-relaxed text-amber-800">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
            <p>
              <span className="font-semibold">
                Linked Courses Notice: {linkedCourses}{' '}
                {linkedCourses === 1 ? 'course is' : 'courses are'}
              </span>{' '}
              currently assigned to {originalCategory?.name}. Reassign them to another
              category before permanently deleting, or toggle status off to hide it from
              new enrollments.
            </p>
          </div>
        )}

        {/* Footer Actions */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <button
            type="button"
            onClick={() => {
              setDeleteError('');
              setShowDeleteModal(true);
            }}
            className="h-10 rounded-lg bg-red-600 px-4 text-sm font-medium text-white transition hover:bg-red-700"
          >
            Delete Category
          </button>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => navigate('/admin/categories')}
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
                <div
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${
                    linkedCourses > 0
                      ? 'bg-amber-50 text-amber-600'
                      : 'bg-red-50 text-red-600'
                  }`}
                >
                  <AlertTriangle className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-base font-semibold text-slate-900">
                    {linkedCourses > 0
                      ? 'Cannot Delete Active Category'
                      : `Delete ${originalCategory?.name}?`}
                  </h3>
                  <p className="mt-0.5 text-xs text-slate-500">
                    {linkedCourses > 0
                      ? 'Courses are still linked to this category.'
                      : 'This category will be permanently removed.'}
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

            <p className="mt-4 text-sm text-slate-600">
              {linkedCourses > 0
                ? `${linkedCourses} courses are currently mapped to ${originalCategory?.name}. Please reassign those courses first, or switch Category Active Status off instead.`
                : `Confirm permanent deletion of ${originalCategory?.name} (/${originalCategory?.slug}).`}
            </p>

            {deleteError && (
              <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-xs text-red-600">
                {deleteError}
              </p>
            )}

            <div className="mt-6 flex justify-end gap-2.5">
              <button
                type="button"
                disabled={deleting}
                onClick={() => setShowDeleteModal(false)}
                className="h-9 rounded-lg border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                {linkedCourses > 0 ? 'Got it' : 'Cancel'}
              </button>

              {linkedCourses === 0 && (
                <button
                  type="button"
                  disabled={deleting}
                  onClick={handleDeleteConfirm}
                  className="h-9 rounded-lg bg-red-600 px-4 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-60"
                >
                  {deleting ? 'Deleting...' : 'Confirm Delete'}
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}