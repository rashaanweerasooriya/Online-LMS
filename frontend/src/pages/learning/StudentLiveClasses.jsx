import { useEffect, useState } from "react";

import { CalendarDays, Clock, Play, Video } from "lucide-react";

import { Link, useSearchParams } from "react-router-dom";

import useCourseFlow from "../../hooks/useCourseFlow";
import { useAuth } from "../../context/AuthContext";

import {
  classStart,
  classStatus,
  formatLiveClassDate,
  liveClassTimeZone,
  readStudentLiveClasses,
} from "../../services/liveClassesStore";

import { studentEnrollmentsPath } from "../../services/studentCatalogueStore";

import { lessonViewerPath } from "../../services/studentLessonStore";

const dateBadge = new Intl.DateTimeFormat("en-GB", {
  timeZone: liveClassTimeZone,
  day: "numeric",
  month: "short",
});

const panel = "rounded-2xl border border-slate-200 bg-white";

const action =
  "inline-flex min-h-9 items-center gap-2 rounded-xl bg-blue-600 px-3 text-xs font-semibold text-white hover:bg-blue-700";

const statusStyles = {
  Scheduled: "bg-blue-50 text-blue-700",
  "In progress": "bg-emerald-50 text-emerald-800",
  Completed: "bg-slate-100 text-slate-700",
};

function StudentClassCard({ item, status, preview }) {
  const { date, time } = formatLiveClassDate(item);

  const [day, month] = dateBadge.format(classStart(item)).split(" ");

  const completed = status === "Completed";

  const viewerParams = new URLSearchParams({
    courseId: item.courseId,
    classId: item.listKey,
  });

  return (
    <article className={`${panel} flex min-w-0 flex-col p-5`}>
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

          <p className="mt-0.5 text-xs text-slate-600">{item.courseTitle}</p>

          {item.moduleTitle && (
            <p className="mt-0.5 text-xs text-slate-600">{item.moduleTitle}</p>
          )}
        </div>

        <span
          className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${statusStyles[status]}`}
        >
          {status}
        </span>
      </header>

      <div className="flex-1 space-y-2 border-b border-slate-200 py-4 text-slate-600">
        {item.description && (
          <p className="whitespace-pre-wrap break-words">{item.description}</p>
        )}

        <p className="flex items-center gap-1.5 text-xs">
          <Clock className="size-3.5" />
          {time} · {item.duration} min
        </p>
      </div>

      <div className="pt-4">
        {!completed && (
          <Link to={`${lessonViewerPath}?${viewerParams}`} className={action}>
            <Video className="size-4" />
            Join class
          </Link>
        )}

        {completed && !preview && (
          <Link
            to={`/student/live-classes/${encodeURIComponent(item.id)}/recordings`}
            className={action}
          >
            <Play className="size-4" />
            View recordings
          </Link>
        )}

        {completed &&
          preview &&
          (item.recordingUrl ? (
            <a
              href={item.recordingUrl}
              target="_blank"
              rel="noreferrer"
              className={action}
            >
              <Play className="size-4" />
              Watch recording
            </a>
          ) : (
            <p className="text-xs text-slate-600">Recording unavailable</p>
          ))}
      </div>
    </article>
  );
}

export default function StudentLiveClasses() {
  const { user, token } = useAuth();

  const userId = user?.id ?? user?.email ?? "student";

  const [params, setParams] = useSearchParams();

  const [now, setNow] = useState(Date.now);

  useEffect(() => {
    const refresh = () => setNow(Date.now());

    const timer = window.setInterval(refresh, 30000);

    window.addEventListener("storage", refresh);

    window.addEventListener("focus", refresh);

    return () => {
      window.clearInterval(timer);

      window.removeEventListener("storage", refresh);

      window.removeEventListener("focus", refresh);
    };
  }, []);

  const preview = token === "demo-jwt-student";
  const { data, loading, error } = useCourseFlow(
    preview ? null : "/student/learning/live-classes",
  );
  const classes = preview ? readStudentLiveClasses(userId, true) : (data ?? []);

  const courses = new Map(
    classes.map(({ courseId, courseTitle }) => [courseId, courseTitle]),
  );

  const past = params.get("view") === "past";

  const requestedCourseId = params.get("courseId");

  const courseId = requestedCourseId ?? "";

  const visible = classes
    .map((item) => ({
      item,
      status: classStatus(item, now),
    }))
    .filter(
      ({ item, status }) =>
        (!courseId || item.courseId === courseId) &&
        (status === "Completed") === past,
    );

  if (past) {
    visible.reverse();
  }

  function updateSelection(nextPast, nextCourse) {
    const next = new URLSearchParams();

    if (nextPast) {
      next.set("view", "past");
    }

    if (nextCourse) {
      next.set("courseId", nextCourse);
    }

    setParams(next);
  }

  return (
    <div className="space-y-5 text-sm text-slate-900">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-slate-600">
          Join scheduled sessions and view recordings for your enrolled courses.
        </p>

        <span className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-600">
          <CalendarDays className="size-4" />
          Sri Lanka time
        </span>
      </div>

      <div
        className="flex gap-6 border-b border-slate-200"
        role="group"
        aria-label="Class views"
      >
        {[
          {
            title: "Upcoming",
            past: false,
          },
          {
            title: "Past & Recordings",
            past: true,
          },
        ].map((tab) => (
          <button
            key={tab.title}
            type="button"
            aria-pressed={past === tab.past}
            onClick={() => updateSelection(tab.past, courseId)}
            className={`border-b-2 pb-3 font-medium ${
              past === tab.past
                ? "border-blue-600 text-blue-700"
                : "border-transparent text-slate-600 hover:text-slate-900"
            }`}
          >
            {tab.title}
          </button>
        ))}
      </div>

      {courses.size > 0 && (
        <select
          aria-label="Filter by course"
          value={courseId}
          onChange={(event) => updateSelection(past, event.target.value)}
          className="h-10 w-64 max-w-full rounded-lg border border-slate-200 bg-white px-3 font-medium focus-visible:outline-2 focus-visible:outline-blue-600"
        >
          <option value="">All courses</option>
          {courseId && !courses.has(courseId) && (
            <option value={courseId}>Selected course</option>
          )}

          {[...courses].map(([id, name]) => (
            <option key={id} value={id}>
              {name}
            </option>
          ))}
        </select>
      )}

      {loading ? (
        <p role="status">Loading live classes…</p>
      ) : error ? (
        <p role="alert" className="text-red-700">
          {error}
        </p>
      ) : visible.length ? (
        <div className="grid gap-5 xl:grid-cols-2">
          {visible.map(({ item, status }) => (
            <StudentClassCard
              key={item.listKey}
              item={item}
              status={status}
              preview={preview}
            />
          ))}
        </div>
      ) : (
        <section className={`${panel} space-y-2 p-5`}>
          <h2 className="font-semibold">
            {past
              ? "No past classes in this view"
              : "No upcoming classes in this view"}
          </h2>

          <p className="text-slate-600">
            Live classes appear here for courses with active or approved
            enrollment.
          </p>

          <Link
            to={studentEnrollmentsPath}
            className="inline-block font-medium text-blue-700 hover:underline"
          >
            View enrollments
          </Link>
        </section>
      )}
    </div>
  );
}
