import { readCourseContent } from './courseContentStore.js';
import { readLiveClasses } from './liveClassesStore.js';

export const attendanceStatuses = ['Present', 'Late', 'Absent', 'Leave'];

const demoRoster = [
  { id: 'nethmi', name: 'Nethmi Perera' },
  { id: 'akeel', name: 'Akeel Fernando' },
  { id: 'ashen', name: 'Ashen Bandara' },
  { id: 'sahan', name: 'Sahan Arachchi' },
  { id: 'krishan', name: 'Krishan Fernando' },
  { id: 'saman', name: 'Saman Silva' },
  { id: 'hirusha', name: 'Hirusha Lakma' },
].map((student) => ({ ...student, email: `${student.id}@example.test` }));

const orientation = {
  id: 'attendance-demo-orientation',
  topic: 'Web Development Orientation',
  courseId: 'web-development-fundamentals',
  date: '2026-11-29',
};

export function attendanceSessions(userId) {
  const courses = new Map(readCourseContent(userId).map(({ id, title }) => [id, title]));

  return [orientation, ...readLiveClasses(userId)].map(({ id, topic, courseId, date }) => ({
    id,
    topic,
    courseId,
    date,
    courseTitle: courses.get(courseId) ?? 'Course unavailable',
    students: demoRoster,
  }));
}

export function demoAttendanceMarks(sessionId) {
  if (sessionId !== orientation.id) return {};

  return {
    nethmi: 'Late',
    akeel: 'Present',
    ashen: 'Present',
    sahan: 'Absent',
    krishan: 'Leave',
    saman: 'Present',
    hirusha: 'Late',
  };
}

function storageKey(userId) {
  return `lms_attendance_v1:${userId}`;
}

export function readAttendance(userId) {
  try {
    const records = JSON.parse(localStorage.getItem(storageKey(userId)));
    if (Array.isArray(records)) return records;
  } catch {
    // Demo sessions can still render when local storage is unavailable.
  }

  return [];
}

export function saveAttendance(userId, sessionId, marks) {
  const session = attendanceSessions(userId).find(({ id }) => id === sessionId);
  if (!session) throw new Error('This class is no longer available.');

  const students = session.students.map((student) => {
    const status = marks[student.id];

    if (!attendanceStatuses.includes(status)) {
      throw new Error('Select an attendance status for every student before saving.');
    }

    return { ...student, status };
  });

  // Store the class and roster snapshot so reports survive edits or removals.
  const record = { ...session, students, savedAt: new Date().toISOString() };
  const next = [record, ...readAttendance(userId).filter(({ id }) => id !== sessionId)];

  try {
    localStorage.setItem(storageKey(userId), JSON.stringify(next));
  } catch {
    throw new Error('Could not save attendance in this browser. Check storage settings and try again.');
  }

  return next;
}
