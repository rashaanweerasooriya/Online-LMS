import { useState } from "react";
import {
  ArrowLeft,
  BarChart3,
  Check,
  ChevronDown,
  Clock,
  FileText,
  Info,
  Layers,
  Lock,
  Plus,
  Video,
} from "lucide-react";
import { Link, useLocation, useParams } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import useCourseFlow from "../../hooks/useCourseFlow";
import { getApiErrorMessage } from "../../services/api";
import {
  courseFlowPaths,
  courseForDisplay,
  enrollmentForDisplay,
  requestCourseEnrollment,
} from "../../services/courseFlowApi";
import {
  catalogueCourse,
  cataloguePath,
  coursePrice,
  hasEnrollmentAccess,
  readEnrollmentRequests,
  requestEnrollment,
  studentEnrollmentsPath,
} from "../../services/studentCatalogueStore";
import { CourseIcon, CourseTags } from "./StudentCourseCatalogue";

const panel = "rounded-xl border border-slate-200 bg-white";
const linkStyle =
  "inline-flex items-center gap-2 font-medium text-blue-700 hover:underline";

function InstructorAvatar({ name, small = false }) {
  const initials = name
    .split(" ")
    .slice(0, 2)
    .map((part) => part[0])
    .join("");

  return (
    <span
      aria-hidden="true"
      className={`grid shrink-0 place-items-center rounded-full bg-blue-50 font-medium text-blue-700 ${
        small ? "size-7 bg-white text-xs" : "size-10 text-sm"
      }`}
    >
      {initials}
    </span>
  );
}

