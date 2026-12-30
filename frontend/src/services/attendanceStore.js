import api from "./api";

export const attendanceStatuses = ["Present", "Late", "Absent", "Leave"];

function attendancePath() {
  const base = (api.defaults.baseURL ?? "").replace(/\/+$/, "");

  return `${base.endsWith("/v1") ? "" : "/v1"}/attendance`;
}

function validate(data) {
  if (!Array.isArray(data?.sessions) || !Array.isArray(data?.records)) {
    throw new Error("Invalid attendance response.");
  }

  return data;
}

export async function readAttendance(signal) {
  const { data } = await api.get(attendancePath(), { signal });

  return validate(data.data);
}

export async function addAttendanceStudent(courseId, values) {
  const { data } = await api.post(
    `${attendancePath()}/courses/${encodeURIComponent(courseId)}/students`,
    values,
  );

  return validate(data.data);
}

export async function saveAttendance(sessionId, marks) {
  const { data } = await api.put(
    `${attendancePath()}/classes/${encodeURIComponent(sessionId)}`,
    { marks },
  );

  return validate(data.data);
}
