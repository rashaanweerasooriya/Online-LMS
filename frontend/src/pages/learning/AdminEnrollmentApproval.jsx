import { useState } from 'react';
import Table from '../../components/common/Table';
import ConfirmModal from '../../components/project-specific/ConfirmModal';
import { useAuth } from '../../context/AuthContext';
import { approveDemoEnrollment, coursePrice, demoAdminEnrollmentRequests } from '../../services/studentCatalogueStore';

export default function AdminEnrollmentApproval() {
  const { token } = useAuth();
  const [requests, setRequests] = useState(() => demoAdminEnrollmentRequests(token));
  const [selected, setSelected] = useState(null);
  const [feedback, setFeedback] = useState(null);

  function approve() {
    try {
      setRequests(approveDemoEnrollment(token, selected.studentId, selected.courseId, selected.course.price > 0));
      setFeedback({ message: 'Demo enrollment approved.' });
    } catch (error) {
      setFeedback({ message: error.message, error: true });
    }
    setSelected(null);
  }

  if (token !== 'demo-jwt-admin') {
    return <p className="rounded-xl border border-slate-200 bg-white p-5 text-sm text-slate-600">Approval is available in the Quick Role Preview Admin portal.</p>;
  }

  const columns = [
    { key: 'studentName', label: 'Student' },
    { key: 'course', label: 'Course', render: ({ course }) => course.title },
    { key: 'fee', label: 'Fee', render: ({ course }) => coursePrice(course.price) },
    { key: 'status', label: 'Status', render: ({ status }) => <span className="capitalize">{status}</span> },
    {
      key: 'actions',
      label: 'Actions',
      align: 'right',
      render: (request) => request.status === 'pending' && (
        <button type="button" onClick={() => setSelected(request)}
          className="rounded-lg bg-blue-600 px-3 py-2 text-xs font-semibold text-white hover:bg-blue-700">
          {request.course.price ? 'Verify demo payment & approve' : 'Approve enrollment'}
        </button>
      ),
    },
  ];

  return (
    <div className="space-y-4 text-sm text-slate-900">
      <p className="text-slate-600">Review enrollment requests in this browser’s demo. Payment verification is simulated.</p>
      {feedback && <p role={feedback.error ? 'alert' : 'status'} className={`rounded-lg px-3 py-2 ${feedback.error ? 'bg-red-50 text-red-800' : 'bg-emerald-50 text-emerald-800'}`}>{feedback.message}</p>}
      <Table data={requests} columns={columns} emptyTitle="No enrollment requests" />
      <ConfirmModal isOpen={Boolean(selected)} variant="primary" title="Approve demo enrollment?"
        message={selected?.course.price
          ? `Confirm simulated payment verification for ${selected.course.title} and approve this enrollment.`
          : `Approve enrollment in ${selected?.course.title ?? 'this course'}?`}
        confirmText="Approve enrollment" onConfirm={approve} onCancel={() => setSelected(null)} />
    </div>
  );
}