function CourseOverview({ course }) {
  return (
    <>
      <section className="flex items-center justify-between gap-5 rounded-xl border border-blue-100 bg-blue-50 p-6">
        <div className="min-w-0">
          <CourseTags course={course} />
          <h2 className="mt-3 text-2xl font-bold tracking-tight">
            {course.title}
          </h2>
          <p className="mt-3 max-w-md leading-5 text-slate-600">
            {course.description}
          </p>

          <div className="mt-4 flex flex-wrap items-center gap-2.5">
            <InstructorAvatar name={course.instructor} small />
            <p className="font-semibold">{course.instructor}</p>
            <p className="inline-flex items-center gap-1.5 text-xs text-slate-600">
              <Clock className="size-3.5" aria-hidden="true" />
              {course.duration ?? `${course.weeks} weeks`}
            </p>
          </div>
        </div>

        <CourseIcon
          course={course}
          className="hidden size-24 shrink-0 rounded-xl sm:grid"
          featured
        />
      </section>

      {course.about && (
        <section className={`${panel} p-6`}>
          <h2 className="text-base font-semibold">About this course</h2>
          <p className="mt-2 max-w-xl leading-6 text-slate-600">
            {course.about}
          </p>

          {course.objectives?.length > 0 && (
            <div className="mt-5 border-t border-slate-200 pt-5">
              <h3 className="font-semibold">What you’ll learn</h3>
              <ul className="mt-3 grid gap-3 text-slate-600 md:grid-cols-2">
                {course.objectives.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <Check
                      className="mt-0.5 size-4 shrink-0 text-blue-700"
                      aria-hidden="true"
                    />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>
      )}
    </>
  );
}

function CourseSyllabus({ course, hasAccess }) {
  const { modules } = course;
  const publishedLessons = modules.reduce(
    (sum, module) => sum + module.lessons.length,
    0,
  );
  const openModule = modules.find(({ lessons }) => lessons.length)?.id;

  return (
    <section className={`${panel} p-6`}>
      <h2 className="text-base font-semibold">Course content</h2>
      <p className="mt-0.5 text-xs text-slate-600">
        {modules.length} {modules.length === 1 ? "module" : "modules"} ·{" "}
        {publishedLessons} published{" "}
        {publishedLessons === 1 ? "lesson" : "lessons"}
      </p>

      <div className="mt-4 space-y-3">
        {modules.map((module) => (
          <details
            key={module.id}
            open={module.id === openModule}
            className="group overflow-hidden rounded-xl border border-slate-200"
          >
            <summary className="flex cursor-pointer list-none items-center gap-3 px-4 py-3.5 focus-visible:outline-2 focus-visible:outline-blue-600 group-open:bg-slate-50 [&::-webkit-details-marker]:hidden">
              <Layers
                className="size-4 shrink-0 text-blue-700"
                aria-hidden="true"
              />
              <span className="min-w-0 flex-1">
                <span className="block font-semibold">{module.title}</span>
                <span className="block text-xs text-slate-600">
                  {module.lessons.length
                    ? `${module.lessons.length} ${module.lessons.length === 1 ? "lesson" : "lessons"}`
                    : "Lessons coming soon"}
                </span>
              </span>
              <ChevronDown
                className="size-4 shrink-0 -rotate-90 text-slate-600 group-open:rotate-0"
                aria-hidden="true"
              />
            </summary>

            {module.lessons.length ? (
              <ul className="divide-y divide-slate-200 border-t border-slate-200">
                {module.lessons.map(({ id, title, duration, type }) => {
                  const Icon = type === "Video" ? Video : FileText;
                  const query = new URLSearchParams({
                    courseId: course.id,
                    lessonId: id,
                  });

                  return (
                    <li
                      key={id}
                      className="flex items-center gap-3 py-3 pr-4 pl-8"
                    >
                      <Icon
                        className="size-4 shrink-0 text-blue-700"
                        aria-hidden="true"
                      />

                      {hasAccess ? (
                        <Link
                          className="flex-1 font-medium text-blue-700 hover:underline"
                          to={`/student/lesson-viewer?${query}`}
                        >
                          {title}
                        </Link>
                      ) : (
                        <span className="flex-1">{title}</span>
                      )}

                      <span className="shrink-0 text-xs text-slate-600">
                        {duration} min
                      </span>

                      {!hasAccess && (
                        <>
                          <Lock
                            className="size-3.5 shrink-0 text-slate-600"
                            aria-hidden="true"
                          />
                          <span className="sr-only">Locked</span>
                        </>
                      )}
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="border-t border-slate-200 px-4 py-3 text-slate-600">
                No published lessons yet.
              </p>
            )}
          </details>
        ))}

        {!modules.length && (
          <p className="text-slate-600">Course content is coming soon.</p>
        )}
      </div>
    </section>
  );
}

function EnrollmentCard({ course, request, onRequest }) {
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const hasAccess = hasEnrollmentAccess(request);

  async function submitRequest() {
    setError("");
    setSubmitting(true);

    try {
      await onRequest();
    } catch (requestError) {
      setError(
        requestError.response
          ? getApiErrorMessage(requestError)
          : requestError.message,
      );
    } finally {
      setSubmitting(false);
    }
  }

  const details = [
    {
      label: "Duration",
      value: course.duration ?? `${course.weeks} weeks`,
      Icon: Clock,
    },
    { label: "Level", value: course.level, Icon: BarChart3 },
    ...(course.modules
      ? [{ label: "Modules", value: course.modules.length, Icon: Layers }]
      : []),
  ];

  return (
    <section className={`${panel} p-5`}>
      <div className="flex flex-wrap items-start justify-between gap-2">
        <h2 className="text-base font-semibold">Enrollment</h2>
        <span
          className={`rounded-full px-2.5 py-0.5 text-xs ${
            course.open
              ? "bg-emerald-100 text-emerald-800"
              : "bg-slate-100 text-slate-700"
          }`}
        >
          {course.open ? "Enrollment open" : "Enrollment closed"}
        </span>
      </div>

      <p className="mt-4 text-2xl font-bold">{coursePrice(course.price)}</p>

      <dl className="my-4 space-y-2.5 border-y border-slate-200 py-3">
        {details.map(({ label, value, Icon }) => (
          <div key={label} className="flex items-center justify-between gap-3">
            <dt className="flex items-center gap-2 text-slate-600">
              <Icon className="size-4" aria-hidden="true" />
              {label}
            </dt>
            <dd className="font-semibold">{value}</dd>
          </div>
        ))}
      </dl>

      {hasAccess ? (
        <p
          role="status"
          className="inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-lg bg-emerald-50 px-4 font-semibold text-emerald-800"
        >
          <Check className="size-4" aria-hidden="true" />
          {request.status === "active"
            ? "Active enrollment"
            : "Enrollment approved"}
        </p>
      ) : (
        <button
          type="button"
          disabled={submitting || Boolean(request) || !course.open}
          onClick={submitRequest}
          className="inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 font-semibold text-white hover:bg-blue-700 disabled:bg-slate-100 disabled:text-slate-700"
        >
          {request ? (
            <>
              <Check className="size-4" aria-hidden="true" />
              {request.status === "pending"
                ? "Request pending"
                : `Request ${request.status}`}
            </>
          ) : (
            <>
              <Plus className="size-4" aria-hidden="true" />
              {submitting ? "Submitting…" : "Request enrollment"}
            </>
          )}
        </button>
      )}

      {error && (
        <p role="alert" className="mt-3 text-xs text-red-800">
          {error}
        </p>
      )}

      {request ? (
        <Link
          to={studentEnrollmentsPath}
          className="mt-4 inline-block text-xs font-medium text-blue-700 hover:underline"
        >
          View enrollment status
        </Link>
      ) : (
        <p className="mt-4 flex gap-2 text-xs leading-5 text-slate-600">
          <Info className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          You can access lessons once your enrollment request is approved.
        </p>
      )}
    </section>
  );
}

function CourseDetailsBody({ course, userId, preview, initialRequest }) {
  const [request, setRequest] = useState(initialRequest);
  const hasAccess = hasEnrollmentAccess(request);

  async function enroll() {
    const result = preview
      ? requestEnrollment(userId, course.id, true)
      : enrollmentForDisplay(await requestCourseEnrollment(course.id));

    setRequest(result);
  }

  return (
    <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,2.06fr)_minmax(0,1fr)]">
      <div className="min-w-0 space-y-5">
        <CourseOverview course={course} />
        {course.modules && (
          <CourseSyllabus course={course} hasAccess={hasAccess} />
        )}
      </div>

      <aside className="min-w-0 space-y-5">
        <EnrollmentCard course={course} request={request} onRequest={enroll} />

        {!preview && hasAccess && (
          <div className={`${panel} flex flex-wrap gap-4 p-4`}>
            <Link
              className={linkStyle}
              to={`/student/lesson-viewer?courseId=${encodeURIComponent(course.id)}`}
            >
              Open Lesson Viewer
            </Link>
            <Link
              className={linkStyle}
              to={`/student/live-classes?courseId=${encodeURIComponent(course.id)}`}
            >
              Live Classes
            </Link>
          </div>
        )}

        <section className={`${panel} p-5`}>
          <h2 className="text-base font-semibold">Course instructor</h2>
          <div className="mt-4 flex items-center gap-3">
            <InstructorAvatar name={course.instructor} />
            <div>
              <p className="font-semibold">{course.instructor}</p>
              <p className="text-xs text-slate-600">Instructor</p>
            </div>
          </div>
        </section>
      </aside>
    </div>
  );
}

export default function StudentCourseDetails() {
  const { user, token } = useAuth();
  const { courseId } = useParams();
  const { search } = useLocation();
  const userId = user?.id ?? user?.email ?? "student";
  const preview = token === "demo-jwt-student";

  const courseResult = useCourseFlow(
    preview ? null : courseFlowPaths.detail(courseId),
  );
  const requestResult = useCourseFlow(
    preview ? null : courseFlowPaths.enrollments,
  );

  const course = preview
    ? catalogueCourse(userId, courseId)
    : courseResult.data && courseForDisplay(courseResult.data);

  const requests = preview
    ? readEnrollmentRequests(userId, true)
    : (requestResult.data ?? []).map(enrollmentForDisplay);

  const initialRequest = requests.find((item) => item.courseId === courseId);
  const loading = courseResult.loading || requestResult.loading;
  const error = courseResult.error || requestResult.error;

  return (
    <div className="space-y-4 text-sm text-slate-900 xl:px-2">
      <Link to={{ pathname: cataloguePath, search }} className={linkStyle}>
        <ArrowLeft className="size-4" aria-hidden="true" /> Back to Course
        Catalogue
      </Link>

      {loading ? (
        <p role="status">Loading course details…</p>
      ) : error ? (
        <p role="alert" className="text-red-800">
          {error}
        </p>
      ) : course ? (
        <CourseDetailsBody
          key={`${userId}:${course.id}:${preview}`}
          course={course}
          userId={userId}
          preview={preview}
          initialRequest={initialRequest}
        />
      ) : (
        <section className={`${panel} p-6`}>
          <h2 className="text-base font-semibold">Course unavailable</h2>
          <p className="mt-2 text-slate-600">
            Choose an available course from the catalogue.
          </p>
        </section>
      )}
    </div>
  );
}
