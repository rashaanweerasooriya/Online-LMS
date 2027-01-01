import { ArrowRight, BookOpen, Layers } from "lucide-react";
import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import useCourseFlow from "../../hooks/useCourseFlow";
import {
  courseContentUrl,
  readCourseContent,
} from "../../services/courseContentStore";
import {
  DEMO_INSTRUCTOR_ID,
  getDemoInstructorCourses,
} from "../../services/courseService";

const card = "rounded-2xl border border-slate-200 bg-white";

function lessonCount(lessons) {
  return Array.isArray(lessons) ? lessons.length : Number(lessons ?? 0);
}

export default function InstructorMyCourses() {
  const { user, token } = useAuth();
  const demo = token === "demo-jwt-instructor";
  const instructorId = user?.id;
  const { data, error, loading } = useCourseFlow(demo ? null : "/courses");
  const assignments = demo
    ? getDemoInstructorCourses(instructorId)
    : (data ?? []).map((course) => ({
        ...course,
        category: course.category?.name,
        canManageContent: true,
      }));
  const courses = new Map(
    (Array.isArray(assignments) ? assignments : [])
      .filter((course) => course?.id && course?.title)
      .map((course) => [String(course.id), course]),
  );

  if (demo && String(instructorId) === DEMO_INSTRUCTOR_ID) {
    for (const course of readCourseContent(instructorId)) {
      courses.set(String(course.id), { ...course, canManageContent: true });
    }
  }

  return (
    <div className="space-y-5 text-sm text-slate-900">
      <p className="text-slate-600">Courses and modules assigned to you.</p>
      {loading ? (
        <p role="status">Loading assigned courses…</p>
      ) : error ? (
        <p role="alert" className="text-red-700">
          {error}
        </p>
      ) : courses.size === 0 ? (
        <section className={`${card} p-5`}>
          <h2 className="text-base font-semibold">No assigned courses</h2>
          <p className="mt-1 text-slate-600">
            Your courses will appear here once they are assigned to you.
          </p>
        </section>
      ) : (
        <div className="grid items-start gap-5 lg:grid-cols-2">
          {[...courses.values()].map((course) => {
            const modules = Array.isArray(course.modules) ? course.modules : [];

            return (
              <article key={course.id} className={`${card} space-y-4 p-5`}>
                <header className="flex items-start gap-3">
                  <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-blue-50 text-blue-700">
                    <BookOpen className="size-5" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <h2 className="break-words text-base font-semibold">
                      {course.title}
                    </h2>
                    {course.category && (
                      <p className="text-xs text-slate-600">
                        {course.category}
                      </p>
                    )}
                  </div>
                </header>
                {course.description && (
                  <p className="text-slate-600">{course.description}</p>
                )}
                <div className="border-t border-slate-200 pt-3">
                  <h3 className="font-semibold">Modules</h3>
                  {modules.length === 0 ? (
                    <p className="mt-2 text-slate-600">
                      No modules to display.
                    </p>
                  ) : (
                    <ul className="mt-2 divide-y divide-slate-100">
                      {modules.map((module) => {
                        const count = lessonCount(
                          module.lessons ?? module._count?.lessons,
                        );
                        return (
                          <li
                            key={module.id}
                            className="flex items-center gap-2 py-2.5"
                          >
                            <Layers
                              className="size-4 shrink-0 text-blue-700"
                              aria-hidden="true"
                            />
                            <span className="min-w-0 flex-1 break-words">
                              {module.title}
                            </span>
                            <span className="shrink-0 text-xs text-slate-600">
                              {count} {count === 1 ? "lesson" : "lessons"}
                            </span>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </div>
                {course.canManageContent && (
                  <Link
                    to={courseContentUrl(course.id)}
                    className="inline-flex min-h-9 items-center gap-2 rounded-lg bg-blue-600 px-3 text-xs font-semibold text-white hover:bg-blue-700"
                    aria-label={`Manage modules for ${course.title}`}
                  >
                    Manage modules{" "}
                    <ArrowRight className="size-4" aria-hidden="true" />
                  </Link>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
