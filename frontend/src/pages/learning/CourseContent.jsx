import { useRef, useState } from "react";
import {
  ChevronDown,
  ChevronUp,
  FileText,
  Info,
  Layers,
  Pencil,
  Plus,
  Search,
  Trash2,
  Video,
} from "lucide-react";
import { Link, useLocation, useSearchParams } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import ConfirmModal from "../../components/project-specific/ConfirmModal";
import {
  useCourseModules,
  useLearningCourses,
} from "../../hooks/useCourseModules";
import { learningError, learningService } from "../../services/learningService";
import {
  courseContentUrl,
  lessonStatus,
  moveItem,
  readSavedCourseContent,
} from "../../services/courseContentStore";

const card = "rounded-2xl border border-slate-200 bg-white";
const action =
  "inline-flex min-h-8 items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium hover:bg-slate-50";
const field =
  "h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm focus-visible:outline-2 focus-visible:outline-blue-600";

const labels = {
  draft: { text: "Draft", color: "bg-slate-100 text-slate-700" },
  published: { text: "Published", color: "bg-emerald-50 text-emerald-800" },
  scheduled: { text: "Scheduled", color: "bg-blue-50 text-blue-700" },
};

const scheduleFormat = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Colombo",
  day: "numeric",
  month: "short",
  hour: "numeric",
  minute: "2-digit",
  hour12: true,
});

function IconAction({ icon: Icon, label, to, onClick, disabled }) {
  const className =
    "grid size-8 shrink-0 place-items-center rounded-md text-slate-600 hover:bg-slate-100 hover:text-blue-700 disabled:opacity-30 disabled:hover:bg-transparent";
  const icon = <Icon className="size-3.5" aria-hidden="true" />;

  return to && !disabled ? (
    <Link to={to} className={className} aria-label={label} title={label}>
      {icon}
    </Link>
  ) : (
    <button
      type="button"
      className={className}
      aria-label={label}
      title={label}
      onClick={onClick}
      disabled={disabled}
    >
      {icon}
    </button>
  );
}

function ContentActions({
  item,
  siblings,
  editTo,
  onMove,
  onDelete,
  busy = false,
}) {
  const index = siblings.findIndex(({ id }) => id === item.id);

  return (
    <div className="flex items-center">
      <IconAction
        icon={ChevronUp}
        label={`Move ${item.title} up`}
        disabled={busy || index === 0}
        onClick={() => onMove(-1)}
      />
      <IconAction
        icon={ChevronDown}
        label={`Move ${item.title} down`}
        disabled={busy || index === siblings.length - 1}
        onClick={() => onMove(1)}
      />
      <IconAction
        icon={Pencil}
        label={`Edit ${item.title}`}
        to={editTo}
        disabled={busy}
      />
      <IconAction
        icon={Trash2}
        label={`Delete ${item.title}`}
        onClick={onDelete}
        disabled={busy}
      />
    </div>
  );
}

function LessonRow({ courseId, lesson, module, onMove, onDelete, busy }) {
  const availability = lessonStatus(lesson);
  const status = labels[availability] ?? labels.draft;
  const Icon = lesson.type === "Video" ? Video : FileText;

  return (
    <li className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 px-4 py-3">
      <div className="flex min-w-0 items-center gap-3">
        <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-blue-50 text-blue-700">
          <Icon className="size-4" aria-hidden="true" />
        </span>
        <div>
          <p className="font-semibold break-words">{lesson.title}</p>
          <p className="text-xs text-slate-600">
            {lesson.duration} min
            {availability === "scheduled" &&
              Number.isFinite(Date.parse(lesson.publishAt ?? "")) &&
              ` · ${scheduleFormat.format(new Date(lesson.publishAt))}`}
          </p>
        </div>
      </div>

      <div className="ml-auto flex items-center gap-3">
        <span
          className={`rounded-full px-2 py-0.5 text-xs font-medium ${status.color}`}
        >
          {status.text}
        </span>
        <ContentActions
          item={lesson}
          siblings={module.lessons}
          editTo={courseContentUrl(
            courseId,
            `/modules/${module.id}/lessons/${lesson.id}/edit`,
          )}
          busy={busy}
          onMove={(direction) => onMove(module.id, lesson.id, direction)}
          onDelete={() => onDelete(module, lesson)}
        />
      </div>
    </li>
  );
}

