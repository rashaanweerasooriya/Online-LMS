import {
  BookOpen,
  CalendarDays,
  Check,
  Code,
  Database,
  Layers,
  Users,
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
  formatLiveClassDate,
  liveClassTimeZone,
} from "../../services/liveClassesStore";

const demoCourses = [
  {
    id: "web-development-fundamentals",
    name: "Web Development Fundamentals",
    category: "Development",
    modules: 3,
    lessons: 5,
    status: "Open",
    icon: Code,
    accent: "bg-blue-50 text-blue-600",
  },
  {
    id: "database-design-essentials",
    name: "Database Design Essentials",
    category: "Data & Analytics",
    modules: 1,
    lessons: 1,
    status: "Open",
    icon: Database,
    accent: "bg-emerald-50 text-emerald-600",
  },
  {
    id: "modern-javascript-patterns",
    name: "Modern JavaScript Patterns",
    category: "Development",
    modules: 0,
    lessons: 0,
    status: "Closed",
    icon: Code,
    accent: "bg-amber-100 text-amber-700",
  },
];

const demoClasses = [
  {
    title: "Building Your First Web Page",
    course: demoCourses[0].name,
    day: 5,
    month: "Dec",
    time: "10:00 AM",
  },
  {
    title: "SQL Joins and Practical Queries",
    course: demoCourses[1].name,
    day: 7,
    month: "Dec",
    time: "2:30 PM",
  },
];

const weeklyActivity = [
  { day: "Mon", views: 11, opens: 6 },
  { day: "Tue", views: 18, opens: 10 },
  { day: "Wed", views: 14, opens: 9 },
  { day: "Thu", views: 24, opens: 15 },
  { day: "Fri", views: 20, opens: 13 },
  { day: "Sat", views: 29, opens: 21 },
];

const manageContentPath = "/instructor/modules-lessons";
const dashboardLinkClass = "font-medium text-blue-700 hover:underline";
const panelClass = "rounded-2xl border border-slate-200 bg-white";

const courseColumns = [
  {
    key: "name",
    label: "Course",
    render: ({ name, icon: Icon, accent }) => (
      <div className="flex items-center gap-3 font-semibold text-slate-900">
        <span
          className={`grid size-8 shrink-0 place-items-center rounded-lg ${accent}`}
        >
          <Icon className="size-4" aria-hidden="true" />
        </span>
        {name}
      </div>
    ),
  },
  { key: "category", label: "Category" },
  { key: "modules", label: "Modules" },
  { key: "lessons", label: "Lessons" },
  {
    key: "status",
    label: "Status",
    render: ({ status }) => (
      <StatusBadge
        status={status}
        variant={status === "Open" ? "active" : "archived"}
      />
    ),
  },
  {
    key: "action",
    label: "Action",
    align: "right",
    render: ({ id, name }) => (
      <Link
        className={dashboardLinkClass}
        to={{ pathname: manageContentPath, search: `?courseId=${id}` }}
        aria-label={`Manage content for ${name}`}
      >
        Manage content
      </Link>
    ),
  },
];

