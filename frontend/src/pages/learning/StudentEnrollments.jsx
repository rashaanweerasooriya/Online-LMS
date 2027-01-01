import { useState } from "react";
import { Info, Search } from "lucide-react";
import { Link } from "react-router-dom";
import Table from "../../components/common/Table";
import ConfirmModal from "../../components/project-specific/ConfirmModal";
import StatusBadge from "../../components/project-specific/StatusBadge";
import { useAuth } from "../../context/AuthContext";
import useCourseFlow from "../../hooks/useCourseFlow";
import { getApiErrorMessage } from "../../services/api";
import {
  cancelCourseEnrollment,
  courseFlowPaths,
  enrollmentForDisplay,
} from "../../services/courseFlowApi";
import {
  cancelEnrollmentRequest,
  catalogueCourses,
  cataloguePath,
  coursePrice,
  hasEnrollmentAccess,
  previewEnrollmentApproval,
  readEnrollmentRequests,
} from "../../services/studentCatalogueStore";
import { CourseIcon } from "./StudentCourseCatalogue";

const courseById = new Map(
  catalogueCourses.map((course) => [course.id, course]),
);
const dateFormat = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Colombo",
  day: "numeric",
  month: "short",
  year: "numeric",
});

const statusLabel = {
  active: "Active",
  pending: "Pending",
  approved: "Approved",
  revoked: "Cancelled or revoked",
};

const actionButton =
  "inline-flex min-h-9 items-center justify-center rounded-xl border border-slate-200 px-3 text-xs font-medium hover:bg-slate-50";

function StudentEnrollmentList({ userId, preview }) {
  const [demoRequests, setDemoRequests] = useState(() =>
    preview ? readEnrollmentRequests(userId, true) : [],
  );
  const { data, error, loading, reload } = useCourseFlow(
    preview ? null : courseFlowPaths.enrollments,
  );
  const requests = preview
    ? demoRequests
    : (data ?? []).map(enrollmentForDisplay);
  const [selected, setSelected] = useState(null);
  const [feedback, setFeedback] = useState(null);

  const rows = preview
    ? requests
        .map((request) => ({
          ...request,
          id: request.courseId,
          course: courseById.get(request.courseId),
        }))
        .filter(({ course }) => course)
    : requests;

  async function applyChange(action, id, message) {
    try {
      if (preview) {
        setDemoRequests(action(userId, id, true));
      } else {
        await cancelCourseEnrollment(id);
        reload();
      }
      setFeedback({ message });
    } catch (actionError) {
      setFeedback({
        message: preview
          ? actionError.message
          : getApiErrorMessage(actionError),
        error: true,
      });
    }
  }

  const columns = [
    {
      key: "course",
      label: "Course",
      render: ({ course }) => (
        <div className="flex items-center gap-3 font-semibold text-slate-900">
          <CourseIcon
            course={course}
            className="size-8 shrink-0 rounded-lg [&_svg]:size-4"
          />
          {course.title}
        </div>
      ),
    },
    {
      key: "requestedAt",
      label: "Requested on",
      render: ({ requestedAt }) =>
        Number.isFinite(Date.parse(requestedAt)) ? (
          <time dateTime={requestedAt}>
            {dateFormat.format(new Date(requestedAt))}
          </time>
        ) : (
          "—"
        ),
    },
    {
      key: "price",
      label: "Fee",
      render: ({ course }) => coursePrice(course.price),
    },
    {
      key: "status",
      label: "Status",
      render: ({ status }) => (
        <StatusBadge
          status={
            !preview && status === "approved"
              ? "Completed"
              : (statusLabel[status] ?? status)
          }
          variant={status}
        />
      ),
    },
    {
      key: "actions",
      label: "Actions",
      align: "right",
      render: (request) => {
        const { course, status } = request;

        if (hasEnrollmentAccess(request)) {
          return (
            <Link
              className="font-medium text-blue-700 hover:underline"
              to={`${cataloguePath}/${course.id}`}
              aria-label={`View course: ${course.title}`}
            >
              View course
            </Link>
          );
        }

        if (status !== "pending") return null;

        return (
          <div className="flex flex-wrap justify-end gap-2">
            <button
              type="button"
              className={actionButton}
              onClick={() => setSelected(request)}
              aria-label={`Cancel request for ${course.title}`}
            >
              Cancel request
            </button>
            {preview && course.price === 0 && (
              <button
                type="button"
                className={`${actionButton} text-blue-700`}
                onClick={() =>
                  applyChange(
                    previewEnrollmentApproval,
                    course.id,
                    "Demo enrollment approved.",
                  )
                }
              >
                Preview approval
              </button>
            )}
          </div>
        );
      },
    },
  ];

  return (
    <div className="space-y-5 text-sm text-slate-900">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-slate-600">
          Track submitted requests and course access.
        </p>
        <Link
          to={cataloguePath}
          className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-blue-600 px-4 font-medium text-white hover:bg-blue-700"
        >
          <Search className="size-4" aria-hidden="true" /> Browse courses
        </Link>
      </div>

      {feedback && (
        <p
          role={feedback.error ? "alert" : "status"}
          className={`rounded-lg px-3 py-2 ${feedback.error ? "bg-red-50 text-red-800" : "bg-emerald-50 text-emerald-800"}`}
        >
          {feedback.message}
        </p>
      )}

      <section
        className="overflow-hidden rounded-2xl border border-slate-200 bg-white"
        aria-labelledby="enrollment-heading"
      >
        <header className="px-5 py-4">
          <h2 id="enrollment-heading" className="text-[15px] font-semibold">
            Enrollment status
          </h2>
          <p className="mt-0.5 text-xs text-slate-600">
            Review your course requests
          </p>
        </header>
        {loading ? (
          <p role="status" className="px-5 pb-4">
            Loading enrollment requests…
          </p>
        ) : error ? (
          <p role="alert" className="px-5 pb-4 text-red-800">
            {error}
          </p>
        ) : (
          <Table
            data={rows}
            columns={columns}
            className="rounded-none border-x-0 border-b-0 [&_tbody_tr]:h-16"
            emptyTitle="No enrollment requests"
            emptyDescription="Browse the catalogue and request enrollment in a course."
            aria-labelledby="enrollment-heading"
          />
        )}
      </section>

      <aside className="flex items-start gap-3 rounded-2xl border border-blue-100 bg-blue-50 px-4 py-3 text-[13px] text-slate-700">
        <Info
          className="mt-0.5 size-4 shrink-0 text-blue-700"
          aria-hidden="true"
        />
        <p>
          Pending requests appear in My Courses after approval. Paid courses
          require verified payment.
          {preview &&
            " For pending free courses, use Preview approval to try the approved state."}
        </p>
      </aside>

      <ConfirmModal
        isOpen={Boolean(selected)}
        title="Cancel enrollment request?"
        message={`Cancel your request to enroll in ${selected?.course.title ?? "this course"}?`}
        confirmText="Cancel request"
        cancelText="Keep request"
        onCancel={() => setSelected(null)}
        onConfirm={() => {
          applyChange(
            cancelEnrollmentRequest,
            selected.id,
            "Enrollment request cancelled.",
          );
          setSelected(null);
        }}
      />
    </div>
  );
}

export default function StudentEnrollments() {
  const { user, token } = useAuth();
  const userId = user?.id ?? user?.email ?? "student";
  const preview = token === "demo-jwt-student";

  return (
    <StudentEnrollmentList
      key={`${userId}:${preview}`}
      userId={userId}
      preview={preview}
    />
  );
}
