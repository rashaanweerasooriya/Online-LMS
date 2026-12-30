import { useEffect, useState } from "react";

import {
  CheckSquare,
  Clock,
  Pencil,
  Play,
  Plus,
  Trash2,
  Video,
} from "lucide-react";

import { Link, useLocation, useSearchParams } from "react-router-dom";

import ConfirmModal from "../../components/project-specific/ConfirmModal";

import { useAuth } from "../../context/AuthContext";

import { readSavedCourseContent } from "../../services/courseContentStore";

import { useLearningCourses } from "../../hooks/useCourseModules";

import { learningError } from "../../services/learningService";

import {
  classStart,
  classStatus,
  deleteServerLiveClass,
  formatLiveClassDate,
  liveClassesPath,
  readServerLiveClasses,
  safeMeetingUrl,
} from "../../services/liveClassesStore";

const cardAction =
  "inline-flex min-h-9 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-xs font-medium hover:bg-slate-50";

const joinAction =
  "inline-flex min-h-9 items-center gap-1.5 rounded-xl bg-blue-600 px-3 text-xs font-medium text-white hover:bg-blue-700";

const statusStyle = {
  Scheduled: "bg-blue-50 text-blue-700",
  "In progress": "bg-emerald-50 text-emerald-800",
  Completed: "bg-slate-100 text-slate-700",
};

const dateBadge = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Colombo",
  day: "numeric",
  month: "short",
});

function ClassCard({ item, courseTitle, status, onDelete }) {
  const { date, time } = formatLiveClassDate(item);

  const parts = dateBadge.formatToParts(classStart(item));

  const day = parts.find(({ type }) => type === "day")?.value;

  const month = parts.find(({ type }) => type === "month")?.value;

  const meetingUrl = safeMeetingUrl(item.meetingUrl);

  const recordingUrl = safeMeetingUrl(item.recordingUrl);

  const upcoming = status !== "Completed";

  return (
    <article className="flex min-w-0 flex-col rounded-2xl border border-slate-200 bg-white p-5">
      <header className="flex flex-wrap items-start gap-3 border-b border-slate-200 pb-4">
        <time
          dateTime={item.date}
          aria-label={date}
          className="flex size-10 shrink-0 flex-col items-center justify-center rounded-lg bg-blue-50 leading-tight font-semibold text-blue-700"
        >
          <span>{day}</span>

          <span className="text-[10px] uppercase">{month}</span>
        </time>

        <div className="min-w-0 flex-1">
          <h2 className="font-semibold break-words">{item.topic}</h2>

          <p className="mt-0.5 text-xs text-slate-600">{courseTitle}</p>

          <p className="mt-0.5 text-xs text-slate-600">{item.moduleTitle}</p>
        </div>

        <span
          className={`rounded-full px-2 py-0.5 text-xs font-medium ${statusStyle[status]}`}
        >
          {status}
        </span>
      </header>

      <div className="flex-1 space-y-1.5 border-b border-slate-200 py-4 text-slate-600">
        {item.description && (
          <p className="whitespace-pre-wrap break-words">{item.description}</p>
        )}

        <p className="flex items-center gap-1.5 text-xs">
          <Clock className="size-3.5" />
          {time} · {item.duration} min
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2 pt-4">
        {upcoming &&
          (meetingUrl ? (
            <a
              href={meetingUrl}
              target="_blank"
              rel="noreferrer"
              className={joinAction}
            >
              <Video className="size-4" />
              Join class
            </a>
          ) : (
            <button
              type="button"
              disabled
              className={`${joinAction} opacity-50`}
              title="Add a meeting link in Edit class"
            >
              <Video className="size-4" />
              Join class
            </button>
          ))}

        {!upcoming && recordingUrl && (
          <a
            href={recordingUrl}
            target="_blank"
            rel="noreferrer"
            className={joinAction}
          >
            <Play className="size-3.5" />
            Watch recording
          </a>
        )}

        <Link
          className={cardAction}
          to={`${liveClassesPath}/${encodeURIComponent(item.id)}/edit`}
          aria-label={`Edit class: ${item.topic}`}
        >
          <Pencil className="size-3.5" />
          Edit class
        </Link>

        <Link
          className={cardAction}
          to={`/instructor/attendance?${new URLSearchParams({
            classId: item.id,
          })}`}
        >
          <CheckSquare className="size-3.5" />
          Attendance
        </Link>

        <button
          type="button"
          className="ml-auto grid size-9 place-items-center rounded-lg text-slate-600 hover:bg-red-50 hover:text-red-700"
          aria-label={`Delete class: ${item.topic}`}
          onClick={onDelete}
        >
          <Trash2 className="size-4" />
        </button>
      </div>
    </article>
  );
}