function CourseOverview({ course }) {
  const publishedCount = course.modules
    .flatMap(({ lessons }) => lessons)
    .filter((lesson) => lessonStatus(lesson) === "published").length;

  return (
    <aside className={`${card} self-start p-5`}>
      <h2 className="text-base font-semibold">Course overview</h2>
      <p className="text-xs text-slate-600">{course.title}</p>

      <dl className="mt-4 divide-y divide-slate-200 border-b border-slate-200 text-[13px]">
        {[
          ["Modules", course.modules.length],
          ["Published lessons", publishedCount],
        ].map(([label, value]) => (
          <div key={label} className="flex justify-between gap-2 py-2.5">
            <dt className="text-slate-600">{label}</dt>
            <dd className="font-semibold">{value}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-4 flex gap-2 rounded-xl bg-blue-50 p-3 text-[13px] text-slate-700">
        <Info
          className="mt-0.5 size-4 shrink-0 text-blue-700"
          aria-hidden="true"
        />
        <p>
          Students with course access can open published lessons once they
          become available.
        </p>
      </div>

      <Link
        className={`${action} mt-4`}
        to={`/instructor/materials?${new URLSearchParams({ courseId: course.id })}`}
      >
        <FileText className="size-3.5" aria-hidden="true" /> View learning
        materials
      </Link>
    </aside>
  );
}

export default function CourseContent() {
  const { user } = useAuth();
  const userId = user?.id ?? user?.email ?? "instructor";
  const localCourses = readSavedCourseContent(userId);
  const {
    courses,
    loading: coursesLoading,
    error: coursesError,
  } = useLearningCourses(userId, localCourses);

  const [params, setParams] = useSearchParams();
  const { state } = useLocation();
  const [search, setSearch] = useState("");
  const [collapsed, setCollapsed] = useState({});
  const [pendingDelete, setPendingDelete] = useState(null);
  const [error, setError] = useState("");
  const [savingModule, setSavingModule] = useState(false);
  const savingRef = useRef(false);

  const baseCourse =
    courses.find(({ id }) => id === params.get("courseId")) ?? courses[0];
  const {
    course,
    loading,
    error: moduleError,
    reload,
  } = useCourseModules(userId, baseCourse);

  const term = search.trim().toLowerCase();
  const matchingModules = (
    loading || moduleError ? [] : (course?.modules ?? [])
  ).filter(
    ({ title, lessons }) =>
      title.toLowerCase().includes(term) ||
      lessons.some((lesson) => lesson.title.toLowerCase().includes(term)),
  );

  async function changeRemoteModules(operation) {
    if (savingRef.current) return;
    savingRef.current = true;
    setSavingModule(true);
    setError("");

    try {
      await operation();
      reload();
    } catch (saveError) {
      setError(learningError(saveError));
    } finally {
      savingRef.current = false;
      setSavingModule(false);
    }
  }

  function moveModule(moduleId, direction) {
    const ordered = [...course.modules];
    moveItem(ordered, moduleId, direction);

    return changeRemoteModules(() =>
      learningService.reorderModules(
        course.id,
        ordered.map(({ id }) => id),
      ),
    );
  }

  function moveLesson(moduleId, lessonId, direction) {
    const module = course.modules.find(({ id }) => id === moduleId);
    if (!module) return;

    const ordered = [...module.lessons];
    const index = ordered.findIndex(({ id }) => id === lessonId);
    const nextIndex = index + direction;
    if (index < 0 || nextIndex < 0 || nextIndex >= ordered.length) return;

    moveItem(ordered, lessonId, direction);

    return changeRemoteModules(() =>
      learningService.reorderLessons(
        course.id,
        moduleId,
        ordered.map(({ id }) => id),
      ),
    );
  }

  function confirmDelete() {
    if (!pendingDelete || savingModule) return;

    const { module, lesson } = pendingDelete;
    setPendingDelete(null);

    if (!lesson) {
      return changeRemoteModules(() =>
        learningService.deleteModule(course.id, module.id),
      );
    }

    return changeRemoteModules(() =>
      learningService.deleteLesson(course.id, module.id, lesson.id),
    );
  }

  if (coursesLoading) return <p role="status">Loading courses…</p>;
  if (coursesError) return <p role="alert">{coursesError}</p>;
  if (!course)
    return <p>No courses are available. Add a course in the database first.</p>;

  return (
    <div className="space-y-5 text-sm text-slate-900">
      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <div>
          <h2 className="text-lg font-semibold">Course Content</h2>
          <p className="mt-1 text-slate-600">
            Organize modules, manage lessons and control availability.
          </p>
        </div>
        <Link
          className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-blue-600 px-4 font-medium text-white hover:bg-blue-700"
          to={courseContentUrl(course.id, "/modules/new")}
        >
          <Plus className="size-4" aria-hidden="true" /> Add module
        </Link>
      </div>

      <div className="flex flex-wrap gap-3">
        <select
          className={`${field} max-w-full font-medium`}
          aria-label="Course"
          value={course.id}
          disabled={savingModule}
          onChange={(event) => {
            setSearch("");
            setError("");
            setPendingDelete(null);
            setParams({ courseId: event.target.value });
          }}
        >
          {courses.map(({ id, title }) => (
            <option key={id} value={id}>
              {title}
            </option>
          ))}
        </select>

        <label className="relative min-w-48 flex-1">
          <span className="sr-only">Search modules and lessons</span>
          <Search
            className="pointer-events-none absolute top-3 left-3 size-4 text-slate-500"
            aria-hidden="true"
          />
          <input
            type="search"
            className={`${field} w-full pl-9`}
            placeholder="Search modules and lessons"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </label>
      </div>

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
      {loading && (
        <p role="status" className={`${card} p-5`}>
          Loading course modules…
        </p>
      )}
      {moduleError && (
        <div role="alert" className={`${card} space-y-2 p-5`}>
          <p>{moduleError}</p>
          <button type="button" className={action} onClick={reload}>
            Try again
          </button>
        </div>
      )}

      {!loading && !moduleError && (
        <div className="grid gap-5 xl:grid-cols-[minmax(0,2.25fr)_minmax(0,1fr)]">
          <div className="min-w-0 space-y-4">
            {!matchingModules.length && (
              <p className={`${card} p-5 text-slate-600`}>
                {term
                  ? "No modules or lessons match your search."
                  : "Add a module to start building this course."}
              </p>
            )}

            {matchingModules.map((module) => {
              const open = Boolean(term) || !collapsed[module.id];
              const lessons = module.title.toLowerCase().includes(term)
                ? module.lessons
                : module.lessons.filter(({ title }) =>
                    title.toLowerCase().includes(term),
                  );

              return (
                <section
                  key={module.id}
                  className={`${card} overflow-hidden`}
                  aria-label={module.title}
                >
                  <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 bg-slate-50 px-4 py-3">
                    <button
                      type="button"
                      aria-expanded={open}
                      aria-controls={`lessons-${module.id}`}
                      className="flex min-w-0 items-center gap-3 rounded text-left"
                      onClick={() =>
                        setCollapsed((previous) => ({
                          ...previous,
                          [module.id]: open,
                        }))
                      }
                      disabled={Boolean(term)}
                    >
                      <ChevronDown
                        className={`size-3.5 shrink-0 text-slate-600 ${open ? "" : "-rotate-90"}`}
                        aria-hidden="true"
                      />
                      <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-blue-50 text-blue-700">
                        <Layers className="size-4" aria-hidden="true" />
                      </span>
                      <span className="min-w-0">
                        <span className="block font-semibold break-words">
                          {module.title}
                        </span>
                        <span className="block text-xs text-slate-600">
                          {module.lessons.length}{" "}
                          {module.lessons.length === 1 ? "lesson" : "lessons"}
                        </span>
                      </span>
                    </button>

                    <div className="ml-auto flex flex-wrap items-center gap-2">
                      <ContentActions
                        item={module}
                        siblings={course.modules}
                        editTo={courseContentUrl(
                          course.id,
                          `/modules/${module.id}/edit`,
                        )}
                        busy={savingModule}
                        onMove={(direction) => moveModule(module.id, direction)}
                        onDelete={() => setPendingDelete({ module })}
                      />
                      <Link
                        className={action}
                        to={courseContentUrl(course.id, "/lessons/new", {
                          moduleId: module.id,
                        })}
                        aria-label={`Add lesson to ${module.title}`}
                      >
                        <Plus className="size-3.5" aria-hidden="true" /> Add
                        lesson
                      </Link>
                    </div>
                  </div>

                  <div
                    id={`lessons-${module.id}`}
                    hidden={!open}
                    className="border-t border-slate-200"
                  >
                    {lessons.length ? (
                      <ul className="divide-y divide-slate-200">
                        {lessons.map((lesson) => (
                          <LessonRow
                            key={lesson.id}
                            lesson={lesson}
                            module={module}
                            courseId={course.id}
                            busy={savingModule}
                            onMove={moveLesson}
                            onDelete={(parent, selectedLesson) =>
                              setPendingDelete({
                                module: parent,
                                lesson: selectedLesson,
                              })
                            }
                          />
                        ))}
                      </ul>
                    ) : (
                      <p className="px-5 py-4 text-slate-600">
                        Add a lesson to start building this module.
                      </p>
                    )}
                  </div>
                </section>
              );
            })}
          </div>
          <CourseOverview course={course} />
        </div>
      )}

      {pendingDelete && (
        <ConfirmModal
          isOpen
          title={pendingDelete.lesson ? "Delete lesson?" : "Delete module?"}
          message={
            pendingDelete.lesson
              ? `Delete “${pendingDelete.lesson.title}” from this module?`
              : `Delete “${pendingDelete.module.title}” and all lessons in the module?`
          }
          confirmText="Delete"
          onCancel={() => setPendingDelete(null)}
          onConfirm={confirmDelete}
        />
      )}
    </div>
  );
}
