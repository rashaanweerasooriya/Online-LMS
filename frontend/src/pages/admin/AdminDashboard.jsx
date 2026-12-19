import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Users,
  UserCheck,
  BookOpen,
  UserPlus,
  CheckCircle2,
  CreditCard,
  Plus,
  Download,
  ArrowRight,
  ChevronDown,
} from 'lucide-react';
import {
  ResponsiveContainer,
  ComposedChart,
  Bar,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Cell,
} from 'recharts';
import { useAuth } from '../../context/AuthContext';
import adminService from '../../services/adminService';
import StatusBadge from '../../components/project-specific/StatusBadge';
import LoadingSpinner from '../../components/project-specific/LoadingSpinner';
import ErrorAlert from '../../components/project-specific/ErrorAlert';

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  const point = payload[0]?.payload;

  return (
    <div className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs shadow-md">
      <p className="mb-1 font-semibold text-slate-800">{label} 2026</p>
      <p className="text-slate-600">
        Enrollments:{' '}
        <span className="font-semibold text-blue-600">{point?.enrollments}</span>
      </p>
      <p className="text-slate-600">
        Revenue:{' '}
        <span className="font-semibold text-slate-900">
          LKR {Number(point?.revenue || 0).toLocaleString()}
        </span>
      </p>
    </div>
  );
};

