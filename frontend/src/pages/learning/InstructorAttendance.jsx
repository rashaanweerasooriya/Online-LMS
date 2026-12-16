import { useState } from "react";
import { Check } from "lucide-react";
import { useSearchParams } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import {
  attendanceSessions,
  attendanceStatuses,
  demoAttendanceMarks,
  readAttendance,
  saveAttendance,
} from "../../services/attendanceStore";

const panel = "overflow-hidden rounded-2xl border border-slate-200 bg-white";
const selectStyle =
  "h-9 min-w-32 rounded-lg border border-slate-200 bg-white px-3 text-sm focus-visible:outline-2 focus-visible:outline-blue-600";
const statusStyle = {
  Present: "bg-emerald-50 text-emerald-800",
  Late: "bg-amber-50 text-amber-800",
  Absent: "bg-red-50 text-red-800",
  Leave: "bg-blue-50 text-blue-800",
};
const shortDate = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  timeZone: "UTC",
});
const fullDate = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

function ClassPicker({ items, value, onChange, label }) {
  return (
    <select
      className={`${selectStyle} h-10 max-w-full font-medium`}
      aria-label={label}
      value={value}
      onChange={(event) => onChange(event.target.value)}
    >
      {items.map(({ id, topic, date }) => (
        <option key={id} value={id}>
          {topic} · {shortDate.format(new Date(date))}
        </option>
      ))}
    </select>
  );
}

