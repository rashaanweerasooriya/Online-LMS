import { Code, Database, Pencil, Search } from "lucide-react";
import { Link, useSearchParams } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import useCourseFlow from "../../hooks/useCourseFlow";
import {
  courseFlowPaths,
  courseForDisplay,
} from "../../services/courseFlowApi";
import {
  catalogueCourses,
  cataloguePath,
  coursePrice,
  filterCatalogue,
} from "../../services/studentCatalogueStore";

const courseVisuals = {
  code: {
    Icon: Code,
    color: "bg-blue-50 text-blue-700",
    badge: "bg-blue-100 text-blue-700",
  },
  database: {
    Icon: Database,
    color: "bg-emerald-50 text-emerald-600",
    badge: "bg-emerald-100 text-emerald-700",
  },
  design: {
    Icon: Pencil,
    color: "bg-purple-50 text-purple-700",
    badge: "bg-purple-100 text-purple-700",
  },
  advanced: {
    Icon: Code,
    color: "bg-amber-100 text-amber-700",
    badge: "bg-amber-200 text-amber-800",
  },
};

const control =
  "h-9 w-full min-w-0 rounded-lg border border-slate-200 bg-white px-3 text-sm focus-visible:outline-2 focus-visible:outline-blue-600";

function catalogueFilters(source) {
  return [
    {
      key: "category",
      label: "Category",
      empty: "All categories",
      options: [...new Set(source.map(({ category }) => category))],
    },
    {
      key: "instructor",
      label: "Instructor",
      empty: "All instructors",
      options: [...new Set(source.map(({ instructor }) => instructor))],
    },
    {
      key: "level",
      label: "Level",
      empty: "All levels",
      options: [...new Set(source.map(({ level }) => level))],
    },
    {
      key: "price",
      label: "Price",
      empty: "All prices",
      options: [
        { value: "free", label: "Free" },
        { value: "paid", label: "Paid" },
      ],
    },
    {
      key: "availability",
      label: "Availability",
      empty: "Any availability",
      options: [
        { value: "open", label: "Enrollment open" },
        { value: "closed", label: "Enrollment closed" },
      ],
    },
  ];
}

export function CourseTags({ course }) {
  return (
    <div className="flex flex-wrap gap-2 text-xs">
      <span className="rounded-full bg-blue-100 px-3 py-0.5 text-blue-700">
        {course.category}
      </span>
      <span className="rounded-full bg-slate-100 px-3 py-0.5 text-slate-700">
        {course.level}
      </span>
    </div>
  );
}

export function CourseIcon({ course, className, featured = false }) {
  const { Icon, color, badge } =
    courseVisuals[course.icon] ?? courseVisuals.code;

  return (
    <div
      className={`grid place-items-center ${featured ? badge : color} ${className}`}
      aria-hidden="true"
    >
      <Icon className="size-7" />
    </div>
  );
}

function CourseCard({ course, search }) {
  return (
    <article className="flex min-w-0 flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white">
      <CourseIcon course={course} className="h-28" />
      <div className="flex flex-1 flex-col p-5">
        <CourseTags course={course} />
        <h2 className="mt-3 text-sm font-semibold">{course.title}</h2>
        <p className="mt-2 text-[13px] leading-5 text-slate-600">
          {course.description}
        </p>
        <p className="mt-2 text-xs text-slate-600">
          {course.instructor} · {course.duration ?? `${course.weeks} weeks`}
        </p>
        <div className="mt-auto pt-4">
          <div className="flex items-center justify-between gap-3 border-t border-slate-200 pt-3">
            <span className="font-semibold">{coursePrice(course.price)}</span>
            <Link
              to={{ pathname: `${cataloguePath}/${course.id}`, search }}
              className="inline-flex min-h-9 items-center rounded-xl border border-slate-200 px-3 text-xs font-medium hover:bg-slate-50"
              aria-label={`View details for ${course.title}`}
            >
              View details
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}

export default function StudentCourseCatalogue() {
  const [params, setParams] = useSearchParams();
  const { token } = useAuth();
  const preview = token === "demo-jwt-student";
  const { data, error, loading } = useCourseFlow(
    preview ? null : courseFlowPaths.catalogue,
  );
  const source = preview
    ? catalogueCourses
    : (data ?? []).map(courseForDisplay);
  const filters = catalogueFilters(source);
  const courses = filterCatalogue(source, params);

  function setFilter(key, value) {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: true });
  }

  return (
    <div className="space-y-4 text-sm text-slate-900">
      <p className="text-slate-600">
        Explore courses and choose what you want to learn next.
      </p>

      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-[minmax(0,1.55fr)_repeat(3,minmax(0,1fr))_minmax(0,0.65fr)_minmax(0,1fr)]">
        <label className="relative min-w-0">
          <span className="sr-only">Search by course title or keyword</span>
          <Search
            className="pointer-events-none absolute top-2.5 left-3 size-4 text-slate-500"
            aria-hidden="true"
          />
          <input
            className={`${control} pl-9`}
            type="search"
            value={params.get("q") ?? ""}
            placeholder="Search by course title or keyword"
            onChange={(event) => setFilter("q", event.target.value)}
          />
        </label>

        {filters.map(({ key, label, empty, options }) => (
          <select
            className={control}
            key={key}
            aria-label={label}
            value={params.get(key) ?? ""}
            onChange={(event) => setFilter(key, event.target.value)}
          >
            <option value="">{empty}</option>
            {options.map((option) => {
              const value = typeof option === "string" ? option : option.value;
              return (
                <option key={value} value={value}>
                  {typeof option === "string" ? option : option.label}
                </option>
              );
            })}
          </select>
        ))}
      </div>

      <div className="flex items-center justify-between gap-2 text-xs">
        <p role="status" className="text-slate-600">
          {courses.length} {courses.length === 1 ? "course" : "courses"}
        </p>
        <button
          type="button"
          onClick={() => setParams({}, { replace: true })}
          className="font-medium text-blue-700 hover:underline"
        >
          Clear filters
        </button>
      </div>

      {loading ? (
        <p role="status" className="text-slate-600">
          Loading courses…
        </p>
      ) : error ? (
        <p role="alert" className="text-red-800">
          {error}
        </p>
      ) : courses.length ? (
        <div className="grid gap-5 lg:grid-cols-2 xl:grid-cols-3">
          {courses.map((course) => (
            <CourseCard
              key={course.id}
              course={course}
              search={params.toString()}
            />
          ))}
        </div>
      ) : (
        <p className="rounded-2xl border border-slate-200 bg-white p-6 text-center text-slate-600">
          No courses match your filters.
        </p>
      )}
    </div>
  );
}