export default function AdminDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [range, setRange] = useState('6m');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const firstName = user?.name?.split(' ')[0] || 'Rashaan';

  const loadDashboard = async (selectedRange) => {
    try {
      setLoading(true);
      setError('');
      const result = await adminService.getDashboardOverview(selectedRange);
      setData(result);
    } catch (err) {
      setError(err?.message || 'Failed to load dashboard overview.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard(range);
  }, [range]);

  const handleExportReport = () => {
    if (!data) return;

    const rows = [
      ['Metric', 'Value'],
      ['Total Students', data.stats.totalStudents],
      ['Total Instructors', data.stats.totalInstructors],
      ['Total Courses', data.stats.totalCourses],
      ['Active Enrollments', data.stats.activeEnrollments],
      ['Course Completion Rate', `${data.stats.completionRate}%`],
      ['Total Revenue (LKR)', data.stats.totalRevenue],
      [],
      ['Month', 'Enrollments', 'Revenue (LKR)'],
      ...(data.chartData || []).map((m) => [m.month, m.enrollments, m.revenue]),
    ];

    const csvContent = rows.map((r) => r.join(',')).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);

    const link = document.createElement('a');
    link.href = url;
    link.download = `online-lms-admin-report-${range}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  if (loading && !data) {
    return <LoadingSpinner message="Loading admin dashboard..." />;
  }

  if (error && !data) {
    return (
      <ErrorAlert
        message={error}
        onRetry={() => loadDashboard(range)}
      />
    );
  }

  const { stats, chartData, completionStats, recentEnrollments, recentActivities } = data;

  const kpiCards = [
    {
      label: 'Total Students',
      value: stats.totalStudents.toLocaleString(),
      highlight: stats.studentsTrend,
      highlightClass: 'text-emerald-600',
      subtext: stats.studentsSubtext,
      icon: Users,
      iconBg: 'bg-blue-50',
      iconColor: 'text-blue-600',
    },
    {
      label: 'Total Instructors',
      value: stats.totalInstructors.toLocaleString(),
      highlight: stats.instructorsTrend,
      highlightClass: 'text-emerald-600',
      subtext: stats.instructorsSubtext,
      icon: UserCheck,
      iconBg: 'bg-emerald-50',
      iconColor: 'text-emerald-600',
    },
    {
      label: 'Total Courses',
      value: stats.totalCourses.toLocaleString(),
      highlight: '',
      highlightClass: '',
      subtext: stats.coursesSubtext,
      icon: BookOpen,
      iconBg: 'bg-blue-50',
      iconColor: 'text-blue-600',
    },
    {
      label: 'Active Enrollments',
      value: stats.activeEnrollments.toLocaleString(),
      highlight: '',
      highlightClass: '',
      subtext: `${stats.pendingApprovals} pending admin approval`,
      icon: UserPlus,
      iconBg: 'bg-amber-50',
      iconColor: 'text-amber-600',
    },
    {
      label: 'Course Completion Rate',
      value: `${stats.completionRate}%`,
      highlight: stats.completionTrend,
      highlightClass: 'text-emerald-600',
      subtext: stats.completionSubtext,
      icon: CheckCircle2,
      iconBg: 'bg-emerald-50',
      iconColor: 'text-emerald-600',
    },
    {
      label: 'Total Revenue',
      value: `LKR ${stats.totalRevenue.toLocaleString()}`,
      highlight: stats.revenueTrend,
      highlightClass: 'text-emerald-600',
      subtext: stats.revenueSubtext,
      icon: CreditCard,
      iconBg: 'bg-blue-50',
      iconColor: 'text-blue-600',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Page Welcome Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            Welcome back, {firstName}
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Real-time overview of students, instructors, courses, enrollments, completions, and revenue.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleExportReport}
            className="inline-flex h-10 items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
          >
            <Download className="h-4 w-4 text-slate-500" />
            Export Report
          </button>

          <button
            type="button"
            onClick={() => navigate('/admin/courses')}
            className="inline-flex h-10 items-center gap-2 rounded-lg bg-blue-600 px-4 text-sm font-medium text-white shadow-xs transition hover:bg-blue-700"
          >
            <Plus className="h-4 w-4" />
            Create Course
          </button>
        </div>
      </div>

      {/* 6 KPI Summary Cards (3 columns x 2 rows) */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {kpiCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="rounded-xl border border-slate-200 bg-white p-5 transition hover:border-slate-300"
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs font-medium text-slate-500">{card.label}</p>
                  <p className="mt-2.5 text-2xl font-bold tracking-tight text-slate-900">
                    {card.value}
                  </p>
                </div>
                <div
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${card.iconBg}`}
                >
                  <Icon className={`h-4 w-4 ${card.iconColor}`} />
                </div>
              </div>

              <p className="mt-2.5 text-xs text-slate-500">
                {card.highlight && (
                  <span className={`mr-1 font-medium ${card.highlightClass}`}>
                    {card.highlight}
                  </span>
                )}
                {card.subtext}
              </p>
            </div>
          );
        })}
      </div>

      {/* Analytics Row: Monthly Enrollments & Course Completion Statistics */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {/* Left: Monthly Enrollments & Revenue Chart (2 cols) */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 lg:col-span-2">
          <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Monthly Enrollments &amp; Revenue
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Verified course enrollments across the{' '}
                {range === '6m' ? 'last 6 months' : 'last 12 months'}
              </p>
            </div>

            <div className="relative">
              <select
                value={range}
                onChange={(e) => setRange(e.target.value)}
                aria-label="Select chart timeframe"
                className="h-8 appearance-none rounded-lg border border-slate-200 bg-white py-1 pl-3 pr-8 text-xs font-medium text-slate-600 outline-none focus:border-blue-500"
              >
                <option value="6m">Last 6 Months</option>
                <option value="12m">Last 12 Months</option>
              </select>
              <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            </div>
          </div>

          <div className="h-[250px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart
                data={chartData}
                margin={{ top: 10, right: 12, left: -16, bottom: 0 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#F1F5F9"
                />
                <XAxis
                  dataKey="month"
                  axisLine={false}
                  tickLine={false}
                  tick={({ x, y, payload }) => {
                    const isLast =
                      payload.value === chartData[chartData.length - 1]?.month;
                    return (
                      <text
                        x={x}
                        y={y + 14}
                        textAnchor="middle"
                        fill={isLast ? '#0F172A' : '#64748B'}
                        fontSize={12}
                        fontWeight={isLast ? 600 : 400}
                      >
                        {payload.value}
                      </text>
                    );
                  }}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  domain={[0, 600]}
                  ticks={[0, 200, 400, 600]}
                  tick={{ fill: '#94A3B8', fontSize: 11 }}
                />
                <Tooltip content={<CustomTooltip />} cursor={{ fill: '#F8FAFC' }} />
                <Bar dataKey="enrollments" barSize={32} radius={[6, 6, 0, 0]}>
                  {chartData.map((entry, idx) => (
                    <Cell
                      key={entry.month}
                      fill={
                        entry.highlight || idx === chartData.length - 1
                          ? '#2563EB'
                          : '#DBEAFE'
                      }
                    />
                  ))}
                </Bar>
                <Line
                  type="monotone"
                  dataKey="enrollments"
                  stroke="#1D4ED8"
                  strokeWidth={2}
                  dot={{ r: 3.5, fill: '#1D4ED8', stroke: '#FFFFFF', strokeWidth: 1.5 }}
                  activeDot={{ r: 5, fill: '#2563EB' }}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Right: Course Completion Statistics (1 col) */}
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="mb-5">
            <h2 className="text-base font-semibold text-slate-900">
              Course Completion Statistics
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Average completion rate by academic category
            </p>
          </div>

          <div className="space-y-4">
            {completionStats.map((item) => (
              <div key={item.category}>
                <div className="mb-1.5 flex items-center justify-between text-xs">
                  <span className="font-medium text-slate-700">{item.category}</span>
                  <span className="font-semibold text-slate-900">{item.rate}%</span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{
                      width: `${item.rate}%`,
                      backgroundColor: item.color,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Row: Recent Enrollment Requests & Recent Activities */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {/* Left: Recent Enrollment Requests Table (2 cols) */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 lg:col-span-2">
          <div className="mb-4 flex items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Recent Enrollment Requests
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Latest student course enrollments awaiting review
              </p>
            </div>

            <Link
              to="/admin/enrollments"
              className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:text-blue-700"
            >
              View All
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[520px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-y border-slate-100 bg-slate-50/80 text-xs font-medium text-slate-500">
                  <th className="py-2.5 pl-3 pr-4">Student</th>
                  <th className="px-4 py-2.5">Course</th>
                  <th className="px-4 py-2.5">Date</th>
                  <th className="py-2.5 pl-4 pr-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {recentEnrollments.map((row) => (
                  <tr
                    key={row.id}
                    className="transition hover:bg-slate-50/60"
                  >
                    <td className="py-3.5 pl-3 pr-4 font-medium text-slate-800">
                      {row.student}
                    </td>
                    <td className="px-4 py-3.5 text-slate-600">{row.course}</td>
                    <td className="px-4 py-3.5 text-slate-500">{row.date}</td>
                    <td className="py-3.5 pl-4 pr-3">
                      <StatusBadge status={row.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right: Recent Activities Feed (1 col) */}
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="mb-4">
            <h2 className="text-base font-semibold text-slate-900">
              Recent Activities
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Latest system events across organizations
            </p>
          </div>

          <ul className="space-y-4">
            {recentActivities.map((activity) => (
              <li key={activity.id} className="flex items-start gap-2.5">
                <span
                  className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${activity.dotColor}`}
                />
                <div className="min-w-0">
                  <p className="text-xs leading-relaxed text-slate-600">
                    <span className="font-semibold text-slate-800">
                      {activity.title}
                    </span>{' '}
                    {activity.description}
                  </p>
                  <p className="mt-0.5 text-[11px] text-slate-400">
                    {activity.time}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}