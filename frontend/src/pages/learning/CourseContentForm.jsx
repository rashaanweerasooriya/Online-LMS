import { useState } from "react";
import {
  ArrowLeft,
  FileText,
  Info,
  Laptop,
  Layers,
  Plus,
  Video,
} from "lucide-react";
import {
  Link,
  useNavigate,
  useParams,
  useSearchParams,
} from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import {
  courseContentPath,
  courseContentUrl,
  readSavedCourseContent,
} from "../../services/courseContentStore";
import {
  useCourseModules,
  useLearningCourses,
} from "../../hooks/useCourseModules";
import { learningError, learningService } from "../../services/learningService";

const panel = "rounded-xl border border-slate-200 bg-white";
const control =
  "block w-full min-w-0 rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm font-normal text-slate-900 placeholder:text-slate-500 focus-visible:outline-2 focus-visible:outline-blue-600";
const twoColumns = "grid gap-4 md:grid-cols-2";

const availabilityOptions = [
  { value: "draft", label: "Draft" },
  { value: "published", label: "Publish now" },
  { value: "scheduled", label: "Schedule" },
];

function Field({ label, required, hint, children }) {
  return (
    <label className="block text-sm font-semibold text-slate-900">
      <span className="mb-1.5 block">
        {label}
        {required && (
          <span className="ml-0.5 text-red-700" aria-hidden="true">
            *
          </span>
        )}
      </span>
      {children}
      {hint && (
        <span className="mt-1.5 block text-xs font-normal text-slate-600">
          {hint}
        </span>
      )}
    </label>
  );
}