function AttendanceTable({ students, marks, onChange }) {
  return (
    <div className="overflow-x-auto">
      <table
        className="w-full min-w-[600px] text-left"
        aria-label="Student attendance"
      >
        <thead className="bg-slate-50 text-xs text-slate-600">
          <tr>
            <th scope="col" className="w-[38%] px-5 py-3 font-medium">
              Student
            </th>
            <th scope="col" className="w-[36%] px-5 py-3 font-medium">
              Email
            </th>
            <th scope="col" className="px-5 py-3 font-medium">
              Attendance status
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-200">
          {students.map(({ id, name, email, status }) => {
            const initials = name
              .split(" ")
              .map((part) => part[0])
              .slice(0, 2)
              .join("");
            return (
              <tr key={id}>
                <th scope="row" className="px-5 py-3 font-semibold">
                  <span className="flex items-center gap-3">
                    <span
                      className="grid size-8 shrink-0 place-items-center rounded-full bg-blue-50 text-xs font-medium text-blue-700"
                      aria-hidden="true"
                    >
                      {initials}
                    </span>
                    {name}
                  </span>
                </th>
                <td className="px-5 py-3 text-slate-600">{email}</td>
                <td className="px-5 py-3">
                  {onChange ? (
                    <select
                      className={selectStyle}
                      aria-label={`Attendance status for ${name}`}
                      value={marks[id] ?? ""}
                      onChange={(event) => onChange(id, event.target.value)}
                    >
                      <option value="" disabled>
                        Select status
                      </option>
                      {attendanceStatuses.map((option) => (
                        <option key={option}>{option}</option>
                      ))}
                    </select>
                  ) : (
                    <span
                      className={`rounded-full px-2.5 py-1 text-xs font-medium ${statusStyle[status]}`}
                    >
                      {status}
                    </span>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function SessionHeading({ session, children }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-4">
      <div>
        <h2 className="text-base font-semibold">{session.topic}</h2>
        <p className="mt-0.5 text-xs text-slate-600">
          {fullDate.format(new Date(session.date))} · {session.courseTitle}
        </p>
      </div>
      {children}
    </div>
  );
}

function MarkAttendance({ session, record, userId, onSave }) {
  const [marks, setMarks] = useState(() =>
    record
      ? Object.fromEntries(
          record.students.map(({ id, status }) => [id, status]),
        )
      : demoAttendanceMarks(session.id),
  );
  const [feedback, setFeedback] = useState(null);

  function submit(event) {
    event.preventDefault();
    try {
      onSave(saveAttendance(userId, session.id, marks));
      setFeedback({ message: "Attendance saved." });
    } catch (error) {
      setFeedback({ message: error.message, error: true });
    }
  }

  return (
    <form onSubmit={submit} className={panel}>
      <SessionHeading session={session}>
        <button
          type="submit"
          className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-blue-600 px-4 font-medium text-white hover:bg-blue-700"
        >
          <Check className="size-4" aria-hidden="true" /> Save attendance
        </button>
      </SessionHeading>
      {feedback && (
        <p
          role={feedback.error ? "alert" : "status"}
          className={`px-5 py-2.5 ${feedback.error ? "bg-red-50 text-red-800" : "bg-emerald-50 text-emerald-800"}`}
        >
          {feedback.message}
        </p>
      )}
      <AttendanceTable
        students={session.students}
        marks={marks}
        onChange={(id, status) => {
          setMarks((previous) => ({ ...previous, [id]: status }));
          setFeedback(null);
        }}
      />
    </form>
  );
}

function AttendanceReport({ record }) {
  return (
    <section className={panel}>
      <SessionHeading session={record} />
      <dl className="grid grid-cols-2 gap-3 border-b border-slate-200 p-5 sm:grid-cols-4">
        {attendanceStatuses.map((status) => (
          <div key={status} className={`rounded-xl p-3 ${statusStyle[status]}`}>
            <dt className="text-xs font-medium">{status}</dt>
            <dd className="text-xl font-semibold">
              {
                record.students.filter((student) => student.status === status)
                  .length
              }
            </dd>
          </div>
        ))}
      </dl>
      <AttendanceTable students={record.students} />
    </section>
  );
}

export default function InstructorAttendance() {
  const { user } = useAuth();
  const userId = user?.id ?? user?.email ?? "instructor";
  const [params, setParams] = useSearchParams();
  const [records, setRecords] = useState(() => readAttendance(userId));
  const sessions = attendanceSessions(userId);
  const classId = params.get("classId");
  const history = params.get("view") === "history";
  const requestedSession = sessions.find(({ id }) => id === classId);
  const session = requestedSession ?? sessions[0];
  const record = records.find(({ id }) => id === classId) ?? records[0];
  const missing = classId && !requestedSession;

  function select(nextHistory, id) {
    const next = {};
    if (nextHistory) next.view = "history";
    if (id) next.classId = id;
    setParams(next);
  }

  return (
    <div className="space-y-5 text-sm text-slate-900">
      <p className="text-slate-600">
        Mark class attendance and review participation.
      </p>
      <div
        className="flex gap-6 border-b border-slate-200"
        role="group"
        aria-label="Attendance views"
      >
        {[
          { label: "Mark Attendance", value: false },
          { label: "History & Report", value: true },
        ].map(({ label, value }) => (
          <button
            key={label}
            type="button"
            aria-pressed={history === value}
            onClick={() => select(value, classId)}
            className={`border-b-2 pb-3 font-medium ${history === value ? "border-blue-600 text-blue-700" : "border-transparent text-slate-600 hover:text-slate-900"}`}
          >
            {label}
          </button>
        ))}
      </div>

      {history ? (
        record ? (
          <>
            <ClassPicker
              items={records}
              value={record.id}
              label="Select attendance report"
              onChange={(id) => select(true, id)}
            />
            <AttendanceReport record={record} />
          </>
        ) : (
          <p className={`${panel} p-5 text-slate-600`}>
            No attendance reports yet. Save attendance for a class to see it
            here.
          </p>
        )
      ) : (
        <>
          <ClassPicker
            items={sessions}
            value={session.id}
            label="Select class"
            onChange={(id) => select(false, id)}
          />
          {missing ? (
            <div className={`${panel} space-y-2 p-5`}>
              <p role="alert">
                This class is unavailable for marking attendance.
              </p>
              <button
                type="button"
                className="font-medium text-blue-700 hover:underline"
                onClick={() => select(false, session.id)}
              >
                Open {session.topic}
              </button>
            </div>
          ) : (
            <MarkAttendance
              key={`${userId}:${session.id}`}
              session={session}
              userId={userId}
              record={records.find(({ id }) => id === session.id)}
              onSave={setRecords}
            />
          )}
        </>
      )}
    </div>
  );
}
