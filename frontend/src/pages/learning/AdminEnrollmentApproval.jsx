import { useState } from "react";
import Table from "../../components/common/Table";
import ConfirmModal from "../../components/project-specific/ConfirmModal";
import { useAuth } from "../../context/AuthContext";
import useCourseFlow from "../../hooks/useCourseFlow";
import { getApiErrorMessage } from "../../services/api";
import {
  approveCourseEnrollment,
  courseFlowPaths,
  enrollmentForDisplay,
} from "../../services/courseFlowApi";
import {
  approveDemoEnrollment,
  coursePrice,
  demoAdminEnrollmentRequests,
} from "../../services/studentCatalogueStore";

export default function AdminEnrollmentApproval() {
  const { token } = useAuth();
  const preview = token === "demo-jwt-admin";

  const [demoRequests, setDemoRequests] = useState(() =>
    preview ? demoAdminEnrollmentRequests(token) : [],
  );
  const { data, error, loading, reload } = useCourseFlow(
    preview ? null : courseFlowPaths.approvals,
  );
  const requests = preview
    ? demoRequests
    : (data ?? []).map(enrollmentForDisplay);
  const [selected, setSelected] = useState(null);
  const [feedback, setFeedback] = useState(null);

  async function approve() {
    if (!selected) return;
    setSelected(null);

    try {
      if (preview) {
        setDemoRequests(
          approveDemoEnrollment(
            token,
            selected.studentId,
            selected.courseId,
            selected.course.price > 0,
          ),
        );
      } else {
        await approveCourseEnrollment(selected.id);
        reload();
      }

      setFeedback({ message: "Enrollment approved." });
    } catch (approvalError) {
      setFeedback({
        message: preview
          ? approvalError.message
          : getApiErrorMessage(approvalError),
        error: true,
      });
    }
  }

  const columns = [
    { key: "studentName", label: "Student" },
    { key: "course", label: "Course", render: ({ course }) => course.title },
    {
      key: "fee",
      label: "Fee",
      render: ({ course }) => coursePrice(course.price),
    },
    {
      key: "status",
      label: "Status",
      render: ({ status }) => <span className="capitalize">{status}</span>,
    },
    {
      key: "actions",
      label: "Actions",
      align: "right",
      render: (request) =>
        request.status === "pending" && (
          <button
            type="button"
            onClick={() => setSelected(request)}
            className="rounded-lg bg-blue-600 px-3 py-2 text-xs font-semibold text-white hover:bg-blue-700"
          >
            {preview && request.course.price
              ? "Verify demo payment & approve"
              : "Approve enrollment"}
          </button>
        ),
    },
  ];

  return (
    <div className="space-y-4 text-sm text-slate-900">
      <p className="text-slate-600">
        {preview
          ? "Review demo enrollment requests."
          : "Review pending enrollment requests."}
      </p>

      {feedback && (
        <p
          role={feedback.error ? "alert" : "status"}
          className={`rounded-lg px-3 py-2 ${feedback.error ? "bg-red-50 text-red-800" : "bg-emerald-50 text-emerald-800"}`}
        >
          {feedback.message}
        </p>
      )}

      {loading ? (
        <p role="status">Loading requests…</p>
      ) : error ? (
        <p role="alert" className="text-red-800">
          {error}
        </p>
      ) : (
        <Table
          data={requests}
          columns={columns}
          emptyTitle="No enrollment requests"
        />
      )}

      <ConfirmModal
        isOpen={Boolean(selected)}
        variant="primary"
        title="Approve enrollment?"
        message={
          preview && selected?.course.price
            ? `Confirm simulated payment verification for ${selected.course.title} and approve this enrollment.`
            : `Approve enrollment in ${selected?.course.title ?? "this course"}?`
        }
        confirmText="Approve enrollment"
        onConfirm={approve}
        onCancel={() => setSelected(null)}
      />
    </div>
  );
}
