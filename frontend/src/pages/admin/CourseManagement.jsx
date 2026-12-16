import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  BookOpen,
  CheckCircle2,
  CreditCard,
  Archive,
  Plus,
  Search,
  Eye,
  Pencil,
  ChevronDown,
  RotateCcw,
  X,
} from 'lucide-react';
import courseService, {
  COURSE_CATEGORIES,
  DIFFICULTY_LEVELS,
  getCourseCode,
} from '../../services/courseService';
import LoadingSpinner from '../../components/project-specific/LoadingSpinner';
import ErrorAlert from '../../components/project-specific/ErrorAlert';

const PAGE_SIZE = 5;

const COURSE_STATUS_STYLES = {
  Active: 'bg-emerald-50 text-emerald-700',
  Draft: 'bg-amber-50 text-amber-700',
  Archived: 'bg-slate-100 text-slate-600',
};

export default function CourseManagement() {
  const navigate = useNavigate();

  const [courses, setCourses] = useState([]);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Filters & pagination
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [levelFilter, setLevelFilter] = useState('All');
  const [pricingFilter, setPricingFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [currentPage, setCurrentPage] = useState(1);

  // Archive/Restore modal
  const [archiveTarget, setArchiveTarget] = useState(null);
  const [updatingStatus, setUpdatingStatus] = useState(false);

  const loadCourses = async () => {
    try {
      setLoading(true);
      setError('');
      const res = await courseService.getCourses();
      setCourses(res.courses || []);
      setSummary(res.summary || null);
    } catch (err) {
      setError(err?.message || 'Failed to load courses.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCourses();
  }, []);

  const filteredCourses = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return courses.filter((course) => {
      const instructorNames = (course.instructors || [])
        .map((i) => i.name.toLowerCase())
        .join(' ');
      const matchesSearch =
        !q ||
        course.title.toLowerCase().includes(q) ||
        course.organization.toLowerCase().includes(q) ||
        course.category.toLowerCase().includes(q) ||
        instructorNames.includes(q);
      const matchesCategory =
        categoryFilter === 'All' || course.category === categoryFilter;
      const matchesLevel = levelFilter === 'All' || course.level === levelFilter;
      const matchesPricing =
        pricingFilter === 'All' || course.enrollmentType === pricingFilter;
      const matchesStatus = statusFilter === 'All' || course.status === statusFilter;

      return (
        matchesSearch &&
        matchesCategory &&
        matchesLevel &&
        matchesPricing &&
        matchesStatus
      );
    });
  }, [courses, searchQuery, categoryFilter, levelFilter, pricingFilter, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredCourses.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);

  const paginatedCourses = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filteredCourses.slice(start, start + PAGE_SIZE);
  }, [filteredCourses, safePage]);

  const handleConfirmArchiveToggle = async () => {
    if (!archiveTarget) return;
    const nextStatus = archiveTarget.status === 'Archived' ? 'Active' : 'Archived';
    try {
      setUpdatingStatus(true);
      await courseService.updateCourseStatus(archiveTarget.id, nextStatus);
      setArchiveTarget(null);
      await loadCourses();
    } catch (err) {
      setError(err?.message || 'Failed to update course status.');
    } finally {
      setUpdatingStatus(false);
    }
  };

  if (loading && courses.length === 0) {
    return <LoadingSpinner message="Loading courses..." />;
  }

  if (error && courses.length === 0) {
    return <ErrorAlert message={error} onRetry={loadCourses} />;
  }

  const kpiCards = [
    {
      label: 'Total Courses',
      value: (summary?.totalCourses ?? courses.length).toLocaleString(),
      subtext: `Across ${summary?.organizationsCount ?? 0} organizations`,
      icon: BookOpen,
      iconBg: 'bg-blue-50',
      iconColor: 'text-blue-600',
    },
    {
      label: 'Published & Active',
      value: (summary?.publishedActive ?? 0).toLocaleString(),
      subtext: 'Open for enrollment',
      icon: CheckCircle2,
      iconBg: 'bg-emerald-50',
      iconColor: 'text-emerald-600',
    },
    {
      label: 'Paid / Free Split',
      value: `${summary?.paidCount ?? 0} / ${summary?.freeCount ?? 0}`,
      subtext: `${summary?.paidCount ?? 0} paid • ${summary?.freeCount ?? 0} free courses`,
      icon: CreditCard,
      iconBg: 'bg-amber-50',
      iconColor: 'text-amber-600',
    },
    {
      label: 'Archived Courses',
      value: (summary?.archivedCourses ?? 0).toLocaleString(),
      subtext: 'Preserved enrollment history',
      icon: Archive,
      iconBg: 'bg-slate-100',
      iconColor: 'text-slate-600',
    },
  ];

  const startIndex = filteredCourses.length === 0 ? 0 : (safePage - 1) * PAGE_SIZE + 1;
  const endIndex = Math.min(safePage * PAGE_SIZE, filteredCourses.length);

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            Courses
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Create, edit, archive courses, configure pricing, and assign authorized instructors.
          </p>
        </div>

        <button
          type="button"
          onClick={() => navigate('/admin/courses/add')}
          className="inline-flex h-10 items-center gap-2 self-start rounded-lg bg-blue-600 px-4 text-sm font-medium text-white shadow-xs transition hover:bg-blue-700 sm:self-auto"
        >
          <Plus className="h-4 w-4" />
          Create Course
        </button>
      </div>

      {error && <ErrorAlert message={error} onRetry={loadCourses} />}

      {/* 4 Summary KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {kpiCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="rounded-xl border border-slate-200 bg-white p-5"
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs font-medium text-slate-500">{card.label}</p>
                  <p className="mt-2.5 text-2xl font-bold tracking-tight text-slate-900">
                    {card.value}
                  </p>
                </div>
                <div
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${card.iconBg}`}
                >
                  <Icon className={`h-4 w-4 ${card.iconColor}`} />
                </div>
              </div>
              <p className="mt-2 text-xs text-slate-500">{card.subtext}</p>
            </div>
          );
        })}
      </div>

      {/* Courses Table Card */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        {/* Search & 4 Filters Toolbar */}
        <div className="flex flex-col gap-3 border-b border-slate-200 p-4 xl:flex-row xl:items-center xl:justify-between">
          <div className="relative w-full xl:max-w-xs">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Search course title or keyword..."
              className="h-10 w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 text-sm text-slate-700 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative">
              <select
                value={categoryFilter}
                onChange={(e) => {
                  setCategoryFilter(e.target.value);
                  setCurrentPage(1);
                }}
                aria-label="Filter by category"
                className="h-10 appearance-none rounded-lg border border-slate-200 bg-white pl-3 pr-8 text-sm text-slate-700 focus:border-blue-500 focus:outline-none"
              >
                <option value="All">All Categories</option>
                {COURSE_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            </div>

            <div className="relative">
              <select
                value={levelFilter}
                onChange={(e) => {
                  setLevelFilter(e.target.value);
                  setCurrentPage(1);
                }}
                aria-label="Filter by level"
                className="h-10 appearance-none rounded-lg border border-slate-200 bg-white pl-3 pr-8 text-sm text-slate-700 focus:border-blue-500 focus:outline-none"
              >
                <option value="All">All Levels</option>
                {DIFFICULTY_LEVELS.map((lvl) => (
                  <option key={lvl} value={lvl}>
                    {lvl}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            </div>

            <div className="relative">
              <select
                value={pricingFilter}
                onChange={(e) => {
                  setPricingFilter(e.target.value);
                  setCurrentPage(1);
                }}
                aria-label="Filter by pricing"
                className="h-10 appearance-none rounded-lg border border-slate-200 bg-white pl-3 pr-8 text-sm text-slate-700 focus:border-blue-500 focus:outline-none"
              >
                <option value="All">All Pricing</option>
                <option value="Paid">Paid</option>
                <option value="Free">Free</option>
              </select>
              <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            </div>

            <div className="relative">
              <select
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setCurrentPage(1);
                }}
                aria-label="Filter by status"
                className="h-10 appearance-none rounded-lg border border-slate-200 bg-white pl-3 pr-8 text-sm text-slate-700 focus:border-blue-500 focus:outline-none"
              >
                <option value="All">All Statuses</option>
                <option value="Active">Active</option>
                <option value="Draft">Draft</option>
                <option value="Archived">Archived</option>
              </select>
              <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            </div>
          </div>
        </div>

        {/* Courses Table */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[920px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/80 text-xs font-semibold text-slate-600">
                <th className="py-3 pl-5 pr-4">Course</th>
                <th className="px-4 py-3">Category &amp; Level</th>
                <th className="px-4 py-3">Assigned Instructors</th>
                <th className="px-4 py-3">Pricing</th>
                <th className="px-4 py-3">Enrolled</th>
                <th className="px-4 py-3">Status</th>
                <th className="py-3 pl-4 pr-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {paginatedCourses.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-sm text-slate-500">
                    No courses match your current search or filters.
                  </td>
                </tr>
              ) : (
                paginatedCourses.map((course) => {
                  const instructorsLabel =
                    course.instructors?.length > 0
                      ? course.instructors
                          .map((i) => i.shortName || i.name)
                          .join(', ')
                      : 'Unassigned';

                  return (
                    <tr key={course.id} className="transition hover:bg-slate-50/60">
                      <td className="py-3.5 pl-5 pr-4">
                        <div className="flex items-center gap-3">
                          {course.thumbnailUrl ? (
                            <img
                              src={course.thumbnailUrl}
                              alt={course.title}
                              className="h-9 w-11 shrink-0 rounded-lg object-cover"
                            />
                          ) : (
                            <div
                              className={`flex h-9 w-11 shrink-0 items-center justify-center rounded-lg text-xs font-bold text-white ${
                                course.badgeBg || 'bg-blue-600'
                              }`}
                            >
                              {course.code || getCourseCode(course.title)}
                            </div>
                          )}
                          <div className="min-w-0">
                            <p className="truncate font-semibold text-slate-800">
                              {course.title}
                            </p>
                            <p className="truncate text-xs text-slate-500">
                              {course.organization} • {course.shortDuration || course.duration}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-4 py-3.5">
                        <p className="font-medium text-slate-700">{course.category}</p>
                        <p className="text-xs text-slate-500">{course.level}</p>
                      </td>

                      <td className="px-4 py-3.5 text-slate-600">
                        {instructorsLabel}
                      </td>

                      <td className="px-4 py-3.5">
                        {course.enrollmentType === 'Free' || Number(course.fee) === 0 ? (
                          <span className="inline-flex rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-medium text-blue-600">
                            Free
                          </span>
                        ) : (
                          <span className="font-semibold text-slate-800">
                            LKR {Number(course.fee).toLocaleString()}
                          </span>
                        )}
                      </td>

                      <td className="px-4 py-3.5 font-medium text-slate-700">
                        {course.enrolledCount}
                      </td>

                      <td className="px-4 py-3.5">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${
                            COURSE_STATUS_STYLES[course.status] ||
                            'bg-slate-100 text-slate-600'
                          }`}
                        >
                          {course.status}
                        </span>
                      </td>

                      <td className="py-3.5 pl-4 pr-5">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            title="View course details"
                            onClick={() => navigate(`/admin/courses/${course.id}`)}
                            className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-600"
                          >
                            <Eye className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            title="Edit course"
                            onClick={() => navigate(`/admin/courses/${course.id}/edit`)}
                            className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-blue-600 transition hover:border-blue-200 hover:bg-blue-50"
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            title={
                              course.status === 'Archived'
                                ? 'Restore course'
                                : 'Archive course'
                            }
                            onClick={() => setArchiveTarget(course)}
                            className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-amber-600 transition hover:border-amber-200 hover:bg-amber-50"
                          >
                            {course.status === 'Archived' ? (
                              <RotateCcw className="h-4 w-4" />
                            ) : (
                              <Archive className="h-4 w-4" />
                            )}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer */}
        <div className="flex flex-col items-center justify-between gap-3 border-t border-slate-200 px-5 py-3.5 text-xs text-slate-500 sm:flex-row">
          <p>
            Showing <span className="font-medium text-slate-700">{startIndex}</span> to{' '}
            <span className="font-medium text-slate-700">{endIndex}</span> of{' '}
            <span className="font-medium text-slate-700">{filteredCourses.length}</span>{' '}
            courses
          </p>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              className="h-8 rounded-lg border border-slate-200 px-3 text-xs font-medium text-slate-600 transition hover:bg-slate-50 disabled:opacity-40"
            >
              Prev
            </button>

            {Array.from({ length: totalPages }, (_, idx) => idx + 1).map((pageNum) => (
              <button
                key={pageNum}
                type="button"
                onClick={() => setCurrentPage(pageNum)}
                className={`h-8 min-w-8 rounded-lg border px-2.5 text-xs font-medium transition ${
                  pageNum === safePage
                    ? 'border-blue-600 bg-blue-600 text-white'
                    : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                {pageNum}
              </button>
            ))}

            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              className="h-8 rounded-lg border border-slate-200 px-3 text-xs font-medium text-slate-600 transition hover:bg-slate-50 disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      </div>

      {/* Archive / Restore Confirmation Modal */}
      {archiveTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4">
          <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-xl">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-amber-50 text-amber-600">
                  <Archive className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-base font-semibold text-slate-900">
                    {archiveTarget.status === 'Archived'
                      ? 'Restore Course'
                      : 'Archive Course'}
                  </h3>
                  <p className="mt-0.5 text-xs text-slate-500">
                    Enrollment history and certificates are always preserved.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setArchiveTarget(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className="mt-4 text-sm text-slate-600">
              {archiveTarget.status === 'Archived' ? (
                <>
                  Make <span className="font-semibold text-slate-900">{archiveTarget.title}</span>{' '}
                  active again and visible in the student catalogue?
                </>
              ) : (
                <>
                  Archive <span className="font-semibold text-slate-900">{archiveTarget.title}</span>?
                  New enrollments will be paused while existing learners keep access to records.
                </>
              )}
            </p>

            <div className="mt-6 flex justify-end gap-2.5">
              <button
                type="button"
                disabled={updatingStatus}
                onClick={() => setArchiveTarget(null)}
                className="h-9 rounded-lg border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={updatingStatus}
                onClick={handleConfirmArchiveToggle}
                className="h-9 rounded-lg bg-amber-600 px-4 text-sm font-medium text-white hover:bg-amber-700 disabled:opacity-60"
              >
                {updatingStatus
                  ? 'Updating...'
                  : archiveTarget.status === 'Archived'
                  ? 'Restore Course'
                  : 'Archive Course'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}