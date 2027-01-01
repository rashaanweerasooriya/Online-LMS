import { BookOpen, Play, Video } from "lucide-react";
import { Link, useSearchParams } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import useCourseFlow from "../../hooks/useCourseFlow";
import {
  courseFlowPaths,
  enrollmentForDisplay,
} from "../../services/courseFlowApi";
import {
  classStatus,
  readStudentLiveClasses,
  studentLiveClassesPath,
} from "../../services/liveClassesStore";
import {
  cataloguePath,
  studentEnrollmentsPath,
} from "../../services/studentCatalogueStore";
import { studentCourseSummaries } from "../../services/studentLessonStore";
import { CourseIcon, CourseTags } from "./StudentCourseCatalogue";

const action =
  "inline-flex min-h-9 items-center gap-2 rounded-lg border border-slate-200 px-3 text-xs font-medium hover:bg-slate-50";

const panel = "rounded-2xl border border-slate-200 bg-white";

export default function StudentMyCourses() {
  const { user, token } = useAuth();
  const userId = user?.id ?? user?.email ?? "student";
  const preview = token === "demo-jwt-student";
  const [params] = useSearchParams();
  const requestedCourseId = params.get("courseId");

  const { data, error, loading } = useCourseFlow(
    preview ? null : courseFlowPaths.myCourses,
  );

  const courses = preview
    ? studentCourseSummaries(userId, true)
    : (data ?? [])
        .map(enrollmentForDisplay)
        .map(({ course, progress, status }) => ({
          ...course,
          progress,
          enrollmentStatus: status,
        }));

  const classes = useCourseFlow(
    preview ? null : "/student/learning/live-classes?when=upcoming",
  );
  const scheduledCourses = new Set(
    (preview ? readStudentLiveClasses(userId, true) : (classes.data ?? []))
      .filter((item) => classStatus(item) !== "Completed")
      .map(({ courseId }) => courseId),
  );

  const selectedCourse = courses.find(({ id }) => id === requestedCourseId);
  const visible = selectedCourse ? [selectedCourse] : courses;

  return (
    <div className="space-y-5 text-sm text-slate-900">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-slate-600">
          Open your enrolled courses and continue learning.
        </p>

        <div className="flex flex-wrap gap-2">
          {!preview && (
            <Link to="/student/attendance" className={`${action} bg-white`}>
              My Attendance
            </Link>
          )}

          <Link to={cataloguePath} className={`${action} bg-white`}>
            <BookOpen className="size-4" aria-hidden="true" />
            Browse courses
          </Link>
        </div>
      </div>

      {selectedCourse && (
        <Link
          to="/student/my-courses"
          className="inline-block font-medium text-blue-700 hover:underline"
        >
          View all my courses
        </Link>
      )}

      {requestedCourseId && !selectedCourse && !loading && !error && (
        <p
          role="status"
          className="rounded-lg bg-amber-50 px-4 py-2 text-amber-900"
        >
          This course requires an active or approved enrollment.
        </p>
      )}

      {loading ? (
        <p role="status">Loading your courses…</p>
      ) : error ? (
        <p role="alert" className="text-red-800">
          {error}
        </p>
      ) : visible.length ? (
        <div className="grid gap-5 lg:grid-cols-2">
          {visible.map((course) => {
            const query = new URLSearchParams({ courseId: course.id });
            const status =
              course.enrollmentStatus === "active"
                ? "Active"
                : preview
                  ? "Approved"
                  : "Completed";

            return (
              <article
                key={course.id}
                className={`${panel} flex min-w-0 flex-col gap-4 p-5`}
              >
                <header className="flex items-start gap-3">
                  <CourseIcon
                    course={course}
                    className="size-10 shrink-0 rounded-lg [&_svg]:size-5"
                  />

                  <div className="min-w-0">
                    <h2 className="text-base font-semibold">{course.title}</h2>
                    <p className="mt-0.5 text-xs text-slate-600">
                      {course.instructor} · {status}
                    </p>
                  </div>
                </header>

                <CourseTags course={course} />
                <p className="flex-1 text-slate-600">{course.description}</p>

                <div className="space-y-1 text-xs text-slate-600">
                  <div className="flex justify-between gap-3">
                    <span>
                      {preview
                        ? `${course.completed} of ${course.lessonCount} published lessons completed`
                        : "Course progress"}
                    </span>
                    <span>{course.progress}%</span>
                  </div>

                  <progress
                    className="block h-2 w-full accent-blue-600"
                    value={course.progress}
                    max={100}
                    aria-label={`Progress for ${course.title}`}
                  />
                </div>

                <footer className="flex flex-wrap gap-2 border-t border-slate-200 pt-4">
                  <Link
                    className={`${action} border-blue-600 bg-blue-600 text-white hover:bg-blue-700`}
                    to={`${cataloguePath}/${course.id}`}
                  >
                    <Play className="size-4" aria-hidden="true" />
                    Open course
                  </Link>

                  {scheduledCourses.has(course.id) && (
                    <Link
                      className={action}
                      to={`${studentLiveClassesPath}?${query}`}
                    >
                      <Video className="size-4" aria-hidden="true" />
                      Live classes
                    </Link>
                  )}
                </footer>
              </article>
            );
          })}
        </div>
      ) : (
        <section className={`${panel} space-y-2 p-5`}>
          <h2 className="text-base font-semibold">No enrolled courses yet</h2>
          <p className="text-slate-600">
            Your courses appear here once enrollment is approved.
          </p>
          <Link
            to={studentEnrollmentsPath}
            className="inline-block font-medium text-blue-700 hover:underline"
          >
            View enrollment requests
          </Link>
        </section>
      )}
    </div>
  );
}
