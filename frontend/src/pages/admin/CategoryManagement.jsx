import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Tag,
  CheckCircle2,
  BookOpen,
  Star,
  Plus,
  Search,
  Pencil,
  Trash2,
  ChevronDown,
  AlertTriangle,
  X,
} from 'lucide-react';
import categoryService, { getAccentStyle } from '../../services/categoryService';
import LoadingSpinner from '../../components/project-specific/LoadingSpinner';
import ErrorAlert from '../../components/project-specific/ErrorAlert';

const PAGE_SIZE = 5;

const STATUS_BADGE_STYLES = {
  Active: 'bg-emerald-50 text-emerald-700',
  Inactive: 'bg-slate-100 text-slate-600',
};

export default function CategoryManagement() {
  const navigate = useNavigate();

  const [categories, setCategories] = useState([]);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Filters, sorting & pagination
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [sortBy, setSortBy] = useState('order');
  const [currentPage, setCurrentPage] = useState(1);

  // Delete modal
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleteError, setDeleteError] = useState('');
  const [deleting, setDeleting] = useState(false);

  const loadCategories = async () => {
    try {
      setLoading(true);
      setError('');
      const res = await categoryService.getCategories();
      setCategories(res.categories || []);
      setSummary(res.summary || null);
    } catch (err) {
      setError(err?.message || 'Failed to load categories.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCategories();
  }, []);

  const filteredAndSorted = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = categories.filter((cat) => {
      const matchesSearch =
        !q ||
        cat.name.toLowerCase().includes(q) ||
        cat.slug.toLowerCase().includes(q) ||
        cat.shortCode.toLowerCase().includes(q);
      const matchesStatus = statusFilter === 'All' || cat.status === statusFilter;
      return matchesSearch && matchesStatus;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'name') return a.name.localeCompare(b.name);
      if (sortBy === 'courses') return (b.coursesCount || 0) - (a.coursesCount || 0);
      return (a.displayOrder || 0) - (b.displayOrder || 0);
    });
  }, [categories, searchQuery, statusFilter, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filteredAndSorted.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);

  const paginatedCategories = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filteredAndSorted.slice(start, start + PAGE_SIZE);
  }, [filteredAndSorted, safePage]);

  const handleReset = () => {
    setSearchQuery('');
    setStatusFilter('All');
    setSortBy('order');
    setCurrentPage(1);
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      setDeleting(true);
      setDeleteError('');
      await categoryService.deleteCategory(deleteTarget.id);
      setDeleteTarget(null);
      await loadCategories();
    } catch (err) {
      setDeleteError(err?.message || 'Failed to delete category.');
    } finally {
      setDeleting(false);
    }
  };

  if (loading && categories.length === 0) {
    return <LoadingSpinner message="Loading course categories..." />;
  }

  if (error && categories.length === 0) {
    return <ErrorAlert message={error} onRetry={loadCategories} />;
  }

  const kpiCards = [
    {
      label: 'Total Categories',
      value: (summary?.totalCategories ?? categories.length).toLocaleString(),
      subtext: 'Academic & skill domains',
      icon: Tag,
      iconBg: 'bg-blue-50',
      iconColor: 'text-blue-600',
    },
    {
      label: 'Active Categories',
      value: (summary?.activeCategories ?? 0).toLocaleString(),
      subtext: 'Visible in student catalogue',
      icon: CheckCircle2,
      iconBg: 'bg-emerald-50',
      iconColor: 'text-emerald-600',
    },
    {
      label: 'Categorized Courses',
      value: (summary?.categorizedCourses ?? 0).toLocaleString(),
      subtext: '100% courses mapped',
      icon: BookOpen,
      iconBg: 'bg-blue-50',
      iconColor: 'text-blue-600',
    },
    {
      label: 'Top Category',
      value: summary?.topCategoryName || '—',
      subtext: `${summary?.topCategoryCourses ?? 0} courses • ${(
        summary?.topCategoryStudents ?? 0
      ).toLocaleString()} students`,
      icon: Star,
      iconBg: 'bg-amber-50',
      iconColor: 'text-amber-500',
    },
  ];

  const startIndex =
    filteredAndSorted.length === 0 ? 0 : (safePage - 1) * PAGE_SIZE + 1;
  const endIndex = Math.min(safePage * PAGE_SIZE, filteredAndSorted.length);

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            Course Categories
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Create, organize, and manage academic categories used for course classification and student catalogue browsing.
          </p>
        </div>

        <button
          type="button"
          onClick={() => navigate('/admin/categories/add')}
          className="inline-flex h-10 items-center gap-2 self-start rounded-lg bg-blue-600 px-4 text-sm font-medium text-white shadow-xs transition hover:bg-blue-700 sm:self-auto"
        >
          <Plus className="h-4 w-4" />
          Add Category
        </button>
      </div>

      {error && <ErrorAlert message={error} onRetry={loadCategories} />}

      {/* 4 Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {kpiCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="rounded-xl border border-slate-200 bg-white p-5"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-xs font-medium text-slate-500">{card.label}</p>
                  <p className="mt-2.5 truncate text-2xl font-bold tracking-tight text-slate-900">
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

      {/* Table Card */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        {/* Toolbar */}
        <div className="flex flex-col gap-3 border-b border-slate-200 p-4 md:flex-row md:items-center md:justify-between">
          <div className="relative w-full md:max-w-sm">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Search category name or slug..."
              className="h-10 w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 text-sm text-slate-700 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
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
                <option value="Inactive">Inactive</option>
              </select>
              <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            </div>

            <div className="relative">
              <select
                value={sortBy}
                onChange={(e) => {
                  setSortBy(e.target.value);
                  setCurrentPage(1);
                }}
                aria-label="Sort categories"
                className="h-10 appearance-none rounded-lg border border-slate-200 bg-white pl-3 pr-8 text-sm text-slate-700 focus:border-blue-500 focus:outline-none"
              >
                <option value="order">Sort: Display Order</option>
                <option value="name">Sort: Name (A–Z)</option>
                <option value="courses">Sort: Most Courses</option>
              </select>
              <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            </div>

            <button
              type="button"
              onClick={handleReset}
              className="h-10 rounded-lg border border-slate-200 bg-white px-3.5 text-sm font-medium text-slate-600 transition hover:bg-slate-50"
            >
              Reset
            </button>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/80 text-xs font-semibold text-slate-600">
                <th className="py-3 pl-5 pr-4">Category &amp; Slug</th>
                <th className="px-4 py-3">Description</th>
                <th className="px-4 py-3">Courses</th>
                <th className="px-4 py-3">Order</th>
                <th className="px-4 py-3">Status</th>
                <th className="py-3 pl-4 pr-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {paginatedCategories.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-sm text-slate-500">
                    No categories match your current search or filter criteria.
                  </td>
                </tr>
              ) : (
                paginatedCategories.map((cat) => {
                  const accent = getAccentStyle(cat.accentColor);
                  return (
                    <tr key={cat.id} className="transition hover:bg-slate-50/60">
                      <td className="py-3.5 pl-5 pr-4">
                        <div className="flex items-center gap-3">
                          <div
                            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-xs font-bold ${accent.badgeBg} ${accent.badgeText}`}
                          >
                            {cat.shortCode}
                          </div>
                          <div className="min-w-0">
                            <p className="truncate font-semibold text-slate-800">
                              {cat.name}
                            </p>
                            <p className="truncate font-mono text-xs text-slate-400">
                              /{cat.slug}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="max-w-xs px-4 py-3.5 text-xs leading-relaxed text-slate-600">
                        <p className="line-clamp-2">{cat.description}</p>
                      </td>

                      <td className="px-4 py-3.5">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${
                            cat.coursesCount > 0
                              ? 'bg-blue-50 text-blue-600'
                              : 'bg-slate-100 text-slate-500'
                          }`}
                        >
                          {cat.coursesCount}{' '}
                          {cat.coursesCount === 1 ? 'Course' : 'Courses'}
                        </span>
                      </td>

                      <td className="px-4 py-3.5 font-medium text-slate-600">
                        #{cat.displayOrder}
                      </td>

                      <td className="px-4 py-3.5">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${
                            STATUS_BADGE_STYLES[cat.status] ||
                            'bg-slate-100 text-slate-600'
                          }`}
                        >
                          {cat.status}
                        </span>
                      </td>

                      <td className="py-3.5 pl-4 pr-5">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            title="Edit category"
                            onClick={() => navigate(`/admin/categories/${cat.id}/edit`)}
                            className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-blue-600 transition hover:border-blue-200 hover:bg-blue-50"
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            title="Delete category"
                            onClick={() => {
                              setDeleteError('');
                              setDeleteTarget(cat);
                            }}
                            className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-red-500 transition hover:border-red-200 hover:bg-red-50"
                          >
                            <Trash2 className="h-4 w-4" />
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
            <span className="font-medium text-slate-700">{filteredAndSorted.length}</span>{' '}
            categories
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

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4">
          <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-xl">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${
                    deleteTarget.coursesCount > 0
                      ? 'bg-amber-50 text-amber-600'
                      : 'bg-red-50 text-red-600'
                  }`}
                >
                  <AlertTriangle className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-base font-semibold text-slate-900">
                    {deleteTarget.coursesCount > 0
                      ? 'Category Has Linked Courses'
                      : 'Delete Category'}
                  </h3>
                  <p className="mt-0.5 text-xs text-slate-500">
                    {deleteTarget.coursesCount > 0
                      ? 'Reassignment required before deletion.'
                      : 'This action cannot be undone.'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {deleteTarget.coursesCount > 0 ? (
              <p className="mt-4 text-sm text-slate-600">
                <span className="font-semibold text-slate-900">
                  {deleteTarget.coursesCount} courses
                </span>{' '}
                are currently assigned to{' '}
                <span className="font-semibold text-slate-900">{deleteTarget.name}</span>.
                Reassign them to another category first, or edit the category to toggle its
                status off.
              </p>
            ) : (
              <p className="mt-4 text-sm text-slate-600">
                Are you sure you want to permanently delete{' '}
                <span className="font-semibold text-slate-900">{deleteTarget.name}</span>{' '}
                (<span className="font-mono text-xs">/{deleteTarget.slug}</span>)?
              </p>
            )}

            {deleteError && (
              <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-xs text-red-600">
                {deleteError}
              </p>
            )}

            <div className="mt-6 flex justify-end gap-2.5">
              <button
                type="button"
                disabled={deleting}
                onClick={() => setDeleteTarget(null)}
                className="h-9 rounded-lg border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                {deleteTarget.coursesCount > 0 ? 'Close' : 'Cancel'}
              </button>

              {deleteTarget.coursesCount > 0 ? (
                <button
                  type="button"
                  onClick={() => {
                    const targetId = deleteTarget.id;
                    setDeleteTarget(null);
                    navigate(`/admin/categories/${targetId}/edit`);
                  }}
                  className="h-9 rounded-lg bg-blue-600 px-4 text-sm font-medium text-white hover:bg-blue-700"
                >
                  Edit Category
                </button>
              ) : (
                <button
                  type="button"
                  disabled={deleting}
                  onClick={handleConfirmDelete}
                  className="h-9 rounded-lg bg-red-600 px-4 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-60"
                >
                  {deleting ? 'Deleting...' : 'Delete Category'}
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}