import { useEffect, useState } from "react";
import { Check } from "lucide-react";
import { useSearchParams } from "react-router-dom";

import { useAuth } from "../../context/AuthContext";

import {
  addAttendanceStudent,
  attendanceStatuses,
  readAttendance,
  saveAttendance,
} from "../../services/attendanceStore";

import { learningError } from "../../services/learningService";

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
                        <option key={option} value={option}>
                          {option}
                        </option>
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
          {fullDate.format(new Date(session.date))}
          {" · "}
          {session.courseTitle}
        </p>

        <p className="text-xs text-slate-600">{session.moduleTitle}</p>
      </div>

      {children}
    </div>
  );
}

function MarkAttendance({ session, record, onSave }) {
  const [marks, setMarks] = useState(() =>
    Object.fromEntries(
      (record?.students ?? []).map(({ id, status }) => [id, status]),
    ),
  );

  const [feedback, setFeedback] = useState(null);

  const [busy, setBusy] = useState(false);

  // ADD STUDENT
  async function addStudent(event) {
    event.preventDefault();

    if (busy) return;

    const form = event.currentTarget;

    const values = Object.fromEntries(new FormData(form));

    setBusy(true);
    setFeedback(null);

    try {
      const updated = await addAttendanceStudent(session.courseId, values);

      onSave(updated);

      form.reset();

      setFeedback({
        message: "Student added to the course roster.",
      });
    } catch (error) {
      setFeedback({
        message: learningError(error),
        error: true,
      });
    } finally {
      setBusy(false);
    }
  }

  // SAVE ATTENDANCE
  async function submit(event) {
    event.preventDefault();

    if (busy) return;

    setBusy(true);
    setFeedback(null);

    try {
      const values = Object.fromEntries(
        session.students.map(({ id }) => [id, marks[id]]),
      );

      const updated = await saveAttendance(session.id, values);

      onSave(updated);

      setFeedback({
        message: "Attendance saved.",
      });
    } catch (error) {
      setFeedback({
        message: learningError(error),
        error: true,
      });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-4">
      <form className={`${panel} space-y-3 p-5`} onSubmit={addStudent}>
        <h2 className="font-semibold">Add student to course roster</h2>

        <div className="flex flex-wrap items-end gap-3">
          <label className="flex flex-1 flex-col gap-1">
            Student name
            <input
              name="name"
              required
              maxLength={120}
              className={selectStyle}
            />
          </label>

          <label className="flex flex-1 flex-col gap-1">
            Email
            <input
              name="email"
              required
              type="email"
              maxLength={191}
              className={selectStyle}
            />
          </label>

          <button
            type="submit"
            disabled={busy}
            className="rounded-xl bg-blue-600 px-4 py-2 text-white disabled:opacity-50"
          >
            Add student
          </button>
        </div>
      </form>

      <form onSubmit={submit} className={panel}>
        <SessionHeading session={session}>
          <button
            type="submit"
            disabled={busy || !session.students.length}
            className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-blue-600 px-4 font-medium text-white hover:bg-blue-700 disabled:opacity-50"
          >
            <Check className="size-4" aria-hidden="true" />
            Save attendance
          </button>
        </SessionHeading>

        {feedback && (
          <p
            role={feedback.error ? "alert" : "status"}
            className={`px-5 py-2.5 ${
              feedback.error
                ? "bg-red-50 text-red-800"
                : "bg-emerald-50 text-emerald-800"
            }`}
          >
            {feedback.message}
          </p>
        )}

        {session.students.length ? (
          <AttendanceTable
            students={session.students}
            marks={marks}
            onChange={(id, status) => {
              setMarks((previous) => ({
                ...previous,
                [id]: status,
              }));

              setFeedback(null);
            }}
          />
        ) : (
          <p className="p-5 text-slate-600">
            Add students to this course roster before taking attendance.
          </p>
        )}
      </form>
    </div>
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

  const [data, setData] = useState(null);

  const [error, setError] = useState("");

  // LOAD ATTENDANCE DATA
  useEffect(() => {
    const controller = new AbortController();

    setData(null);
    setError("");

    readAttendance(controller.signal)
      .then((value) => {
        if (!controller.signal.aborted) {
          setData(value);
        }
      })
      .catch((requestError) => {
        if (!controller.signal.aborted) {
          setError(learningError(requestError));
        }
      });

    return () => controller.abort();
  }, [userId]);

  const sessions = data?.sessions ?? [];

  const records = data?.records ?? [];

  const classId = params.get("classId");

  const history = params.get("view") === "history";

  const requestedSession = sessions.find(({ id }) => id === classId);

  const session = requestedSession ?? sessions[0];

  const record = records.find(({ id }) => id === classId) ?? records[0];

  const missing = classId && !requestedSession;

  function select(nextHistory, id) {
    const next = {};

    if (nextHistory) {
      next.view = "history";
    }

    if (id) {
      next.classId = id;
    }

    setParams(next);
  }

  if (error) {
    return <p role="alert">{error}</p>;
  }

  if (!data) {
    return <p role="status">Loading attendance...</p>;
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
          {
            label: "Mark Attendance",
            value: false,
          },
          {
            label: "History & Report",
            value: true,
          },
        ].map(({ label, value }) => (
          <button
            key={label}
            type="button"
            aria-pressed={history === value}
            onClick={() => select(value, classId)}
            className={`border-b-2 pb-3 font-medium ${
              history === value
                ? "border-blue-600 text-blue-700"
                : "border-transparent text-slate-600 hover:text-slate-900"
            }`}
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
      ) : !session ? (
        <p className={`${panel} p-5 text-slate-600`}>
          Schedule a live class before marking attendance.
        </p>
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
              record={records.find(({ id }) => id === session.id)}
              onSave={setData}
            />
          )}
        </>
      )}
    </div>
  );
}
