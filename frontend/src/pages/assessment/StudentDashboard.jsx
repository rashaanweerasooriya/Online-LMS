import { useState } from "react";
import {
  BarChart3,
  BookOpen,
  CalendarDays,
  Check,
  Play,
  Video,
} from "lucide-react";
import { Link } from "react-router-dom";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import Table from "../../components/common/Table";
import StatusBadge from "../../components/project-specific/StatusBadge";
import { useAuth } from "../../context/AuthContext";
import useCourseFlow from "../../hooks/useCourseFlow";
import {
  courseFlowPaths,
  enrollmentForDisplay,
} from "../../services/courseFlowApi";
import {
  classStart,
  classStatus,
  formatLiveClassDate,
  readStudentLiveClasses,
  studentLiveClassesPath,
} from "../../services/liveClassesStore";
import { cataloguePath } from "../../services/studentCatalogueStore";
import {
  lessonViewerPath,
  studentCourseSummaries,
} from "../../services/studentLessonStore";
import { CourseIcon } from "../learning/StudentCourseCatalogue";

const panel = "rounded-2xl border border-slate-200 bg-white";
const dashboardLink = "font-medium text-blue-700 hover:underline";
const timeZone = "Asia/Colombo";
const displayDate = new Intl.DateTimeFormat("en-GB", {
  timeZone,
  day: "numeric",
  month: "short",
  year: "numeric",
});
const isoDate = new Intl.DateTimeFormat("sv-SE", {
  timeZone,
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
});
const monthAndDay = new Intl.DateTimeFormat("en-GB", {
  timeZone,
  day: "numeric",
  month: "short",
});

const activity = [
  { day: "Mon", viewed: 2, completed: 1 },
  { day: "Tue", viewed: 3, completed: 2 },
  { day: "Wed", viewed: 3, completed: 2 },
  { day: "Thu", viewed: 5, completed: 3 },
  { day: "Fri", viewed: 4, completed: 3 },
  { day: "Sat", viewed: 6, completed: 4 },
];

const courseColumns = [
  {
    key: "title",
    label: "Course",
    render: (course) => (
      <div className="flex items-center gap-3 font-semibold text-slate-900">
        <CourseIcon
          course={course}
          className="size-8 shrink-0 rounded-lg [&_svg]:size-4"
        />
        {course.title}
      </div>
    ),
  },
  { key: "category", label: "Category" },
  { key: "moduleCount", label: "Modules" },
  { key: "lessonCount", label: "Lessons" },
  {
    key: "enrollmentStatus",
    label: "Status",
    render: ({ enrollmentStatus }) => (
      <StatusBadge
        status={enrollmentStatus === "active" ? "Active" : "Approved"}
        variant="student"
      />
    ),
  },
  {
    key: "action",
    label: "Action",
    align: "right",
    render: ({ id, title }) => (
      <Link
        className={dashboardLink}
        to={`${cataloguePath}/${encodeURIComponent(id)}`}
        aria-label={`Open course: ${title}`}
      >
        Open course
      </Link>
    ),
  },
];

function WelcomeBanner({ name, activeCourse }) {
  return (
    <section className="relative isolate flex min-h-56 items-center overflow-hidden rounded-2xl bg-linear-to-r from-[#1545AD] via-[#185BE0] to-[#2875ED] px-6 py-8 text-white sm:px-8">
      <div>
        <h2 className="text-2xl font-bold tracking-tight sm:text-[28px]">
          Welcome back, {name}
        </h2>
        <p className="mt-2 text-sm text-blue-100">
          {activeCourse
            ? `Continue learning in ${activeCourse.title}.`
            : "Explore the catalogue to find your next course."}
        </p>
        <Link
          to={
            activeCourse
              ? `${lessonViewerPath}?${new URLSearchParams({ courseId: activeCourse.id })}`
              : cataloguePath
          }
          className="mt-5 inline-flex min-h-10 items-center gap-2 rounded-xl bg-white px-4 text-sm font-medium text-blue-700 hover:bg-blue-50"
        >
          <Play className="size-4" aria-hidden="true" />{" "}
          {activeCourse ? "Continue learning" : "Browse courses"}
        </Link>
      </div>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 right-12 hidden size-64 -translate-y-1/2 place-items-center rounded-full border border-white/15 xl:grid"
      >
        <div className="absolute size-44 rounded-full border border-dashed border-white/25" />
        <div className="grid h-24 w-28 -rotate-6 place-items-center rounded-2xl border border-white/25 bg-white/15">
          <BookOpen className="size-9" />
        </div>
        <div className="absolute top-12 right-0 grid size-11 rotate-6 place-items-center rounded-xl border border-white/25 bg-white/15">
          <Video className="size-4" />
        </div>
        <div className="absolute bottom-14 -left-1 grid size-11 -rotate-6 place-items-center rounded-xl border border-white/25 bg-white/15">
          <Check className="size-4" />
        </div>
      </div>
    </section>
  );
}

