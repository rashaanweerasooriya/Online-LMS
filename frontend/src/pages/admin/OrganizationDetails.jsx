import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Plus } from 'lucide-react';
import organizationService, { getOrgCode } from '../../services/organizationService';
import StatusBadge from '../../components/project-specific/StatusBadge';
import LoadingSpinner from '../../components/project-specific/LoadingSpinner';
import ErrorAlert from '../../components/project-specific/ErrorAlert';

const ROLE_BADGE_STYLES = {
  Instructor: 'bg-blue-50 text-blue-600',
  Student: 'bg-slate-100 text-slate-600',
  Administrator: 'bg-indigo-50 text-indigo-600',
};

export default function OrganizationDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [org, setOrg] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('members');

  const loadOrganization = async () => {
    try {
      setLoading(true);
      setError('');
      const data = await organizationService.getOrganizationById(id);
      setOrg(data);
    } catch (err) {
      setError(err?.message || 'Unable to load organization details.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrganization();
  }, [id]);

  if (loading) return <LoadingSpinner message="Loading organization details..." />;
  if (error && !org) return <ErrorAlert message={error} onRetry={loadOrganization} />;

  const fullAddress = [org.streetAddress, org.city, org.province]
    .filter(Boolean)
    .join(', ');

  const displayWebsite = org.website
    ? org.website.replace(/^https?:\/\//i, '')
    : 'Not provided';

  const kpiCards = [
    {
      label: 'Instructors',
      value: (org.instructorsCount ?? 0).toLocaleString(),
      subtext: 'Verified lecturers',
    },
    {
      label: 'Students',
      value: (org.studentsCount ?? 0).toLocaleString(),
      subtext: 'Enrolled learners',
    },
    {
      label: 'Active Courses',
      value: (org.coursesCount ?? 0).toLocaleString(),
      subtext: `${org.paidCoursesCount ?? 0} paid • ${org.freeCoursesCount ?? 0} free`,
    },
    {
      label: 'Active Enrollments',
      value: (org.activeEnrollments ?? 0).toLocaleString(),
      subtext: `${org.avgCompletion ?? 0}% avg completion`,
    },
  ];

  const members = org.members || [];
  const courses = org.courses || [];
  const academicRecords = org.academicRecords || [];

  return (
    <div className="space-y-5">
      <Link
        to="/admin/organizations"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-600 hover:text-blue-700"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to Organization List
      </Link>

      {/* Organization Header Card */}
      <div className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          {org.logoUrl ? (
            <img
              src={org.logoUrl}
              alt={org.name}
              className="h-14 w-14 rounded-xl border border-slate-200 object-cover"
            />
          ) : (
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-lg font-bold text-blue-600">
              {org.code || getOrgCode(org.name)}
            </div>
          )}

          <div>
            <h1 className="text-xl font-bold text-slate-900">{org.name}</h1>
            <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-slate-500">
              <span className="inline-flex rounded-full bg-blue-50 px-2.5 py-0.5 font-medium text-blue-600">
                {org.type}
              </span>
              <StatusBadge status={org.status} />
              <span>• ID: {org.id}</span>
              <span>• Registered {org.registeredDate}</span>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => navigate('/admin/users/add')}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-4 text-xs font-medium text-slate-700 transition hover:bg-slate-50"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Member
          </button>

          <button
            type="button"
            onClick={() => navigate(`/admin/organizations/${org.id}/edit`)}
            className="h-9 rounded-lg bg-blue-600 px-4 text-xs font-medium text-white shadow-xs transition hover:bg-blue-700"
          >
            Edit Organization
          </button>
        </div>
      </div>

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {kpiCards.map((card) => (
          <div
            key={card.label}
            className="rounded-xl border border-slate-200 bg-white p-5"
          >
            <p className="text-xs font-medium text-slate-500">{card.label}</p>
            <p className="mt-2 text-2xl font-bold tracking-tight text-slate-900">
              {card.value}
            </p>
            <p className="mt-1.5 text-xs text-slate-500">{card.subtext}</p>
          </div>
        ))}
      </div>

      {/* Two Info Cards */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* Contact & Address Information */}
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <h2 className="border-b border-slate-100 pb-3 text-sm font-semibold text-slate-900">
            Contact &amp; Address Information
          </h2>

          <dl className="mt-3 space-y-3 text-sm">
            <div className="flex items-center justify-between gap-4">
              <dt className="text-slate-500">Official Email</dt>
              <dd className="font-medium text-slate-800">{org.email}</dd>
            </div>
            <div className="flex items-center justify-between gap-4">
              <dt className="text-slate-500">Phone Number</dt>
              <dd className="font-medium text-slate-800">{org.phone}</dd>
            </div>
            <div className="flex items-center justify-between gap-4">
              <dt className="text-slate-500">Website</dt>
              <dd className="font-medium text-slate-800">
                {org.website ? (
                  <a
                    href={org.website}
                    target="_blank"
                    rel="noreferrer"
                    className="text-slate-800 hover:text-blue-600"
                  >
                    {displayWebsite}
                  </a>
                ) : (
                  'Not provided'
                )}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-4">
              <dt className="text-slate-500">Registration Code</dt>
              <dd className="font-medium text-slate-800">
                {org.registrationCode || '—'}
              </dd>
            </div>
            <div className="flex items-start justify-between gap-4">
              <dt className="shrink-0 text-slate-500">Address</dt>
              <dd className="text-right font-medium text-slate-800">
                {fullAddress || '—'}
              </dd>
            </div>
          </dl>
        </div>

        {/* About Organization */}
        <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5">
          <div>
            <h2 className="border-b border-slate-100 pb-3 text-sm font-semibold text-slate-900">
              About Organization
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-600">
              {org.description}
            </p>
          </div>

          <div className="mt-4 rounded-lg border border-blue-100 bg-blue-50/70 p-3.5 text-xs leading-relaxed text-blue-700">
            <span className="font-semibold">
              Multi-Organization Data Isolation Active:
            </span>{' '}
            Users, courses, enrollments, and academic records for {org.name} are strictly
            separated from other organizations.
          </div>
        </div>
      </div>

      {/* Bottom Tabbed Card */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-3.5">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setActiveTab('members')}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-medium transition ${
                activeTab === 'members'
                  ? 'bg-blue-50 font-semibold text-blue-600'
                  : 'text-slate-600 hover:bg-slate-50'
              }`}
            >
              Organization Members ({org.membersCount ?? members.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('courses')}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-medium transition ${
                activeTab === 'courses'
                  ? 'bg-blue-50 font-semibold text-blue-600'
                  : 'text-slate-600 hover:bg-slate-50'
              }`}
            >
              Courses ({org.coursesCount ?? courses.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('records')}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-medium transition ${
                activeTab === 'records'
                  ? 'bg-blue-50 font-semibold text-blue-600'
                  : 'text-slate-600 hover:bg-slate-50'
              }`}
            >
              Academic Records
            </button>
          </div>

          <Link
            to="/admin/users"
            className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:text-blue-700"
          >
            Manage All Members
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {/* Tab 1: Members */}
        {activeTab === 'members' && (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/80 text-xs font-semibold text-slate-600">
                  <th className="py-3 pl-5 pr-4">Member Name</th>
                  <th className="px-4 py-3">Email Address</th>
                  <th className="px-4 py-3">Role</th>
                  <th className="px-4 py-3">Joined Date</th>
                  <th className="py-3 pl-4 pr-5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {members.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-10 text-center text-sm text-slate-500">
                      No members registered under this organization yet.
                    </td>
                  </tr>
                ) : (
                  members.map((member) => (
                    <tr key={member.id} className="hover:bg-slate-50/60">
                      <td className="py-3.5 pl-5 pr-4 font-semibold text-slate-800">
                        {member.name}
                      </td>
                      <td className="px-4 py-3.5 text-slate-600">{member.email}</td>
                      <td className="px-4 py-3.5">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${
                            ROLE_BADGE_STYLES[member.role] ||
                            'bg-slate-100 text-slate-600'
                          }`}
                        >
                          {member.role}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-slate-500">
                        {member.joinedDate}
                      </td>
                      <td className="py-3.5 pl-4 pr-5">
                        <StatusBadge status={member.status} />
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* Tab 2: Courses */}
        {activeTab === 'courses' && (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/80 text-xs font-semibold text-slate-600">
                  <th className="py-3 pl-5 pr-4">Course Title</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Instructor</th>
                  <th className="px-4 py-3">Enrolled</th>
                  <th className="py-3 pl-4 pr-5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {courses.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-10 text-center text-sm text-slate-500">
                      No courses created inside this organization workspace yet.
                    </td>
                  </tr>
                ) : (
                  courses.map((course) => (
                    <tr key={course.id} className="hover:bg-slate-50/60">
                      <td className="py-3.5 pl-5 pr-4 font-semibold text-slate-800">
                        {course.title}
                      </td>
                      <td className="px-4 py-3.5 text-slate-600">{course.category}</td>
                      <td className="px-4 py-3.5 text-slate-600">
                        {course.instructor}
                      </td>
                      <td className="px-4 py-3.5 text-slate-600">{course.enrolled}</td>
                      <td className="py-3.5 pl-4 pr-5">
                        <StatusBadge status={course.status} />
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* Tab 3: Academic Records */}
        {activeTab === 'records' && (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/80 text-xs font-semibold text-slate-600">
                  <th className="py-3 pl-5 pr-4">Batch / Cohort</th>
                  <th className="px-4 py-3">Completed Learners</th>
                  <th className="px-4 py-3">Certificates Issued</th>
                  <th className="px-4 py-3">Average Score</th>
                  <th className="py-3 pl-4 pr-5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {academicRecords.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-10 text-center text-sm text-slate-500">
                      No archived academic records available for this organization yet.
                    </td>
                  </tr>
                ) : (
                  academicRecords.map((record) => (
                    <tr key={record.id} className="hover:bg-slate-50/60">
                      <td className="py-3.5 pl-5 pr-4 font-semibold text-slate-800">
                        {record.batch}
                      </td>
                      <td className="px-4 py-3.5 text-slate-600">
                        {record.completedLearners}
                      </td>
                      <td className="px-4 py-3.5 text-slate-600">
                        {record.certificatesIssued}
                      </td>
                      <td className="px-4 py-3.5 font-medium text-slate-700">
                        {record.avgScore}
                      </td>
                      <td className="py-3.5 pl-4 pr-5">
                        <StatusBadge status={record.status} />
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}