export default function LiveClasses() {
  const { user } = useAuth();

  const userId = user?.id ?? user?.email ?? "instructor";

  const [params, setParams] = useSearchParams();

  const { state } = useLocation();

  const [classes, setClasses] = useState(null);

  const [deleting, setDeleting] = useState(false);

  const [now, setNow] = useState(Date.now);

  const [pendingDelete, setPendingDelete] = useState(null);

  const [error, setError] = useState("");

  const {
    courses,
    loading: coursesLoading,
    error: coursesError,
  } = useLearningCourses(userId, readSavedCourseContent(userId));

  // LOAD CLASSES FROM BACKEND
  useEffect(() => {
    const controller = new AbortController();

    readServerLiveClasses(controller.signal)
      .then((rows) => {
        if (!controller.signal.aborted) {
          setClasses(rows);
        }
      })
      .catch((requestError) => {
        if (!controller.signal.aborted) {
          setError(learningError(requestError));
        }
      });

    return () => controller.abort();
  }, [userId]);

  const courseNames = new Map(courses.map(({ id, title }) => [id, title]));

  const past = params.get("view") === "past";

  const filter = params.get("courseId") ?? "";

  const activeFilter = courseNames.has(filter) ? filter : "";

  const scheduleQuery = activeFilter
    ? `?${new URLSearchParams({
        courseId: activeFilter,
      })}`
    : "";

  const visibleClasses = (classes ?? [])
    .filter(
      (item) =>
        (!activeFilter || item.courseId === activeFilter) &&
        (classStatus(item, now) === "Completed") === past,
    )
    .sort(
      (left, right) => (past ? -1 : 1) * (classStart(left) - classStart(right)),
    );

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 30000);

    return () => clearInterval(timer);
  }, []);

  function setView(nextPast, courseId) {
    const next = {};

    if (nextPast) {
      next.view = "past";
    }

    if (courseId) {
      next.courseId = courseId;
    }

    setParams(next);
  }

  // DELETE CLASS FROM BACKEND
  async function confirmDelete() {
    if (!pendingDelete || deleting) return;

    const id = pendingDelete.id;

    setDeleting(true);
    setError("");

    try {
      await deleteServerLiveClass(id);

      setClasses((rows) => (rows ?? []).filter((item) => item.id !== id));
    } catch (deleteError) {
      setError(learningError(deleteError));
    } finally {
      setDeleting(false);
      setPendingDelete(null);
    }
  }

  if (coursesLoading || classes === null) {
    return (
      <p role={error || coursesError ? "alert" : "status"}>
        {error || coursesError || "Loading live classes..."}
      </p>
    );
  }

  if (coursesError) {
    return <p role="alert">{coursesError}</p>;
  }

  return (
    <div className="space-y-5 text-sm text-slate-900">
      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <p className="text-slate-600">
          Schedule sessions, manage meeting links and share recordings.
        </p>

        <Link
          to={`${liveClassesPath}/schedule${scheduleQuery}`}
          className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-blue-600 px-4 font-medium text-white hover:bg-blue-700"
        >
          <Plus className="size-4" />
          Schedule class
        </Link>
      </div>

      <div
        className="flex gap-6 border-b border-slate-200"
        aria-label="Class views"
        role="group"
      >
        {[
          {
            label: "Upcoming",
            value: false,
          },
          {
            label: "Past & Recordings",
            value: true,
          },
        ].map(({ label, value }) => (
          <button
            key={label}
            type="button"
            aria-pressed={past === value}
            onClick={() => setView(value, activeFilter)}
            className={`border-b-2 pb-3 font-medium ${
              past === value
                ? "border-blue-600 text-blue-700"
                : "border-transparent text-slate-600 hover:text-slate-900"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <select
        aria-label="Filter by course"
        className="h-10 w-64 max-w-full rounded-lg border border-slate-200 bg-white px-3 font-medium focus-visible:outline-2 focus-visible:outline-blue-600"
        value={activeFilter}
        onChange={(event) => setView(past, event.target.value)}
      >
        <option value="">All courses</option>

        {courses.map(({ id, title }) => (
          <option key={id} value={id}>
            {title}
          </option>
        ))}
      </select>

      {state?.message && (
        <p
          role="status"
          className="rounded-lg bg-emerald-50 px-3 py-2 text-emerald-800"
        >
          {state.message}
        </p>
      )}

      {error && (
        <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-red-800">
          {error}
        </p>
      )}

      {visibleClasses.length ? (
        <div className="grid gap-5 xl:grid-cols-2">
          {visibleClasses.map((item) => (
            <ClassCard
              key={item.id}
              item={item}
              status={classStatus(item, now)}
              courseTitle={
                courseNames.get(item.courseId) ??
                item.courseTitle ??
                "Course unavailable"
              }
              onDelete={() => setPendingDelete(item)}
            />
          ))}
        </div>
      ) : (
        <p className="rounded-2xl border border-slate-200 bg-white px-5 py-8 text-center text-slate-600">
          {past
            ? "No past classes for this selection."
            : "No upcoming classes for this selection."}
        </p>
      )}

      <ConfirmModal
        isOpen={Boolean(pendingDelete)}
        title="Delete scheduled class?"
        message={`Delete "${pendingDelete?.topic}" from Live Classes?`}
        confirmText={deleting ? "Deleting..." : "Delete class"}
        onConfirm={confirmDelete}
        onCancel={() => {
          if (!deleting) {
            setPendingDelete(null);
          }
        }}
      />
    </div>
  );
}
