import { useState } from "react";
import useCourseFlow from "../../hooks/useCourseFlow";

const panel = "rounded-xl border border-slate-200 bg-white p-4";
const input = "rounded-lg border border-slate-200 bg-white px-3 py-2";
const statusNames = ["Present", "Late", "Absent", "Leave"];

function Summary({ stats }) {
  if (!stats) return null;

  return (
    <dl
      className="grid grid-cols-2 gap-3 sm:grid-cols-5"
      aria-label="Attendance summary"
    >
      {statusNames.map((status) => (
        <div className={panel} key={status}>
          <dt className="text-slate-600">{status}</dt>
          <dd className="text-xl font-semibold">{stats[status]}</dd>
        </div>
      ))}
      <div className={panel}>
        <dt className="text-slate-600">Attendance</dt>
        <dd className="text-xl font-semibold">
          {stats.percentage === null ? "—" : `${stats.percentage}%`}
        </dd>
      </div>
    </dl>
  );
}

export function InstructorAttendanceHistory({
  sessions,
  initialClassId,
  Report,
}) {
  const [filters, setFilters] = useState({ courseId: "", from: "", to: "" });
  const [selected, setSelected] = useState(initialClassId ?? "");

  const query = new URLSearchParams(
    Object.entries(filters).filter(([, value]) => value),
  );

  const { data, error, loading } = useCourseFlow(
    query.size ? `/attendance?${query}` : "/attendance",
  );

  const courses = new Map(
    sessions.map((item) => [String(item.courseId), item.courseTitle]),
  );
  const records = data?.records ?? [];
  const record = records.find(({ id }) => id === selected) ?? records[0];

  function changeFilter(key, value) {
    setSelected("");
    setFilters((current) => ({ ...current, [key]: value }));
  }

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-3">
        <label className="grid gap-1">
          Course
          <select
            className={input}
            value={filters.courseId}
            onChange={(event) => changeFilter("courseId", event.target.value)}
          >
            <option value="">All courses</option>
            {[...courses].map(([id, title]) => (
              <option value={id} key={id}>
                {title}
              </option>
            ))}
          </select>
        </label>

        <label className="grid gap-1">
          From
          <input
            type="date"
            className={input}
            value={filters.from}
            onChange={(event) => changeFilter("from", event.target.value)}
          />
        </label>

        <label className="grid gap-1">
          To
          <input
            type="date"
            className={input}
            value={filters.to}
            onChange={(event) => changeFilter("to", event.target.value)}
          />
        </label>
      </div>

      {loading && <p role="status">Loading attendance…</p>}
      {error && (
        <p role="alert" className="text-red-700">
          {error}
        </p>
      )}
      <Summary stats={data?.summary} />

      {record && (
        <>
          <label className="grid max-w-md gap-1">
            Class
            <select
              className={input}
              value={record.id}
              onChange={(event) => setSelected(event.target.value)}
            >
              {records.map((item) => (
                <option value={item.id} key={item.id}>
                  {item.topic} · {item.date}
                </option>
              ))}
            </select>
          </label>
          <Report record={record} />
        </>
      )}

      {data && !record && <p>No attendance records match these filters.</p>}
    </div>
  );
}

export default function StudentAttendance() {
  const { data, error, loading } = useCourseFlow(
    "/student/learning/attendance",
  );
  const records = data?.records ?? [];

  return (
    <div className="space-y-4 text-sm text-slate-900">
      <h2 className="text-lg font-semibold">My Attendance</h2>
      {loading && <p role="status">Loading attendance…</p>}
      {error && (
        <p role="alert" className="text-red-700">
          {error}
        </p>
      )}
      <Summary stats={data?.summary} />

      {records.length > 0 && (
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
          <table className="w-full table-auto text-left">
            <thead className="bg-slate-50">
              <tr>
                <th scope="col" className="p-3">
                  Date
                </th>
                <th scope="col" className="p-3">
                  Course
                </th>
                <th scope="col" className="p-3">
                  Class
                </th>
                <th scope="col" className="p-3">
                  Status
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {records.map((item) => (
                <tr key={item.id}>
                  <td className="p-3">{item.date}</td>
                  <td className="p-3">{item.courseTitle}</td>
                  <td className="p-3">{item.topic}</td>
                  <td className="p-3 font-medium">{item.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {data && !records.length && <p>No attendance records yet.</p>}
    </div>
  );
}