export default function InstructorDashboard() {
  const { user, token } = useAuth();
  const demo = token === "demo-jwt-instructor";
  const assigned = useCourseFlow(demo ? null : "/courses");
  const schedule = useCourseFlow(demo ? null : "/live-classes?when=upcoming");
  const courses = demo
    ? demoCourses
    : (assigned.data ?? []).map((course) => ({
        id: course.id,
        name: course.title,
        category: course.category?.name ?? "General",
        modules: course.modules.length,
        lessons: course.modules.reduce(
          (total, module) => total + module._count.lessons,
          0,
        ),
        status: course.status === "PUBLISHED" ? "Open" : "Closed",
        icon: Code,
        accent: "bg-blue-50 text-blue-600",
      }));
  const classDate = new Intl.DateTimeFormat("en-GB", {
    timeZone: liveClassTimeZone,
    day: "numeric",
    month: "short",
  });
  const upcomingClasses = demo
    ? demoClasses
    : (schedule.data ?? []).map((item) => {
        const [day, month] = classDate
          .format(new Date(item.startsAt))
          .split(" ");
        return {
          id: item.id,
          title: item.topic,
          course: item.courseTitle,
          day,
          month,
          time: formatLiveClassDate(item).time,
        };
      });
  const learnerCount = demo
    ? 4
    : (assigned.data ?? []).reduce(
        (total, course) => total + course._count.enrollments,
        0,
      );
  const stats = [
    {
      label: "Assigned Courses",
      value: courses.length,
      detail: "Courses you can update",
      icon: BookOpen,
      accent: "bg-blue-50 text-blue-600",
    },
    {
      label: "Active Learners",
      value: learnerCount,
      detail: "Active enrollments across your courses",
      icon: Users,
      accent: "bg-emerald-50 text-emerald-600",
    },
    {
      label: "Published Lessons",
      value: courses.reduce((total, course) => total + course.lessons, 0),
      detail: "Across your assigned courses",
      icon: Layers,
      accent: "bg-purple-50 text-purple-600",
    },
    {
      label: "Upcoming Classes",
      value: upcomingClasses.length,
      detail: upcomingClasses[0]
        ? `Next on ${upcomingClasses[0].day} ${upcomingClasses[0].month}`
        : "No upcoming classes",
      icon: CalendarDays,
      accent: "bg-amber-100 text-amber-700",
    },
  ];

  const firstName = user?.name?.trim().split(/\s+/)[0] || "Instructor";

  return (
    <div className="space-y-5 text-slate-900">
      <section className="relative isolate flex min-h-56 items-center overflow-hidden rounded-2xl bg-linear-to-r from-[#1647AD] via-[#155BE1] to-[#2874EC] px-6 py-8 text-white sm:px-8">
        <div>
          <h2 className="text-2xl font-bold tracking-tight sm:text-[28px]">
            Welcome back, {firstName}
          </h2>
          <p className="mt-2 max-w-md text-sm leading-5 text-blue-100">
            You have {upcomingClasses.length} upcoming classes. Prepare
            materials and check your teaching schedule.
          </p>
          <Link
            to={manageContentPath}
            className="mt-5 inline-flex min-h-10 items-center gap-2 rounded-xl bg-white px-4 text-sm font-medium text-blue-700 hover:bg-blue-50"
          >
            <Layers className="size-4" aria-hidden="true" />
            Manage course content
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

      <dl className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map(({ label, value, detail, icon: Icon, accent }) => (
          <div key={label} className={`${panelClass} p-5`}>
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

      <div className="grid gap-5 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <section
          className={`${panelClass} min-w-0 p-5`}
          aria-labelledby="course-activity-heading"
        >
          <div className="mb-5 flex flex-wrap justify-between gap-2">
            <div>
              <h2
                id="course-activity-heading"
                className="text-[15px] font-semibold"
              >
                Course Activity
              </h2>
              <p className="mt-0.5 text-xs text-slate-600">
                Weekly activity · sample data
              </p>
            </div>
            <div className="flex flex-wrap items-start gap-x-4 gap-y-1 text-xs text-slate-600">
              <span className="flex items-center gap-1.5">
                <span
                  className="size-2 rounded-full bg-blue-600"
                  aria-hidden="true"
                />
                Lesson views
              </span>
              <span className="flex items-center gap-1.5">
                <span
                  className="size-2 rounded-full bg-blue-200"
                  aria-hidden="true"
                />
                Resource opens
              </span>
            </div>
          </div>
          <div className="h-[205px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={weeklyActivity}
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
                  width={28}
                  domain={[0, 32]}
                  ticks={[0, 8, 16, 24, 32]}
                  tickLine={false}
                  axisLine={false}
                  tick={{ fill: "#475569", fontSize: 12 }}
                />
                <Tooltip cursor={{ fill: "#F1F5F9" }} />
                <Bar
                  dataKey="views"
                  name="Lesson views"
                  fill="#2563EB"
                  radius={[6, 6, 0, 0]}
                  maxBarSize={16}
                />
                <Bar
                  dataKey="opens"
                  name="Resource opens"
                  fill="#BFDBFE"
                  radius={[6, 6, 0, 0]}
                  maxBarSize={16}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section
          className={`${panelClass} p-5`}
          aria-labelledby="upcoming-classes-heading"
        >
          <div className="mb-4 flex flex-wrap items-start justify-between gap-2">
            <div>
              <h2
                id="upcoming-classes-heading"
                className="text-[15px] font-semibold"
              >
                Upcoming Classes
              </h2>
              <p className="mt-0.5 text-xs text-slate-600">
                Your course schedule
              </p>
            </div>
            <Link
              to="/instructor/live-classes"
              className={`${dashboardLinkClass} mt-0.5 text-xs`}
            >
              View schedule
            </Link>
          </div>
          <ul className="space-y-3">
            {upcomingClasses.map(({ id, title, course, day, month, time }) => (
              <li
                key={id ?? title}
                className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3"
              >
                <div className="flex size-10 shrink-0 flex-col items-center justify-center rounded-lg bg-blue-50 leading-tight font-semibold text-blue-700">
                  <span className="text-sm">{day}</span>
                  <span className="text-[10px] uppercase">{month}</span>
                </div>
                <div>
                  <p className="text-sm leading-5 font-semibold">{title}</p>
                  <p className="mt-0.5 text-xs leading-4 text-slate-600">
                    {course} · {time}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <section
        className={`${panelClass} overflow-hidden`}
        aria-labelledby="my-courses-heading"
      >
        <div className="px-5 py-4">
          <h2 id="my-courses-heading" className="text-[15px] font-semibold">
            My Courses
          </h2>
          <p className="mt-0.5 text-xs text-slate-600">
            Courses assigned to you
          </p>
        </div>
        <Table
          data={courses}
          columns={courseColumns}
          className="rounded-none border-x-0 border-b-0 [&_tbody_tr]:h-16"
          aria-labelledby="my-courses-heading"
        />
      </section>
    </div>
  );
}
