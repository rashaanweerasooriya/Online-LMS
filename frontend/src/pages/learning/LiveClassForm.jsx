import { useEffect, useState } from "react";
import {
  ArrowLeft,
  CalendarDays,
  CheckSquare,
  Clock,
  Info,
  Laptop,
  Link2,
  Plus,
} from "lucide-react";

import {
  Link,
  useNavigate,
  useParams,
  useSearchParams,
} from "react-router-dom";

import { useAuth } from "../../context/AuthContext";

import { readSavedCourseContent } from "../../services/courseContentStore";

import {
  useLearningCourses,
  useCourseModules,
} from "../../hooks/useCourseModules";

import { learningError } from "../../services/learningService";

import {
  classStatus,
  formatLiveClassDate,
  liveClassesPath,
  readServerLiveClass,
  saveServerLiveClass,
} from "../../services/liveClassesStore";

const panel = "rounded-xl border border-slate-200 bg-white";

const field =
  "mt-1.5 block w-full min-w-0 rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm font-normal text-slate-900 placeholder:text-slate-500 focus-visible:outline-2 focus-visible:outline-blue-600";

const secondary =
  "inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-900 hover:bg-slate-50";

const iconBox =
  "grid size-10 shrink-0 place-items-center rounded-lg bg-blue-50 text-blue-700";

function FormField({ label, required, children, hint }) {
  return (
    <label className="block min-w-0 font-semibold">
      {label}

      {required && (
        <span className="ml-0.5 text-red-700" aria-hidden="true">
          *
        </span>
      )}

      {children}

      {hint && (
        <span className="mt-1.5 block text-xs font-normal text-slate-600">
          {hint}
        </span>
      )}
    </label>
  );
}

function ScheduleAside({ original, courseName, moduleName }) {
  const schedule = original && formatLiveClassDate(original);

  return (
    <aside className="space-y-6">
      <section className={`${panel} p-5`}>
        <div className="flex items-center gap-3 border-b border-slate-200 pb-4">
          <span className={iconBox}>
            {original ? (
              <CalendarDays className="size-5" />
            ) : (
              <Laptop className="size-5" />
            )}
          </span>

          <div>
            <h3 className="text-base font-semibold">
              {original ? "Current schedule" : "Course context"}
            </h3>

            <p className="text-xs text-slate-600">{courseName}</p>

            {moduleName && (
              <p className="text-xs text-slate-600">{moduleName}</p>
            )}
          </div>
        </div>

        {original ? (
          <>
            <div className="space-y-2 border-b border-slate-200 py-4">
              <span className="inline-flex rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-medium text-blue-700">
                {classStatus(original)}
              </span>

              <p className="font-semibold break-words">{original.topic}</p>

              <p className="flex items-center gap-2 text-xs text-slate-600">
                <CalendarDays className="size-4" />
                {schedule.date}
              </p>

              <p className="flex items-center gap-2 text-xs text-slate-600">
                <Clock className="size-4" />
                {schedule.time} · {original.duration} min
              </p>
            </div>

            <p className="mt-3 flex items-center gap-2 text-xs text-slate-600">
              <Link2 className="size-4 text-blue-700" />

              {original.meetingUrl
                ? "Meeting link added"
                : "Meeting link needed"}
            </p>
          </>
        ) : (
          <>
            <dl className="mt-4 flex justify-between gap-3">
              <dt className="text-slate-600">Class access</dt>

              <dd className="text-right font-semibold">Enrolled students</dd>
            </dl>

            <div className="mt-4 flex gap-2 rounded-lg border border-blue-100 bg-blue-50 p-3.5 text-xs leading-5">
              <Info className="mt-0.5 size-4 shrink-0 text-blue-700" />

              <p>
                After scheduling, the session appears under Upcoming in your
                course schedule.
              </p>
            </div>
          </>
        )}
      </section>

      {original && (
        <section className={`${panel} flex gap-3 p-5`}>
          <Info className="mt-0.5 size-4 shrink-0 text-blue-700" />

          <div>
            <h3 className="text-base font-semibold">Schedule changes</h3>

            <p className="mt-1 text-xs leading-5 text-slate-600">
              Saved changes appear in your Live Classes list.
            </p>
          </div>
        </section>
      )}
    </aside>
  );
}

