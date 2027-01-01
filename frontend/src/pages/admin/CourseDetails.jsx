import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Plus, X } from "lucide-react";
import courseService from "../../services/courseService";
import useCourseFlow from "../../hooks/useCourseFlow";
import LoadingSpinner from "../../components/project-specific/LoadingSpinner";
import ErrorAlert from "../../components/project-specific/ErrorAlert";

const STATUS_STYLES = {
  Active: "bg-emerald-50 text-emerald-700",
  Draft: "bg-amber-50 text-amber-700",
  Archived: "bg-slate-100 text-slate-600",
  Published: "bg-emerald-50 text-emerald-700",
};

export default function CourseDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [togglingStatus, setTogglingStatus] = useState(false);

  // Assign Instructor Modal
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [selectedInstructorId, setSelectedInstructorId] = useState("");
  const [assigning, setAssigning] = useState(false);
  const instructorList = useCourseFlow(
    showAssignModal
      ? "/admin/users?role=INSTRUCTOR&status=ACTIVE&limit=100"
      : null,
  );
  const availableInstructors = instructorList.data?.users ?? [];

  const loadCourse = async () => {
    try {
      setLoading(true);
      setError("");
      const data = await courseService.getCourseById(id);
      setCourse(data);
    } catch (err) {
      setError(err?.message || "Unable to load course details.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCourse();
  }, [id]);

  const handleToggleArchive = async () => {
    if (!course) return;
    const nextStatus = course.status === "Archived" ? "Active" : "Archived";
    try {
      setTogglingStatus(true);
      const updated = await courseService.updateCourseStatus(
        course.id,
        nextStatus,
      );
      setCourse(updated);
    } catch (err) {
      setError(err?.message || "Failed to update course status.");
    } finally {
      setTogglingStatus(false);
    }
  };

  const handleAssignInstructor = async () => {
    const inst = availableInstructors.find(
      (i) => String(i.id) === selectedInstructorId,
    );
    if (!inst) return;
    try {
      setAssigning(true);
      const updated = await courseService.assignInstructor(course.id, inst);
      setCourse(updated);
      setSelectedInstructorId("");
      setShowAssignModal(false);
    } catch (err) {
      setError(err?.message || "Failed to assign instructor.");
    } finally {
      setAssigning(false);
    }
  };

  const handleRemoveInstructor = async (instructorId) => {
    try {
      const updated = await courseService.removeInstructor(
        course.id,
        instructorId,
      );
      setCourse(updated);
    } catch (err) {
      setError(err?.message || "Failed to remove instructor.");
    }
  };

  if (loading) return <LoadingSpinner message="Loading course details..." />;
  if (error && !course)
    return <ErrorAlert message={error} onRetry={loadCourse} />;

  const unassignedInstructors = availableInstructors.filter(
    (inst) =>
      !(course.instructors || []).some((assigned) => assigned.id === inst.id),
  );

  const pricingText =
    course.enrollmentType === "Free" || Number(course.fee) === 0
      ? "Free Enrollment"
      : `Paid: LKR ${Number(course.fee).toLocaleString()}`;

  const kpiCards = [
    {
      label: "Enrolled Students",
      value: (course.enrolledCount ?? 0).toLocaleString(),
      subtext: `${course.pendingApprovals ?? 0} pending approvals`,
    },
    {
      label: "Modules & Lessons",
      value: `${course.modulesCount ?? 0} / ${course.lessonsCount ?? 0}`,
      subtext: `${course.totalHours ?? 0} total learning hours`,
    },
    {
      label: "Avg Completion Rate",
      value: `${course.completionRate ?? 0}%`,
      subtext: `${course.certificatesIssued ?? 0} certificates issued`,
    },
    {
      label: "Course Revenue",
      value: `LKR ${Number(course.revenue ?? 0).toLocaleString()}`,
      subtext: "Verified enrollments",
    },
  ];

  const modules = course.modules || [];
  const instructors = course.instructors || [];

  return (
    <div className="space-y-5">
      <Link
        to="/admin/courses"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-600 hover:text-blue-700"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to Course List
      </Link>

      {error && <ErrorAlert message={error} />}

      {/* Course Header Card */}
      <div className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-5 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          {course.thumbnailUrl ? (
            <img
              src={course.thumbnailUrl}
              alt={course.title}
              className="h-20 w-32 shrink-0 rounded-xl border border-slate-200 object-cover"
            />
          ) : (
            <div
              className={`flex h-20 w-32 shrink-0 flex-col items-center justify-center rounded-xl px-2 text-center text-white ${
                course.badgeBg || "bg-blue-600"
              }`}
            >
              <span className="text-xs font-semibold">
                {course.coverTitle || course.code}
              </span>
              <span className="mt-0.5 text-[10px] text-white/80">
                {course.id}
              </span>
            </div>
          )}

          <div>
            <h1 className="text-xl font-bold text-slate-900">{course.title}</h1>
            <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-slate-500">
              <span className="inline-flex rounded-full bg-blue-50 px-2.5 py-0.5 font-medium text-blue-600">
                {course.category}
              </span>
              <span className="inline-flex rounded-full bg-amber-50 px-2.5 py-0.5 font-medium text-amber-700">
                {course.level}
              </span>
              <span
                className={`inline-flex rounded-full px-2.5 py-0.5 font-medium ${
                  STATUS_STYLES[course.status] || "bg-slate-100 text-slate-600"
                }`}
              >
                {course.status}
              </span>
              <span>• {course.organization}</span>
              <span className="font-medium text-slate-700">
                • {pricingText}
              </span>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            disabled={togglingStatus}
            onClick={handleToggleArchive}
            className="h-9 rounded-lg border border-slate-200 bg-white px-4 text-xs font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-60"
          >
            {togglingStatus
              ? "Updating..."
              : course.status === "Archived"
                ? "Restore Course"
                : "Archive Course"}
          </button>

          <button
            type="button"
            onClick={() => navigate(`/admin/courses/${course.id}/edit`)}
            className="h-9 rounded-lg bg-blue-600 px-4 text-xs font-medium text-white shadow-xs transition hover:bg-blue-700"
          >
            Edit Course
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

      {/* Middle Row: Course Overview & Assigned Instructors */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-5">
        {/* Course Overview (3 cols) */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 lg:col-span-3">
          <h2 className="border-b border-slate-100 pb-3 text-sm font-semibold text-slate-900">
            Course Overview
          </h2>

          <p className="mt-3 text-sm leading-relaxed text-slate-600">
            {course.description}
          </p>

          <dl className="mt-5 grid grid-cols-1 gap-4 border-t border-slate-100 pt-4 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-xs text-slate-400">Organization</dt>
              <dd className="mt-1 font-medium text-slate-800">
                {course.organization}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-400">Duration</dt>
              <dd className="mt-1 font-medium text-slate-800">
                {course.duration}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-400">Enrollment Model</dt>
              <dd className="mt-1 font-medium text-slate-800">
                {course.enrollmentType === "Free"
                  ? "Free Enrollment"
                  : `Paid (LKR ${Number(course.fee).toLocaleString()})`}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-400">Created On</dt>
              <dd className="mt-1 font-medium text-slate-800">
                {course.createdOn}
              </dd>
            </div>
          </dl>
        </div>

        {/* Assigned Instructors (2 cols) */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 lg:col-span-2">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h2 className="text-sm font-semibold text-slate-900">
              Assigned Instructors ({instructors.length})
            </h2>
            <button
              type="button"
              onClick={() => {
                setSelectedInstructorId("");
                setShowAssignModal(true);
              }}
              className="inline-flex h-8 items-center gap-1 rounded-lg bg-blue-600 px-3 text-xs font-medium text-white transition hover:bg-blue-700"
            >
              <Plus className="h-3.5 w-3.5" />
              Assign Instructor
            </button>
          </div>

          <div className="mt-4 space-y-3">
            {instructors.length === 0 ? (
              <p className="py-6 text-center text-xs text-slate-500">
                No instructors assigned yet. Click Assign Instructor to add one.
              </p>
            ) : (
              instructors.map((inst) => (
                <div
                  key={inst.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 p-3"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blue-50 text-xs font-bold text-blue-600">
                      {inst.initials || inst.name.slice(0, 2).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-slate-800">
                        {inst.name}
                      </p>
                      <p className="truncate text-xs text-slate-500">
                        {inst.roleTitle || "Instructor"} • {inst.qualification}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleRemoveInstructor(inst.id)}
                    className="h-7 shrink-0 rounded-lg border border-red-200 bg-white px-2.5 text-xs font-medium text-red-600 transition hover:bg-red-50"
                  >
                    Remove
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Course Modules Summary Table */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <h2 className="text-sm font-semibold text-slate-900">
            Course Modules Summary
          </h2>
          <span className="text-xs text-slate-400">
            {course.modulesCount ?? modules.length} modules •{" "}
            {course.lessonsCount ?? 0} published lessons
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[680px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/80 text-xs font-semibold text-slate-600">
                <th className="py-3 pl-5 pr-4">Module</th>
                <th className="px-4 py-3">Lessons</th>
                <th className="px-4 py-3">Quizzes / Assignments</th>
                <th className="px-4 py-3">Duration</th>
                <th className="py-3 pl-4 pr-5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {modules.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="py-10 text-center text-sm text-slate-500"
                  >
                    No modules have been published for this course yet.
                  </td>
                </tr>
              ) : (
                modules.map((mod) => (
                  <tr key={mod.id} className="hover:bg-slate-50/60">
                    <td className="py-3.5 pl-5 pr-4 font-semibold text-slate-800">
                      {mod.title}
                    </td>
                    <td className="px-4 py-3.5 text-slate-600">
                      {mod.lessons} Lessons
                    </td>
                    <td className="px-4 py-3.5 text-slate-600">
                      {mod.assessments}
                    </td>
                    <td className="px-4 py-3.5 text-slate-600">
                      {mod.duration}
                    </td>
                    <td className="py-3.5 pl-4 pr-5">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${
                          STATUS_STYLES[mod.status] ||
                          "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {mod.status}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Assign Instructor Modal */}
      {showAssignModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4">
          <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-xl">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-base font-semibold text-slate-900">
                  Assign Instructor
                </h3>
                <p className="mt-0.5 text-xs text-slate-500">
                  Select an authorized lecturer to teach {course.title}.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowAssignModal(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4">
              {instructorList.loading ? (
                <p role="status" className="text-xs text-slate-500">
                  Loading instructors…
                </p>
              ) : instructorList.error ? (
                <p role="alert" className="text-xs text-red-700">
                  {instructorList.error}
                </p>
              ) : unassignedInstructors.length === 0 ? (
                <p className="rounded-lg bg-slate-50 p-3 text-xs text-slate-500">
                  No active instructors are available to assign.
                </p>
              ) : (
                <select
                  value={selectedInstructorId}
                  onChange={(e) => setSelectedInstructorId(e.target.value)}
                  className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-800 focus:border-blue-500 focus:outline-none"
                >
                  <option value="">Choose an instructor...</option>
                  {unassignedInstructors.map((inst) => (
                    <option key={inst.id} value={inst.id}>
                      {inst.name}
                      {inst.qualification ? ` — ${inst.qualification}` : ""}
                    </option>
                  ))}
                </select>
              )}
            </div>

            <div className="mt-6 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setShowAssignModal(false)}
                className="h-9 rounded-lg border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={!selectedInstructorId || assigning}
                onClick={handleAssignInstructor}
                className="h-9 rounded-lg bg-blue-600 px-4 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
              >
                {assigning ? "Assigning..." : "Assign"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
