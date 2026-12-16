import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import adminService, { getInitials } from '../../services/adminService';
import StatusBadge from '../../components/project-specific/StatusBadge';
import LoadingSpinner from '../../components/project-specific/LoadingSpinner';
import ErrorAlert from '../../components/project-specific/ErrorAlert';

export default function UserDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [toggling, setToggling] = useState(false);

  const loadUser = async () => {
    try {
      setLoading(true);
      setError('');
      const data = await adminService.getUserById(id);
      setUser(data);
    } catch (err) {
      setError(err?.message || 'Unable to load user details.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUser();
  }, [id]);

  const handleToggleStatus = async () => {
    if (!user) return;
    const nextStatus = user.status === 'Active' ? 'Inactive' : 'Active';
    try {
      setToggling(true);
      const updated = await adminService.toggleUserStatus(user.id, nextStatus);
      setUser(updated);
    } catch (err) {
      setError(err?.message || 'Failed to update account status.');
    } finally {
      setToggling(false);
    }
  };

  if (loading) return <LoadingSpinner message="Loading user details..." />;
  if (error && !user) return <ErrorAlert message={error} onRetry={loadUser} />;

  const courses = user.assignedCourses || [];
  const isActive = user.status === 'Active';

  return (
    <div className="space-y-5">
      <Link
        to="/admin/users"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-600 hover:text-blue-700"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to User List
      </Link>

      {error && <ErrorAlert message={error} />}

      {/* Profile Header Card */}
      <div className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          {user.avatarUrl ? (
            <img
              src={user.avatarUrl}
              alt={user.fullName}
              className="h-16 w-16 rounded-full object-cover"
            />
          ) : (
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-blue-50 text-lg font-bold text-blue-600">
              {getInitials(user.fullName)}
            </div>
          )}

          <div>
            <h1 className="text-xl font-bold text-slate-900">{user.fullName}</h1>
            <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-slate-500">
              <span className="inline-flex rounded-full bg-blue-50 px-2.5 py-0.5 font-medium text-blue-600">
                {user.role}
              </span>
              <StatusBadge status={user.status} />
              <span>• User ID: {user.id}</span>
              <span>• Joined {user.joinedDate}</span>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            disabled={toggling}
            onClick={handleToggleStatus}
            className={`h-9 rounded-lg border px-4 text-xs font-medium transition disabled:opacity-60 ${
              isActive
                ? 'border-red-200 bg-white text-red-600 hover:bg-red-50'
                : 'border-emerald-200 bg-white text-emerald-700 hover:bg-emerald-50'
            }`}
          >
            {toggling
              ? 'Updating...'
              : isActive
              ? 'Deactivate Account'
              : 'Activate Account'}
          </button>

          <button
            type="button"
            onClick={() => navigate(`/admin/users/${user.id}/edit`)}
            className="h-9 rounded-lg bg-blue-600 px-4 text-xs font-medium text-white shadow-xs transition hover:bg-blue-700"
          >
            Edit User
          </button>
        </div>
      </div>

      {/* Two Info Cards */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* Personal & Account Information */}
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <h2 className="border-b border-slate-100 pb-3 text-sm font-semibold text-slate-900">
            Personal &amp; Account Information
          </h2>

          <dl className="mt-3 space-y-3 text-sm">
            <div className="flex items-center justify-between gap-4">
              <dt className="text-slate-500">Full Name</dt>
              <dd className="font-medium text-slate-800">{user.fullName}</dd>
            </div>
            <div className="flex items-center justify-between gap-4">
              <dt className="text-slate-500">Email Address</dt>
              <dd className="font-medium text-slate-800">{user.email}</dd>
            </div>
            <div className="flex items-center justify-between gap-4">
              <dt className="text-slate-500">Phone Number</dt>
              <dd className="font-medium text-slate-800">{user.phone || '—'}</dd>
            </div>
            <div className="flex items-center justify-between gap-4">
              <dt className="text-slate-500">Organization</dt>
              <dd className="font-medium text-slate-800">{user.organization}</dd>
            </div>
            <div className="flex items-center justify-between gap-4">
              <dt className="text-slate-500">Last Login</dt>
              <dd className="font-medium text-slate-800">{user.lastLogin}</dd>
            </div>
            <div className="flex items-center justify-between gap-4">
              <dt className="text-slate-500">Email Verification</dt>
              <dd
                className={`font-semibold ${
                  user.emailVerified ? 'text-emerald-600' : 'text-amber-600'
                }`}
              >
                {user.emailVerified ? 'Verified' : 'Pending Verification'}
              </dd>
            </div>
          </dl>
        </div>

        {/* Professional Qualifications */}
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <h2 className="border-b border-slate-100 pb-3 text-sm font-semibold text-slate-900">
            Professional Qualifications
          </h2>

          <dl className="mt-3 space-y-3 text-sm">
            <div className="flex items-center justify-between gap-4">
              <dt className="text-slate-500">Highest Qualification</dt>
              <dd className="font-medium text-slate-800">
                {user.qualification || 'Not provided'}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-4">
              <dt className="text-slate-500">Area of Expertise</dt>
              <dd className="font-medium text-slate-800">
                {user.expertise || 'Not provided'}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-4">
              <dt className="text-slate-500">
                {user.role === 'Student' ? 'Enrolled Courses' : 'Assigned Courses'}
              </dt>
              <dd className="font-medium text-slate-800">
                {courses.length} Active {courses.length === 1 ? 'Course' : 'Courses'}
              </dd>
            </div>
            {user.role === 'Instructor' && (
              <div className="flex items-center justify-between gap-4">
                <dt className="text-slate-500">Total Enrolled Students</dt>
                <dd className="font-medium text-slate-800">
                  {user.totalStudents} Students
                </dd>
              </div>
            )}
          </dl>

          {user.bio && (
            <p className="mt-4 border-t border-slate-100 pt-3 text-xs leading-relaxed text-slate-500">
              {user.bio}
            </p>
          )}
        </div>
      </div>

      {/* Assigned / Enrolled Courses Table */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <h2 className="text-sm font-semibold text-slate-900">
            {user.role === 'Student' ? 'Enrolled Courses' : 'Assigned Courses'}
          </h2>
          <span className="text-xs text-slate-400">
            {courses.length} {courses.length === 1 ? 'course' : 'courses'}{' '}
            {user.role === 'Student' ? 'enrolled' : 'assigned'}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/80 text-xs font-semibold text-slate-600">
                <th className="py-3 pl-5 pr-4">Course Title</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Enrolled Students</th>
                <th className="px-4 py-3">Completion Rate</th>
                <th className="py-3 pl-4 pr-5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {courses.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-10 text-center text-sm text-slate-500">
                    No courses assigned to this user yet.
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
                      {course.enrolledStudents}
                    </td>
                    <td className="px-4 py-3.5 text-slate-600">
                      {course.completionRate}%
                    </td>
                    <td className="py-3.5 pl-4 pr-5">
                      <StatusBadge status={course.status} />
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}