function CourseContext({ course, module, lessonForm, editing }) {
  const entries = lessonForm
    ? (module?.lessons ?? []).map((lesson) => ({
        id: lesson.id,
        title: lesson.title,
        detail: `${lesson.duration} min`,
        Icon: lesson.type === "Video" ? Video : FileText,
      }))
    : course.modules.map(({ id, title, lessons }) => ({
        id,
        title,
        detail: `${lessons.length} ${lessons.length === 1 ? "lesson" : "lessons"}`,
        Icon: Layers,
      }));

  const tip = lessonForm
    ? "Scheduled lessons become available to enrolled students at the selected date and time."
    : editing
      ? "Open the module from Course Content to manage its lessons."
      : "After you create this module, open it from Course Content to add its first lesson.";

  return (
    <aside className="min-w-0 space-y-6">
      <section className={`${panel} p-5`}>
        <div className="flex items-center gap-3">
          <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-blue-50 text-blue-700">
            <Laptop className="size-5" aria-hidden="true" />
          </span>
          <div>
            <h3 className="text-base font-semibold">Course context</h3>
            <p className="text-xs text-slate-600">{course.title}</p>
          </div>
        </div>

        <dl className="mt-5 space-y-2 text-sm">
          {lessonForm && (
            <div className="flex justify-between gap-3">
              <dt className="text-slate-600">Module</dt>
              <dd className="text-right font-semibold">
                {module?.title ?? "—"}
              </dd>
            </div>
          )}
          <div className="flex justify-between gap-3">
            <dt className="text-slate-600">
              {lessonForm ? "Current lessons" : "Current modules"}
            </dt>
            <dd className="font-semibold">
              {lessonForm
                ? (module?.lessons.length ?? 0)
                : course.modules.length}
            </dd>
          </div>
        </dl>

        <div className="mt-4 flex gap-2.5 rounded-lg bg-blue-50 p-3.5 text-xs leading-5">
          <Info
            className="mt-0.5 size-4 shrink-0 text-blue-700"
            aria-hidden="true"
          />
          <p>{tip}</p>
        </div>
      </section>

      <section className={`${panel} p-5`}>
        <h3 className="mb-3 text-base font-semibold">
          {lessonForm ? "Existing lessons" : "Current module order"}
        </h3>
        {entries.length ? (
          <ul className="space-y-3 text-sm">
            {entries.map(({ id, title, detail, Icon }) => (
              <li key={id} className="flex items-center gap-2.5">
                <Icon
                  className="size-4 shrink-0 text-blue-700"
                  aria-hidden="true"
                />
                <span className="min-w-0 break-words">{title}</span>
                <span className="ml-auto shrink-0 text-xs text-slate-600">
                  {detail}
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-slate-600">
            {lessonForm
              ? "No lessons in this module yet."
              : "No modules in this course yet."}
          </p>
        )}
      </section>
    </aside>
  );
}

function ModuleFields({ module }) {
  return (
    <>
      <Field
        label="Module title"
        required
        hint="Use a short title that describes the topic."
      >
        <input
          className={control}
          name="title"
          required
          maxLength={120}
          defaultValue={module?.title}
          placeholder="e.g. JavaScript Essentials"
        />
      </Field>
      <Field label="Description (optional)">
        <textarea
          className={`${control} min-h-26 resize-y`}
          name="description"
          rows={3}
          defaultValue={module?.description}
          placeholder="Describe what this module covers."
        />
      </Field>
      <Field
        label="Learning Objectives (optional)"
        hint="Example: Declare variables, write functions, and handle button clicks."
      >
        <textarea
          className={`${control} min-h-26 resize-y`}
          name="objectives"
          rows={3}
          defaultValue={module?.objectives}
          placeholder="What should students be able to do after completing this module?"
        />
      </Field>
    </>
  );
}

function LessonFields({
  course,
  lesson,
  selectedModuleId,
  setSelectedModuleId,
}) {
  const [type, setType] = useState(lesson?.type ?? "Video");
  const [availability, setAvailability] = useState(
    lesson?.availability ?? "draft",
  );
  // Convert the database timestamp to Sri Lanka date/time for the inputs.
  const publishTimestamp = Date.parse(lesson?.publishAt ?? "");
  const localPublishAt = Number.isFinite(publishTimestamp)
    ? new Date(publishTimestamp + 330 * 60 * 1000).toISOString()
    : "";

  const [date, setDate] = useState(localPublishAt.slice(0, 10));
  const [time, setTime] = useState(localPublishAt.slice(11, 16));

  return (
    <>
      <div className={twoColumns}>
        <Field label="Module" required>
          <select
            name="moduleId"
            className={control}
            value={selectedModuleId}
            onChange={(event) => setSelectedModuleId(event.target.value)}
            required
          >
            {course.modules.map(({ id, title }) => (
              <option key={id} value={id}>
                {title}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Lesson title" required>
          <input
            className={control}
            name="title"
            required
            maxLength={120}
            defaultValue={lesson?.title}
            placeholder="e.g. Understanding HTML Forms"
          />
        </Field>
      </div>

      <Field label="Description (optional)">
        <textarea
          className={`${control} min-h-20 resize-y`}
          name="description"
          rows={2}
          defaultValue={lesson?.description}
          placeholder="What will students learn in this lesson?"
        />
      </Field>

      <div className={twoColumns}>
        <Field label="Lesson type" required>
          <select
            name="type"
            className={control}
            value={type}
            onChange={(event) => setType(event.target.value)}
            required
          >
            <option value="Video">Video</option>
            <option value="Reading">Reading</option>
          </select>
        </Field>
        <Field label="Duration (minutes)" required>
          <input
            className={control}
            name="duration"
            type="number"
            min="1"
            step="1"
            required
            defaultValue={lesson?.duration}
            placeholder="e.g. 10"
          />
        </Field>
      </div>

      <div hidden={type !== "Video"}>
        <Field label="Video URL (optional)">
          <input
            className={control}
            name="videoUrl"
            type="url"
            disabled={type !== "Video"}
            defaultValue={lesson?.videoUrl}
            placeholder="https://"
          />
        </Field>
      </div>

      <fieldset>
        <legend className="mb-1.5 font-semibold">Availability</legend>
        <div className="grid gap-2 sm:grid-cols-3">
          {availabilityOptions.map(({ value, label }) => (
            <label
              key={value}
              className={`flex min-h-10 cursor-pointer items-center gap-2 rounded-lg border px-3 ${
                availability === value
                  ? "border-blue-600 bg-blue-50 font-medium text-blue-700"
                  : "border-slate-300"
              }`}
            >
              <input
                className="size-4 accent-blue-600"
                name="availability"
                type="radio"
                value={value}
                checked={availability === value}
                onChange={() => setAvailability(value)}
              />
              {label}
            </label>
          ))}
        </div>
      </fieldset>

      {availability === "scheduled" && (
        <div className={twoColumns}>
          <Field label="Publish date" required>
            <input
              className={control}
              name="publishDate"
              type="date"
              required
              value={date}
              onChange={(event) => setDate(event.target.value)}
            />
          </Field>
          <Field label="Publish time (Sri Lanka)" required>
            <input
              className={control}
              name="publishTime"
              type="time"
              required
              value={time}
              onChange={(event) => setTime(event.target.value)}
            />
          </Field>
        </div>
      )}
    </>
  );
}

function formValues(form, lessonForm, lesson) {
  const data = new FormData(form);
  const title = String(data.get("title")).trim();
  const description = String(data.get("description") ?? "").trim();

  if (!title) throw new Error("Enter a title before saving.");

  if (!lessonForm) {
    return {
      title,
      description,
      objectives: String(data.get("objectives") ?? "").trim(),
    };
  }

  const duration = Number(data.get("duration"));
  if (!Number.isSafeInteger(duration) || duration < 1) {
    throw new Error("Enter a duration of at least one minute.");
  }

  const videoUrl = String(data.get("videoUrl") ?? "").trim();
  if (videoUrl && !/^https?:\/\//i.test(videoUrl)) {
    throw new Error("Enter a video URL beginning with https:// or http://.");
  }

  const availability = data.get("availability");
  const publishAt =
    availability === "scheduled"
      ? `${data.get("publishDate")}T${data.get("publishTime")}:00+05:30`
      : "";
  const publishTime = Date.parse(publishAt);

  if (
    publishAt &&
    (!Number.isFinite(publishTime) ||
      (publishTime <= Date.now() &&
        publishTime !== Date.parse(lesson?.publishAt)))
  ) {
    throw new Error("Choose a future publish date and time in Sri Lanka.");
  }

  return {
    title,
    description,
    duration,
    videoUrl,
    availability,
    publishAt,
    type: data.get("type"),
  };
}

function ContentEditor({
  course,
  originalModule,
  lesson,
  lessonForm,
  editing,
}) {
  const navigate = useNavigate();
  const [moduleId, setModuleId] = useState(originalModule?.id ?? "");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const item = lessonForm ? "lesson" : "module";
  const title = `${editing ? "Update" : "Add"} ${lessonForm ? "Lesson" : "Module"}`;
  const returnTo = courseContentUrl(course.id);
  const selectedModule = course.modules.find(({ id }) => id === moduleId);

  async function submit(event) {
    event.preventDefault();

    if (saving) return;

    setError("");
    setSaving(true);

    try {
      const values = formValues(event.currentTarget, lessonForm, lesson);

      // Module Management
      if (!lessonForm) {
        if (editing) {
          await learningService.updateModule(
            course.id,
            originalModule.id,
            values,
          );
        } else {
          await learningService.createModule(course.id, values);
        }
      }

      // Lesson Management
      else {
        if (!course.modules.some((module) => module.id === moduleId)) {
          throw new Error("Select an available module.");
        }

        if (editing) {
          await learningService.updateLesson(
            course.id,
            originalModule.id,
            lesson.id,
            {
              ...values,
              moduleId,
            },
          );
        } else {
          await learningService.createLesson(course.id, moduleId, values);
        }
      }

      navigate(returnTo, {
        state: {
          message: `${lessonForm ? "Lesson" : "Module"} ${
            editing ? "updated" : "created"
          }.`,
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
          to={returnTo}
          className="inline-flex items-center gap-2 font-medium text-blue-700 hover:underline"
        >
          <ArrowLeft className="size-4" aria-hidden="true" /> Back to Course
          Content
        </Link>
        <h2 className="mt-3 text-lg font-semibold">{title}</h2>
        <p className="mt-1 text-slate-600">
          {editing ? "Update" : "Create"} a {item}{" "}
          {lessonForm
            ? "and choose when students can access it."
            : "to group related lessons in your course."}
        </p>
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.42fr)_minmax(0,1fr)]">
        <form onSubmit={submit} className={panel}>
          <h3 className="border-b border-slate-200 px-6 py-4 text-base font-semibold">
            {lessonForm ? "Lesson" : "Module"} details
          </h3>
          <div className="space-y-5 p-6">
            {error && (
              <p role="alert" className="rounded-lg bg-red-50 p-3 text-red-800">
                {error}
              </p>
            )}
            {lessonForm ? (
              <LessonFields
                course={course}
                lesson={lesson}
                selectedModuleId={moduleId}
                setSelectedModuleId={setModuleId}
              />
            ) : (
              <ModuleFields module={originalModule} />
            )}
          </div>

          <div className="flex flex-wrap items-center justify-end gap-3 border-t border-slate-200 px-6 py-4">
            <Link
              to={returnTo}
              className="inline-flex min-h-10 items-center rounded-lg border border-slate-300 px-4 font-semibold hover:bg-slate-50"
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-blue-600 px-4 font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
            >
              {!editing && <Plus className="size-4" aria-hidden="true" />}
              {saving ? "Saving…" : `${editing ? "Update" : "Create"} ${item}`}
            </button>
          </div>
        </form>

        <CourseContext
          course={course}
          module={selectedModule}
          lessonForm={lessonForm}
          editing={editing}
        />
      </div>
    </div>
  );
}

export default function CourseContentForm({ kind, editing = false }) {
  const { user } = useAuth();
  const userId = user?.id ?? user?.email ?? "instructor";
  const { moduleId, lessonId } = useParams();
  const [params] = useSearchParams();

  const {
    courses,
    loading: coursesLoading,
    error: coursesError,
  } = useLearningCourses(userId, readSavedCourseContent(userId));

  const courseId = params.get("courseId");
  const baseCourse = courseId
    ? courses.find(({ id }) => id === courseId)
    : courses[0];
  const lessonForm = kind === "lesson";

  const { course, loading, error, reload } = useCourseModules(
    userId,
    baseCourse,
    !lessonForm && editing ? moduleId : undefined,
  );

  const selectedModuleId = moduleId || params.get("moduleId");
  const module = selectedModuleId
    ? course?.modules.find(({ id }) => id === selectedModuleId)
    : course?.modules[0];
  const lesson = module?.lessons?.find(({ id }) => id === lessonId);
  const missingItem =
    !course ||
    (editing && (!module || (lessonForm && !lesson))) ||
    (lessonForm && !module);

  if (coursesLoading || loading) {
    return (
      <p role="status" className={`${panel} p-6 text-sm`}>
        Loading course modules…
      </p>
    );
  }

  if (coursesError) return <p role="alert">{coursesError}</p>;

  if (error) {
    return (
      <section className={`${panel} space-y-3 p-6 text-sm`}>
        <p role="alert">{error}</p>
        <button
          type="button"
          onClick={reload}
          className="font-semibold text-blue-700 underline"
        >
          Try again
        </button>
      </section>
    );
  }

  if (missingItem) {
    return (
      <section className={`${panel} space-y-3 p-6 text-sm text-slate-900`}>
        <h2 className="text-base font-semibold">Course content unavailable</h2>
        <p>Open an available course or module from Course Content.</p>
        <Link
          className="inline-flex items-center gap-2 text-blue-700 hover:underline"
          to={course?.id ? courseContentUrl(course.id) : courseContentPath}
        >
          <ArrowLeft className="size-4" aria-hidden="true" /> Back to Course
          Content
        </Link>
      </section>
    );
  }

  return (
    <ContentEditor
      key={`${userId}:${course.id}:${kind}:${editing}:${moduleId ?? selectedModuleId}:${lessonId}`}
      course={course}
      originalModule={editing || lessonForm ? module : undefined}
      lesson={lesson}
      lessonForm={lessonForm}
      editing={editing}
    />
  );
}