function ScheduleEditor({
  original,
  courses,
  initialCourseId,
  initialModuleId,
  userId,
}) {
  const navigate = useNavigate();

  const [courseId, setCourseId] = useState(
    original?.courseId ?? initialCourseId ?? courses[0]?.id ?? "",
  );

  const [moduleId, setModuleId] = useState(
    original?.moduleId ?? initialModuleId ?? "",
  );

  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const baseCourse = courses.find(({ id }) => id === courseId);

  const {
    course: remoteCourse,
    loading: modulesLoading,
    error: modulesError,
    reload,
  } = useCourseModules(userId, baseCourse);

  const modules = remoteCourse?.modules ?? [];

  const selectedModule = modules.find(({ id }) => id === moduleId);

  const originalIsPast = original && classStatus(original) === "Completed";

  const keepRecording = Boolean(originalIsPast || original?.recordingUrl);

  const courseName =
    courses.find(({ id }) => id === courseId)?.title ?? "Course unavailable";

  const back = `${liveClassesPath}${originalIsPast ? "?view=past" : ""}`;

  async function submit(event) {
    event.preventDefault();

    if (saving) return;

    const form = new FormData(event.currentTarget);

    if (!courses.some(({ id }) => id === courseId)) {
      setError("Select a course from the list.");
      return;
    }

    if (!selectedModule || modulesLoading || modulesError) {
      setError("Select a module from the selected course.");
      return;
    }

    setSaving(true);
    setError("");

    try {
      const updated = await saveServerLiveClass(
        {
          ...Object.fromEntries(form),
          courseId,
          moduleId,
        },
        original?.id,
      );

      const destination = `${liveClassesPath}${
        classStatus(updated) === "Completed" ? "?view=past" : ""
      }`;

      navigate(destination, {
        state: {
          message: original ? "Class schedule updated." : "Class scheduled.",
        },
      });
    } catch (saveError) {
      setError(learningError(saveError));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6 text-sm text-slate-900 xl:px-2">
      <div>
        <Link
          to={back}
          className="inline-flex items-center gap-2 font-medium text-blue-700 hover:underline"
        >
          <ArrowLeft className="size-4" />
          Back to Live Classes
        </Link>

        <p className="mt-4 text-slate-600">
          {original
            ? "Update the class details, schedule, or meeting link."
            : "Set up a live session for students enrolled in your course."}
        </p>
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,2.05fr)_minmax(0,1fr)]">
        <form className={panel} onSubmit={submit}>
          <h2 className="border-b border-slate-200 px-6 py-4 text-base font-semibold">
            Class details
          </h2>

          <div className="space-y-5 p-6">
            {error && (
              <p role="alert" className="rounded-lg bg-red-50 p-3 text-red-800">
                {error}
              </p>
            )}

            <FormField label="Class topic" required>
              <input
                className={field}
                name="topic"
                required
                maxLength={120}
                defaultValue={original?.topic}
                placeholder="e.g. Building Your First Web Page"
              />
            </FormField>

            <FormField label="Course" required>
              <select
                className={field}
                required
                value={courseId}
                disabled={saving}
                onChange={(event) => {
                  setCourseId(event.target.value);
                  setModuleId("");
                  setError("");
                }}
              >
                {!courses.some(({ id }) => id === courseId) && (
                  <option value={courseId}>Select a course</option>
                )}

                {courses.map(({ id, title }) => (
                  <option key={id} value={id}>
                    {title}
                  </option>
                ))}
              </select>
            </FormField>

            <FormField label="Module" required>
              <select
                className={field}
                required
                value={selectedModule?.id ?? ""}
                disabled={saving || modulesLoading}
                onChange={(event) => setModuleId(event.target.value)}
              >
                <option value="">
                  {modulesLoading ? "Loading modules..." : "Select a module"}
                </option>

                {modules.map(({ id, title }) => (
                  <option key={id} value={id}>
                    {title}
                  </option>
                ))}
              </select>
            </FormField>

            {modulesError && (
              <p role="alert" className="text-sm text-red-700">
                {modulesError}{" "}
                <button type="button" className="underline" onClick={reload}>
                  Retry
                </button>
              </p>
            )}

            {!modulesLoading && !modulesError && !modules.length && (
              <p className="text-xs text-slate-600">
                Create a module for this course before scheduling a class.
              </p>
            )}

            <fieldset>
              <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="font-semibold">Schedule</h3>

                <p className="text-xs text-slate-600">
                  Sri Lanka time (UTC+05:30)
                </p>
              </div>

              <div className="grid gap-4 md:grid-cols-3">
                <FormField label="Class date" required>
                  <input
                    className={field}
                    name="date"
                    type="date"
                    required
                    defaultValue={original?.date}
                  />
                </FormField>

                <FormField label="Start time" required>
                  <input
                    className={field}
                    name="time"
                    type="time"
                    required
                    defaultValue={original?.time}
                  />
                </FormField>

                <FormField label="Duration (minutes)" required>
                  <input
                    className={field}
                    name="duration"
                    type="number"
                    min="1"
                    max="1440"
                    step="1"
                    required
                    defaultValue={original?.duration}
                    placeholder="e.g. 60"
                  />
                </FormField>
              </div>
            </fieldset>

            <FormField
              label="Meeting link"
              required
              hint="Paste an HTTPS meeting URL from Google Meet, Zoom, or Microsoft Teams."
            >
              <input
                className={field}
                name="meetingUrl"
                type="url"
                required
                defaultValue={original?.meetingUrl}
                placeholder="https://"
              />
            </FormField>

            <FormField label="Description (optional)">
              <textarea
                className={`${field} resize-y`}
                name="description"
                rows={3}
                defaultValue={original?.description}
                placeholder="Tell students what to prepare for this session."
              />
            </FormField>

            {keepRecording && (
              <FormField label="Recording link (optional)">
                <input
                  className={field}
                  name="recordingUrl"
                  type="url"
                  defaultValue={original?.recordingUrl}
                  placeholder="https://"
                />
              </FormField>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-end gap-3 border-t border-slate-200 px-6 py-4">
            <Link to={back} className={secondary}>
              Cancel
            </Link>

            <button
              type="submit"
              disabled={saving || modulesLoading || !selectedModule}
              className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-blue-600 px-4 font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
            >
              {original ? (
                <CheckSquare className="size-4" />
              ) : (
                <Plus className="size-4" />
              )}

              {saving
                ? "Saving..."
                : original
                  ? "Save changes"
                  : "Schedule class"}
            </button>
          </div>
        </form>

        <ScheduleAside
          original={original}
          courseName={courseName}
          moduleName={selectedModule?.title}
        />
      </div>
    </div>
  );
}

export default function LiveClassForm() {
  const { user } = useAuth();

  const userId = user?.id ?? user?.email ?? "instructor";

  const { classId } = useParams();

  const [params] = useSearchParams();

  const { courses, loading, error } = useLearningCourses(
    userId,
    readSavedCourseContent(userId),
  );

  const [result, setResult] = useState(null);

  useEffect(() => {
    if (!classId) return;

    const controller = new AbortController();

    readServerLiveClass(classId, controller.signal)
      .then((original) => {
        if (!controller.signal.aborted) {
          setResult({ classId, original });
        }
      })
      .catch((requestError) => {
        if (!controller.signal.aborted) {
          setResult({
            classId,
            error: learningError(requestError),
          });
        }
      });

    return () => controller.abort();
  }, [classId]);

  if (loading || (classId && result?.classId !== classId)) {
    return <p role="status">Loading class details...</p>;
  }

  if (error || (classId && result?.error)) {
    return <p role="alert">{error || result.error}</p>;
  }

  const original = classId ? result?.original : undefined;

  const initialCourseId = courses.find(
    ({ id }) => id === params.get("courseId"),
  )?.id;

  const initialModuleId = params.get("moduleId") ?? "";

  if (!courses.length) {
    return <p>No courses are available.</p>;
  }

  return (
    <ScheduleEditor
      key={`${userId}:${classId ?? initialCourseId ?? "new"}`}
      original={original}
      courses={courses}
      initialCourseId={initialCourseId}
      initialModuleId={initialModuleId}
      userId={userId}
    />
  );
}
