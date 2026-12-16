import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Building2,
  CheckCircle2,
  Users,
  BookOpen,
  Plus,
  Search,
  Eye,
  Pencil,
  Trash2,
  ChevronDown,
  AlertTriangle,
  X,
} from 'lucide-react';
import organizationService, {
  ORGANIZATION_TYPES,
  getOrgCode,
} from '../../services/organizationService';
import StatusBadge from '../../components/project-specific/StatusBadge';
import LoadingSpinner from '../../components/project-specific/LoadingSpinner';
import ErrorAlert from '../../components/project-specific/ErrorAlert';

const PAGE_SIZE = 5;

const TYPE_BADGE_STYLES = {
  'Training Center': 'bg-blue-50 text-blue-600',
  'Educational Institution': 'bg-slate-100 text-slate-600',
  'Private Academy': 'bg-indigo-50 text-indigo-600',
};

export default function OrganizationManagement() {
  const navigate = useNavigate();

  const [organizations, setOrganizations] = useState([]);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Filters & pagination
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [currentPage, setCurrentPage] = useState(1);

  // Delete modal
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadOrganizations = async () => {
    try {
      setLoading(true);
      setError('');
      const res = await organizationService.getOrganizations();
      setOrganizations(res.organizations || []);
      setSummary(res.summary || null);
    } catch (err) {
      setError(err?.message || 'Failed to load organizations.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrganizations();
  }, []);

  const filteredOrganizations = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return organizations.filter((org) => {
      const matchesSearch =
        !q ||
        org.name.toLowerCase().includes(q) ||
        org.city.toLowerCase().includes(q) ||
        org.email.toLowerCase().includes(q);
      const matchesType = typeFilter === 'All' || org.type === typeFilter;
      const matchesStatus = statusFilter === 'All' || org.status === statusFilter;
      return matchesSearch && matchesType && matchesStatus;
    });
  }, [organizations, searchQuery, typeFilter, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredOrganizations.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);

  const paginatedOrganizations = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filteredOrganizations.slice(start, start + PAGE_SIZE);
  }, [filteredOrganizations, safePage]);

  const handleReset = () => {
    setSearchQuery('');
    setTypeFilter('All');
    setStatusFilter('All');
    setCurrentPage(1);
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      setDeleting(true);
      await organizationService.deleteOrganization(deleteTarget.id);
      setDeleteTarget(null);
      await loadOrganizations();
    } catch (err) {
      setError(err?.message || 'Failed to delete organization.');
    } finally {
      setDeleting(false);
    }
  };

  if (loading && organizations.length === 0) {
    return <LoadingSpinner message="Loading organizations..." />;
  }

  if (error && organizations.length === 0) {
    return <ErrorAlert message={error} onRetry={loadOrganizations} />;
  }

  const kpiCards = [
    {
      label: 'Total Organizations',
      value: (summary?.totalOrganizations ?? organizations.length).toLocaleString(),
      subtext: 'Multi-tenant workspaces',
      icon: Building2,
      iconBg: 'bg-blue-50',
      iconColor: 'text-blue-600',
    },
    {
      label: 'Active Institutions',
      value: (summary?.activeInstitutions ?? 0).toLocaleString(),
      subtext: `${summary?.pendingVerification ?? 0} pending verification`,
      icon: CheckCircle2,
      iconBg: 'bg-emerald-50',
      iconColor: 'text-emerald-600',
    },
    {
      label: 'Total Org Members',
      value: (summary?.totalOrgMembers ?? 0).toLocaleString(),
      subtext: 'Instructors & students',
      icon: Users,
      iconBg: 'bg-blue-50',
      iconColor: 'text-blue-600',
    },
    {
      label: 'Organization Courses',
      value: (summary?.organizationCourses ?? 0).toLocaleString(),
      subtext: 'Separated per institution',
      icon: BookOpen,
      iconBg: 'bg-amber-50',
      iconColor: 'text-amber-600',
    },
  ];

  const startIndex =
    filteredOrganizations.length === 0 ? 0 : (safePage - 1) * PAGE_SIZE + 1;
  const endIndex = Math.min(safePage * PAGE_SIZE, filteredOrganizations.length);

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            Organizations
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Manage registered educational institutions, training centers, and isolated academic workspaces.
          </p>
        </div>

        <button
          type="button"
          onClick={() => navigate('/admin/organizations/add')}
          className="inline-flex h-10 items-center gap-2 self-start rounded-lg bg-blue-600 px-4 text-sm font-medium text-white shadow-xs transition hover:bg-blue-700 sm:self-auto"
        >
          <Plus className="h-4 w-4" />
          Register Organization
        </button>
      </div>

      {error && <ErrorAlert message={error} onRetry={loadOrganizations} />}

      {/* 4 Summary Cards */}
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
              placeholder="Search organization name, city, or email..."
              className="h-10 w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 text-sm text-slate-700 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative">
              <select
                value={typeFilter}
                onChange={(e) => {
                  setTypeFilter(e.target.value);
                  setCurrentPage(1);
                }}
                aria-label="Filter by organization type"
                className="h-10 appearance-none rounded-lg border border-slate-200 bg-white pl-3 pr-8 text-sm text-slate-700 focus:border-blue-500 focus:outline-none"
              >
                <option value="All">All Types</option>
                {ORGANIZATION_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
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
                <option value="Pending">Pending</option>
                <option value="Inactive">Inactive</option>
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
          <table className="w-full min-w-[860px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/80 text-xs font-semibold text-slate-600">
                <th className="py-3 pl-5 pr-4">Organization</th>
                <th className="px-4 py-3">Type</th>
                <th className="px-4 py-3">Contact &amp; Location</th>
                <th className="px-4 py-3">Members</th>
                <th className="px-4 py-3">Courses</th>
                <th className="px-4 py-3">Status</th>
                <th className="py-3 pl-4 pr-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {paginatedOrganizations.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-sm text-slate-500">
                    No organizations match your current search or filter criteria.
                  </td>
                </tr>
              ) : (
                paginatedOrganizations.map((org) => (
                  <tr key={org.id} className="transition hover:bg-slate-50/60">
                    <td className="py-3.5 pl-5 pr-4">
                      <div className="flex items-center gap-3">
                        {org.logoUrl ? (
                          <img
                            src={org.logoUrl}
                            alt={org.name}
                            className="h-9 w-9 shrink-0 rounded-lg border border-slate-200 object-cover"
                          />
                        ) : (
                          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-xs font-bold text-blue-600">
                            {org.code || getOrgCode(org.name)}
                          </div>
                        )}
                        <div className="min-w-0">
                          <p className="truncate font-semibold text-slate-800">
                            {org.name}
                          </p>
                          <p className="truncate text-xs text-slate-500">
                            {org.email}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-4 py-3.5">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${
                          TYPE_BADGE_STYLES[org.type] || 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {org.type}
                      </span>
                    </td>

                    <td className="px-4 py-3.5 text-slate-600">
                      {org.phone} • {org.city}
                    </td>

                    <td className="px-4 py-3.5 font-medium text-slate-700">
                      {org.membersCount.toLocaleString()}
                    </td>

                    <td className="px-4 py-3.5 font-medium text-slate-700">
                      {org.coursesCount}
                    </td>

                    <td className="px-4 py-3.5">
                      <StatusBadge status={org.status} />
                    </td>

                    <td className="py-3.5 pl-4 pr-5">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          title="View organization details"
                          onClick={() => navigate(`/admin/organizations/${org.id}`)}
                          className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-600"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          title="Edit organization"
                          onClick={() => navigate(`/admin/organizations/${org.id}/edit`)}
                          className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-blue-600 transition hover:border-blue-200 hover:bg-blue-50"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          title="Delete organization"
                          onClick={() => setDeleteTarget(org)}
                          className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-red-500 transition hover:border-red-200 hover:bg-red-50"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer */}
        <div className="flex flex-col items-center justify-between gap-3 border-t border-slate-200 px-5 py-3.5 text-xs text-slate-500 sm:flex-row">
          <p>
            Showing <span className="font-medium text-slate-700">{startIndex}</span> to{' '}
            <span className="font-medium text-slate-700">{endIndex}</span> of{' '}
            <span className="font-medium text-slate-700">
              {filteredOrganizations.length}
            </span>{' '}
            organizations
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
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-red-50 text-red-600">
                  <AlertTriangle className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-base font-semibold text-slate-900">
                    Delete Organization
                  </h3>
                  <p className="mt-0.5 text-xs text-slate-500">
                    This action removes the workspace permanently.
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

            <p className="mt-4 text-sm text-slate-600">
              Are you sure you want to delete{' '}
              <span className="font-semibold text-slate-900">{deleteTarget.name}</span>{' '}
              ({deleteTarget.id})?
            </p>

            <div className="mt-6 flex justify-end gap-2.5">
              <button
                type="button"
                disabled={deleting}
                onClick={() => setDeleteTarget(null)}
                className="h-9 rounded-lg border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={handleConfirmDelete}
                className="h-9 rounded-lg bg-red-600 px-4 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-60"
              >
                {deleting ? 'Deleting...' : 'Delete Organization'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}