function LearningActivity() {
  return (
    <section
      className={`${panel} min-w-0 p-5`}
      aria-labelledby="learning-activity"
    >
      <div className="mb-5 flex flex-wrap justify-between gap-2">
        <div>
          <h2 id="learning-activity" className="text-[15px] font-semibold">
            Learning Activity
          </h2>
          <p className="mt-0.5 text-xs text-slate-600">
            Weekly activity · sample data
          </p>
        </div>
        <div className="flex flex-wrap items-start gap-3 text-xs text-slate-600">
          <span className="flex items-center gap-1.5">
            <span
              className="size-2 rounded-full bg-blue-600"
              aria-hidden="true"
            />
            Lessons viewed
          </span>
          <span className="flex items-center gap-1.5">
            <span
              className="size-2 rounded-full bg-blue-200"
              aria-hidden="true"
            />
            Completed
          </span>
        </div>
      </div>

      <div className="h-[205px]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={activity}
            margin={{ top: 6, right: 0, bottom: 0, left: 0 }}
            barGap={4}
            accessibilityLayer
          >
            <CartesianGrid vertical={false} stroke="#E2E8F0" />
            <XAxis
              dataKey="day"
              tickLine={false}
              tick={{ fill: "#475569", fontSize: 12 }}
              axisLine={{ stroke: "#E2E8F0" }}
            />
            <YAxis
              width={24}
              domain={[0, 8]}
              ticks={[0, 2, 4, 6, 8]}
              tickLine={false}
              axisLine={false}
              tick={{ fill: "#475569", fontSize: 12 }}
            />
            <Tooltip cursor={{ fill: "#F1F5F9" }} />
            <Bar
              dataKey="viewed"
              name="Lessons viewed"
              fill="#2563EB"
              radius={[6, 6, 0, 0]}
              maxBarSize={16}
            />
            <Bar
              dataKey="completed"
              name="Completed"
              fill="#BFDBFE"
              radius={[6, 6, 0, 0]}
              maxBarSize={16}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}

function UpcomingClasses({ nextClass }) {
  const nextDate = nextClass && classStart(nextClass);
  const [day, month] = nextClass ? monthAndDay.format(nextDate).split(" ") : [];

  return (
    <section
      className={`${panel} p-5`}
      aria-labelledby="student-upcoming-classes"
    >
      <header className="mb-4 flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2
            id="student-upcoming-classes"
            className="text-[15px] font-semibold"
          >
            Upcoming Classes
          </h2>
          <p className="mt-0.5 text-xs text-slate-600">Your course schedule</p>
        </div>
        <Link
          to={studentLiveClassesPath}
          className={`${dashboardLink} text-xs`}
        >
          View schedule
        </Link>
      </header>
      {nextClass ? (
        <article className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3">
          <time
            dateTime={nextClass.date}
            aria-label={displayDate.format(nextDate)}
            className="flex size-10 shrink-0 flex-col items-center justify-center rounded-lg bg-blue-50 leading-tight font-semibold text-blue-700"
          >
            <span className="text-sm">{day}</span>
            <span className="text-[10px] uppercase">{month}</span>
          </time>
          <div>
            <h3 className="text-sm font-semibold">{nextClass.topic}</h3>
            <p className="mt-0.5 text-xs text-slate-600">
              {nextClass.courseTitle} · {formatLiveClassDate(nextClass).time}
            </p>
          </div>
        </article>
      ) : (
        <p className="text-sm text-slate-600">No upcoming classes.</p>
      )}
    </section>
  );
}

export default function StudentDashboard() {
  const { user, token } = useAuth();
  const userId = user?.id ?? user?.email ?? "student";
  const name = user?.name?.trim().split(/\s+/)[0] || "Student";
  const [today] = useState(() => new Date());
  const preview = token === "demo-jwt-student";
  const enrollments = useCourseFlow(preview ? null : courseFlowPaths.myCourses);
  const classes = useCourseFlow(
    preview ? null : "/student/learning/live-classes?when=upcoming",
  );
  const courses = preview
    ? studentCourseSummaries(userId, true)
    : (enrollments.data ?? []).map(enrollmentForDisplay).map((row) => ({
        ...row.course,
        completed: row.completedLessons,
        progress: row.progress,
        enrollmentStatus: row.status,
      }));
  const activeCourse = courses[0];
  const upcomingClasses = preview
    ? readStudentLiveClasses(userId, true).filter(
        (item) => classStatus(item, today.getTime()) !== "Completed",
      )
    : (classes.data ?? []);
  const nextClass = upcomingClasses[0];
  const completedLessons = courses.reduce(
    (total, course) => total + course.completed,
    0,
  );
  const progress = activeCourse?.progress ?? 0;
  const stats = [
    {
      label: "Active Courses",
      value: courses.length,
      detail: "Available in My Courses",
      icon: BookOpen,
      accent: "bg-blue-50 text-blue-700",
    },
    {
      label: "Completed Lessons",
      value: completedLessons,
      detail: "Across accessible courses",
      icon: Check,
      accent: "bg-emerald-50 text-emerald-700",
    },
    {
      label: "Course Progress",
      value: `${progress}%`,
      detail: activeCourse?.title ?? "No enrolled courses",
      icon: BarChart3,
      accent: "bg-purple-50 text-purple-700",
    },
    {
      label: "Upcoming Classes",
      value: upcomingClasses.length,
      detail: nextClass
        ? `Next on ${monthAndDay.format(classStart(nextClass))}`
        : "No upcoming classes",
      icon: CalendarDays,
      accent: "bg-amber-100 text-amber-700",
    },
  ];

  return (
    <div className="space-y-5 text-slate-900">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-slate-600">
          Pick up where you left off and track your upcoming classes.
        </p>
        <time
          dateTime={isoDate.format(today)}
          className="inline-flex min-h-9 items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 text-sm"
        >
          <CalendarDays className="size-4 text-slate-600" aria-hidden="true" />
          {displayDate.format(today)}
        </time>
      </div>

      <WelcomeBanner name={name} activeCourse={activeCourse} />

      <dl className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map(({ label, value, detail, icon: Icon, accent }) => (
          <div key={label} className={`${panel} p-5`}>
            <dt className="flex items-center gap-3 text-sm text-slate-600">
              <span
                className={`grid size-8 shrink-0 place-items-center rounded-lg ${accent}`}
              >
                <Icon className="size-4" aria-hidden="true" />
              </span>
              {label}
            </dt>
            <dd className="mt-2 text-[28px] leading-9 font-bold">{value}</dd>
            <dd className="mt-0.5 text-xs text-slate-600">{detail}</dd>
          </div>
        ))}
      </dl>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.42fr)_minmax(0,1fr)]">
        <LearningActivity />
        <UpcomingClasses nextClass={nextClass} />
      </div>

      <section
        className={`${panel} overflow-hidden`}
        aria-labelledby="student-my-courses"
      >
        <header className="px-5 py-4">
          <h2 id="student-my-courses" className="text-[15px] font-semibold">
            My Courses
          </h2>
          <p className="mt-0.5 text-xs text-slate-600">Courses you can open</p>
        </header>
        <Table
          data={courses}
          columns={courseColumns}
          className="rounded-none border-x-0 border-b-0 [&_tbody_tr]:h-16"
          emptyTitle="No enrolled courses"
          aria-labelledby="student-my-courses"
        />
      </section>
    </div>
  );
}
