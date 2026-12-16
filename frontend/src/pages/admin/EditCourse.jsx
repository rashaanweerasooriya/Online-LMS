import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, ChevronDown, Info, X, Archive } from 'lucide-react';
import courseService, {
  COURSE_CATEGORIES,
  DIFFICULTY_LEVELS,
  ORGANIZATION_OPTIONS,
  AVAILABLE_INSTRUCTORS,
} from '../../services/courseService';
import LoadingSpinner from '../../components/project-specific/LoadingSpinner';
import ErrorAlert from '../../components/project-specific/ErrorAlert';

export default function EditCourse() {
  const { id } = useParams();
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const [formData, setFormData] = useState(null);
  const [originalCourse, setOriginalCourse] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const [instructorQuery, setInstructorQuery] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [showArchiveModal, setShowArchiveModal] = useState(false);
  const [archiving, setArchiving] = useState(false);

  const loadCourse = async () => {
    try {
      setLoading(true);
      setError('');
      const course = await courseService.getCourseById(id);
      setOriginalCourse(course);
      setFormData({
        title: course.title || '',
        organization: course.organization || ORGANIZATION_OPTIONS[0],
        category: course.category || COURSE_CATEGORIES[0],
        level: course.level || 'Intermediate',
        duration: course.duration || '',
        status: course.status || 'Active',
        description: course.description || '',
        enrollmentType: course.enrollmentType || 'Paid',
        fee: String(course.fee ?? 0),
        instructors: course.instructors || [],
        thumbnailUrl: course.thumbnailUrl || '',
      });
    } catch (err) {
      setError(err?.message || 'Unable to load course.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCourse();
  }, [id]);

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleThumbChange = (e) => {
    const file = e.target.files?.[0];
    if (!file || file.size > 3 * 1024 * 1024) return;
    const reader = new FileReader();
    reader.onloadend = () => handleChange('thumbnailUrl', reader.result);
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.title.trim()) return;
    try {
      setSaving(true);
      await courseService.updateCourse(id, formData);
      navigate(`/admin/courses/${id}`);
    } catch (err) {
      setError(err?.message || 'Failed to update course.');
    } finally {
      setSaving(false);
    }
  };

  const handleArchiveToggle = async () => {
    const nextStatus = formData.status === 'Archived' ? 'Active' : 'Archived';
    try {
      setArchiving(true);
      await courseService.updateCourseStatus(id, nextStatus);
      setShowArchiveModal(false);
      navigate(`/admin/courses/${id}`);
    } catch (err) {
      setError(err?.message || 'Failed to update course status.');
    } finally {
      setArchiving(false);
    }
  };

  if (loading) return <LoadingSpinner message="Loading course settings..." />;
  if (error && !formData) return <ErrorAlert message={error} onRetry={loadCourse} />;

  const filteredSuggestions = AVAILABLE_INSTRUCTORS.filter(
    (inst) =>
      !formData.instructors.some((selected) => selected.id === inst.id) &&
      inst.name.toLowerCase().includes(instructorQuery.trim().toLowerCase())
  );

  const enrolledCount = originalCourse?.enrolledCount ?? 0;

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <Link
            to="/admin/courses"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-600 hover:text-blue-700"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Course List
          </Link>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900">
            Edit Course: {originalCourse?.title}
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Update course details, pricing, assigned instructors, or availability status.
          </p>
        </div>

        <span className="inline-flex self-start rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
          {formData.status} • {enrolledCount} Enrolled
        </span>
      </div>

      {/* Form Card */}
      <form
        onSubmit={handleSubmit}
        className="max-w-4xl space-y-6 rounded-xl border border-slate-200 bg-white p-6"
      >
        {error && <ErrorAlert message={error} />}

        {/* Course Thumbnail */}
        <section>
          <h2 className="text-sm font-semibold text-slate-900">Course Thumbnail</h2>
          <div className="mt-4 flex flex-wrap items-center gap-4 border-b border-slate-100 pb-6">
            {formData.thumbnailUrl ? (
              <img
                src={formData.thumbnailUrl}
                alt={formData.title}
                className="h-24 w-40 rounded-xl border border-slate-200 object-cover"
              />
            ) : (
              <div
                className={`flex h-24 w-40 flex-col items-center justify-center rounded-xl px-3 text-center text-white ${
                  originalCourse?.badgeBg || 'bg-blue-600'
                }`}
              >
                <span className="text-xs font-semibold">
                  {originalCourse?.coverTitle || formData.title.slice(0, 16)}
                </span>
                <span className="mt-0.5 text-[11px] text-white/80">
                  {originalCourse?.coverSubtitle || formData.category}
                </span>
              </div>
            )}

            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleThumbChange}
              className="hidden"
            />

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="h-9 rounded-lg border border-slate-200 bg-white px-3.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50"
              >
                Change Thumbnail
              </button>
              <button
                type="button"
                onClick={() => handleChange('thumbnailUrl', '')}
                className="h-9 rounded-lg border border-slate-200 bg-white px-3.5 text-xs font-medium text-red-600 transition hover:bg-red-50"
              >
                Remove
              </button>
            </div>
          </div>
        </section>

        {/* Basic Course Details */}
        <section className="space-y-4 border-b border-slate-100 pb-6">
          <h2 className="text-sm font-semibold text-slate-900">Basic Course Details</h2>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-700">
              Course Title <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              required
              value={formData.title}
              onChange={(e) => handleChange('title', e.target.value)}
              className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm text-slate-800 focus:border-blue-500 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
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
                Course Category <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <select
                  value={formData.category}
                  onChange={(e) => handleChange('category', e.target.value)}
                  className="h-10 w-full appearance-none rounded-lg border border-slate-200 bg-white pl-3 pr-9 text-sm text-slate-800 focus:border-blue-500 focus:outline-none"
                >
                  {COURSE_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-700">
                Difficulty Level <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <select
                  value={formData.level}
                  onChange={(e) => handleChange('level', e.target.value)}
                  className="h-10 w-full appearance-none rounded-lg border border-slate-200 bg-white pl-3 pr-9 text-sm text-slate-800 focus:border-blue-500 focus:outline-none"
                >
                  {DIFFICULTY_LEVELS.map((lvl) => (
                    <option key={lvl} value={lvl}>
                      {lvl}
                    </option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-700">
                Duration <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                value={formData.duration}
                onChange={(e) => handleChange('duration', e.target.value)}
                className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm text-slate-800 focus:border-blue-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-700">
                Course Status
              </label>
              <div className="relative">
                <select
                  value={formData.status}
                  onChange={(e) => handleChange('status', e.target.value)}
                  className="h-10 w-full appearance-none rounded-lg border border-slate-200 bg-white pl-3 pr-9 text-sm text-slate-800 focus:border-blue-500 focus:outline-none"
                >
                  <option value="Active">Active (Published)</option>
                  <option value="Draft">Draft</option>
                  <option value="Archived">Archived</option>
                </select>
                <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              </div>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-700">
              Course Description <span className="text-red-500">*</span>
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

        {/* Enrollment Pricing & Assigned Instructors */}
        <section className="space-y-4">
          <h2 className="text-sm font-semibold text-slate-900">
            Enrollment Pricing &amp; Assigned Instructors
          </h2>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-700">
                Enrollment Type <span className="text-red-500">*</span>
              </label>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    handleChange('enrollmentType', 'Free');
                    handleChange('fee', '0');
                  }}
                  className={`h-10 rounded-lg border text-sm font-medium transition ${
                    formData.enrollmentType === 'Free'
                      ? 'border-blue-600 bg-blue-50 text-blue-700'
                      : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  Free Enrollment
                </button>
                <button
                  type="button"
                  onClick={() => {
                    handleChange('enrollmentType', 'Paid');
                    if (formData.fee === '0') handleChange('fee', '25000');
                  }}
                  className={`h-10 rounded-lg border text-sm font-medium transition ${
                    formData.enrollmentType === 'Paid'
                      ? 'border-blue-600 bg-blue-50 text-blue-700'
                      : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  Paid Enrollment
                </button>
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-700">
                Course Fee (LKR) <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                min="0"
                disabled={formData.enrollmentType === 'Free'}
                value={formData.enrollmentType === 'Free' ? '0' : formData.fee}
                onChange={(e) => handleChange('fee', e.target.value)}
                className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm text-slate-800 disabled:bg-slate-50 disabled:text-slate-400 focus:border-blue-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="relative">
            <label className="mb-1.5 block text-xs font-medium text-slate-700">
              Assigned Instructors <span className="text-red-500">*</span>
            </label>

            <div className="flex min-h-11 flex-wrap items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 focus-within:border-blue-500">
              {formData.instructors.map((inst) => (
                <span
                  key={inst.id}
                  className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-xs font-medium text-blue-700"
                >
                  {inst.name}
                  <button
                    type="button"
                    onClick={() =>
                      handleChange(
                        'instructors',
                        formData.instructors.filter((item) => item.id !== inst.id)
                      )
                    }
                    className="rounded-full hover:text-blue-900"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </span>
              ))}

              <input
                type="text"
                value={instructorQuery}
                onFocus={() => setShowSuggestions(true)}
                onBlur={() => setTimeout(() => setShowSuggestions(false), 150)}
                onChange={(e) => {
                  setInstructorQuery(e.target.value);
                  setShowSuggestions(true);
                }}
                placeholder="+ Add another instructor..."
                className="min-w-[180px] flex-1 border-none bg-transparent text-xs text-slate-700 placeholder:text-slate-400 focus:outline-none"
              />
            </div>

            {showSuggestions && filteredSuggestions.length > 0 && (
              <div className="absolute z-20 mt-1 max-h-48 w-full overflow-y-auto rounded-lg border border-slate-200 bg-white py-1 shadow-lg">
                {filteredSuggestions.map((inst) => (
                  <button
                    key={inst.id}
                    type="button"
                    onMouseDown={() => {
                      handleChange('instructors', [...formData.instructors, inst]);
                      setInstructorQuery('');
                      setShowSuggestions(false);
                    }}
                    className="flex w-full items-center justify-between px-3 py-2 text-left text-xs hover:bg-blue-50"
                  >
                    <span className="font-medium text-slate-800">{inst.name}</span>
                    <span className="text-slate-400">{inst.qualification}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Archive Policy Banner */}
        <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50/80 p-4 text-xs leading-relaxed text-amber-800">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
          <p>
            <span className="font-semibold">Archive Policy:</span> This course has{' '}
            <span className="font-semibold">{enrolledCount} active enrollments</span>.
            Permanent deletion is disabled to protect student academic history and
            certificates; use <span className="font-semibold">Archive Course</span> instead.
          </p>
        </div>

        {/* Footer Actions */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <button
            type="button"
            onClick={() => setShowArchiveModal(true)}
            className="h-10 rounded-lg border border-amber-300 bg-white px-4 text-sm font-medium text-amber-700 transition hover:bg-amber-50"
          >
            {formData.status === 'Archived' ? 'Restore Course' : 'Archive Course'}
          </button>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => navigate('/admin/courses')}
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

      {/* Archive Confirmation Modal */}
      {showArchiveModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4">
          <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-xl">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-amber-50 text-amber-600">
                  <Archive className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-base font-semibold text-slate-900">
                    {formData.status === 'Archived'
                      ? `Restore ${originalCourse?.title}?`
                      : `Archive ${originalCourse?.title}?`}
                  </h3>
                  <p className="mt-0.5 text-xs text-slate-500">
                    Existing student enrollment history remains intact.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowArchiveModal(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-6 flex justify-end gap-2.5">
              <button
                type="button"
                disabled={archiving}
                onClick={() => setShowArchiveModal(false)}
                className="h-9 rounded-lg border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={archiving}
                onClick={handleArchiveToggle}
                className="h-9 rounded-lg bg-amber-600 px-4 text-sm font-medium text-white hover:bg-amber-700 disabled:opacity-60"
              >
                {archiving
                  ? 'Updating...'
                  : formData.status === 'Archived'
                  ? 'Confirm Restore'
                  : 'Confirm Archive'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}