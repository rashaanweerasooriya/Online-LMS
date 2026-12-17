import { useEffect, useRef, useState } from "react";
import {
  matchPath,
  NavLink,
  Outlet,
  useLocation,
  useNavigate,
} from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  Building2,
  BookOpen,
  Tag,
  UserCheck,
  CreditCard,
  Bell,
  BarChart3,
  Settings,
  Layers,
  Upload,
  HelpCircle,
  FileText,
  Video,
  CheckSquare,
  MessageSquare,
  Search,
  Activity,
  Award,
  LogOut,
  ChevronDown,
  Play,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import NotificationDropdown from "../components/project-specific/NotificationDropdown";

const ROLE_CONFIG = {
  ADMIN: {
    portalLabel: "Administrator Portal",
    breadcrumbRoot: "Administrator",
    searchPlaceholder: "Search users, organizations, courses...",
    roleTitle: "Administrator",
    menu: [
      {
        label: "Dashboard",
        pageTitle: "Admin Dashboard",
        to: "/admin/dashboard",
        icon: LayoutDashboard,
      },
      {
        label: "User Management",
        pageTitle: "User Management",
        to: "/admin/users",
        icon: Users,
      },
      {
        label: "Organizations",
        pageTitle: "Organization Management",
        to: "/admin/organizations",
        icon: Building2,
      },
      {
        label: "Course Management",
        pageTitle: "Course Management",
        to: "/admin/courses",
        icon: BookOpen,
      },
      {
        label: "Categories",
        pageTitle: "Category Management",
        to: "/admin/categories",
        icon: Tag,
      },
      {
        label: "Enrollments",
        pageTitle: "Enrollment Management",
        to: "/admin/enrollments",
        icon: UserCheck,
      },
      {
        label: "Payments",
        pageTitle: "Payment Management",
        to: "/admin/payments",
        icon: CreditCard,
      },
      {
        label: "Announcements",
        pageTitle: "Announcements",
        to: "/admin/announcements",
        icon: Bell,
      },
      {
        label: "Reports & Analytics",
        pageTitle: "Reports & Analytics",
        to: "/admin/reports",
        icon: BarChart3,
      },
      {
        label: "System Settings",
        pageTitle: "System Settings",
        to: "/admin/settings",
        icon: Settings,
      },
    ],
  },
  INSTRUCTOR: {
    portalLabel: "Instructor Portal",
    breadcrumbRoot: "Instructor",
    searchPlaceholder: "Search courses, students, assignments...",
    roleTitle: "Instructor",
    menu: [
      {
        label: "Dashboard",
        pageTitle: "Instructor Dashboard",
        to: "/instructor/dashboard",
        icon: LayoutDashboard,
      },
      {
        label: "My Courses",
        pageTitle: "My Courses",
        to: "/instructor/my-courses",
        icon: BookOpen,
      },
      {
        label: "Modules & Lessons",
        pageTitle: "Modules & Lessons",
        to: "/instructor/modules-lessons",
        icon: Layers,
      },
      {
        label: "Learning Materials",
        pageTitle: "Learning Materials",
        to: "/instructor/materials",
        icon: Upload,
        subPages: [
          { path: "/instructor/materials/upload", title: "Upload Materials" },
          {
            path: "/instructor/materials/:materialId/edit",
            title: "Edit Materials",
          },
        ],
      },
      {
        label: "Quizzes & Exams",
        pageTitle: "Quizzes & Exams",
        to: "/instructor/quizzes",
        icon: HelpCircle,
      },
      {
        label: "Assignments",
        pageTitle: "Assignments",
        to: "/instructor/assignments",
        icon: FileText,
      },
      {
        label: "Live Classes",
        pageTitle: "Live Classes",
        to: "/instructor/live-classes",
        icon: Video,
        subPages: [
          {
            path: "/instructor/live-classes/schedule",
            title: "Schedule Class",
          },
          {
            path: "/instructor/live-classes/:classId/edit",
            title: "Edit Schedule Class",
          },
        ],
      },
      {
        label: "Attendance",
        pageTitle: "Attendance",
        to: "/instructor/attendance",
        icon: CheckSquare,
      },
      {
        label: "Student Performance",
        pageTitle: "Student Performance",
        to: "/instructor/performance",
        icon: BarChart3,
      },
      {
        label: "Discussion Forum",
        pageTitle: "Discussion Forum",
        to: "/instructor/discussions",
        icon: MessageSquare,
      },
      {
        label: "Announcements",
        pageTitle: "Announcements",
        to: "/instructor/announcements",
        icon: Bell,
      },
    ],
  },
  STUDENT: {
    portalLabel: "Student Portal",
    breadcrumbRoot: "Student",
    searchPlaceholder: "Search courses, lessons, learning materials...",
    roleTitle: "Student",
    menu: [
      {
        label: "Dashboard",
        pageTitle: "Student Dashboard",
        to: "/student/dashboard",
        icon: LayoutDashboard,
      },
      {
        label: "Course Catalogue",
        pageTitle: "Course Catalogue",
        to: "/student/catalogue",
        icon: Search,
        subPages: [
          { path: "/student/catalogue/:courseId", title: "Course Details" },
        ],
      },
      {
        label: "My Courses",
        pageTitle: "My Courses",
        to: "/student/my-courses",
        icon: BookOpen,
      },
      {
        label: "Quizzes & Exams",
        pageTitle: "Quizzes & Exams",
        to: "/student/quizzes",
        icon: HelpCircle,
      },
      {
        label: "Assignments",
        pageTitle: "Assignments",
        to: "/student/assignments",
        icon: FileText,
      },
      {
        label: "Enrollments",
        pageTitle: "Enrollments",
        to: "/student/enrollments",
        icon: CheckSquare,
      },
      {
        label: "Live Classes",
        pageTitle: "Live Classes",
        to: "/student/live-classes",
        icon: Video,
      },
      {
        label: "Lesson Viewer",
        pageTitle: "Lesson Viewer",
        to: "/student/lesson-viewer",
        icon: Play,
      },
      {
        label: "Discussion Forum",
        pageTitle: "Discussion Forum",
        to: "/student/discussions",
        icon: MessageSquare,
      },
      {
        label: "Learning Progress",
        pageTitle: "Learning Progress",
        to: "/student/progress",
        icon: Activity,
      },
      {
        label: "Certificates",
        pageTitle: "Certificates",
        to: "/student/certificates",
        icon: Award,
      },
      {
        label: "Payment History",
        pageTitle: "Payment History",
        to: "/student/payments",
        icon: CreditCard,
      },
    ],
  },
};

const getInitials = (name = "User") =>
  name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");

export default function DashboardLayout({ role = "ADMIN" }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout, demoLogin, getDashboardPath } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const profileRef = useRef(null);

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  const config = ROLE_CONFIG[role] || ROLE_CONFIG.ADMIN;
  const activeItem =
    config.menu.find((item) => location.pathname.startsWith(item.to)) ||
    config.menu[0];
  const subPage = activeItem.subPages?.find(({ path }) =>
    matchPath(path, location.pathname),
  );

  const displayName = user?.name || config.roleTitle;
  const shortName = displayName.split(" ")[0];
  const initials = getInitials(displayName);

  const handlePortalSwitch = (targetRole) => {
    setMenuOpen(false);
    demoLogin(targetRole);
    navigate(getDashboardPath(targetRole));
  };

  const handleLogout = () => {
    setMenuOpen(false);
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <div className="min-h-screen flex bg-[#F8FAFC] text-[#334155]">
      {/* Standard 250px Sidebar */}
      <aside className="w-[250px] shrink-0 bg-white border-r border-[#E2E8F0] flex flex-col justify-between">
        <div>
          <div className="h-[70px] px-5 flex items-center gap-2.5 border-b border-[#E2E8F0]">
            <div className="w-9 h-9 rounded-[8px] bg-[#2563EB] text-white font-bold text-[16px] flex items-center justify-center">
              L
            </div>
            <div>
              <strong className="block text-[15px] font-semibold text-[#0F172A] leading-tight">
                Online LMS
              </strong>
              <span className="block text-[11px] font-medium text-[#2563EB]">
                {config.portalLabel}
              </span>
            </div>
          </div>

          <nav className="p-3 space-y-1">
            {config.menu.map(({ label, to, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  `h-[40px] px-3 rounded-[6px] flex items-center gap-2.5 text-[14px] font-medium transition ${
                    isActive
                      ? "bg-[#2563EB] text-white"
                      : "text-[#334155] hover:bg-[#F8FAFC]"
                  }`
                }
              >
                <Icon className="w-[18px] h-[18px] shrink-0" />
                <span className="truncate">{label}</span>
              </NavLink>
            ))}
          </nav>
        </div>

        {/* Bottom Profile & Logout */}
        <div className="px-4 py-3.5 border-t border-[#E2E8F0] flex items-center justify-between">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-[34px] h-[34px] rounded-full bg-[#DBEAFE] text-[#1D4ED8] text-[12px] font-semibold flex items-center justify-center shrink-0">
              {initials}
            </div>
            <div className="min-w-0">
              <strong className="block text-[13px] font-semibold text-[#0F172A] truncate leading-tight">
                {displayName}
              </strong>
              <span className="block text-[11px] text-[#64748B] truncate">
                {config.roleTitle}
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            title="Logout"
            className="text-[#DC2626] hover:opacity-80 cursor-pointer shrink-0"
          >
            <LogOut className="w-[18px] h-[18px]" />
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Standard 70px Top Navbar */}
        <header className="h-[70px] bg-white border-b border-[#E2E8F0] px-6 flex items-center justify-between gap-4">
          <div className="min-w-0">
            <div className="text-[12px] text-[#64748B] leading-tight">
              {config.breadcrumbRoot} / {activeItem.label}
              {subPage && ` / ${subPage.title}`}
            </div>
            <h1 className="text-[20px] font-semibold text-[#0F172A] leading-tight truncate">
              {subPage?.title ?? activeItem.pageTitle}
            </h1>
          </div>

          {/* Centered Search Bar */}
          <div className="relative w-full max-w-[360px]">
            <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder={config.searchPlaceholder}
              className="w-full h-[40px] pl-9 pr-3 border border-[#CBD5E1] rounded-[6px] text-[13px] text-[#0F172A] placeholder:text-[#64748B] focus:outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-[#DBEAFE]"
            />
          </div>

          {/* Right Notifications Dropdown & Profile Menu */}
          <div className="flex items-center gap-3.5">
            <NotificationDropdown role={role} />

            <div ref={profileRef} className="relative">
              <button
                type="button"
                onClick={() => setMenuOpen((prev) => !prev)}
                className="h-[38px] px-2.5 rounded-[8px] border border-[#E2E8F0] bg-white hover:bg-[#F8FAFC] flex items-center gap-2 cursor-pointer"
              >
                <div className="w-7 h-7 rounded-full bg-[#DBEAFE] text-[#1D4ED8] text-[11px] font-semibold flex items-center justify-center">
                  {initials}
                </div>
                <span className="text-[13px] font-medium text-[#0F172A]">
                  {shortName}
                </span>
                <ChevronDown className="w-3.5 h-3.5 text-[#64748B]" />
              </button>

              {menuOpen && (
                <div className="absolute right-0 top-[46px] w-52 bg-white border border-[#E2E8F0] rounded-[10px] shadow-lg py-1.5 z-40">
                  <div className="px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wide text-[#64748B]">
                    Switch Portal (Dev)
                  </div>
                  <button
                    type="button"
                    onClick={() => handlePortalSwitch("ADMIN")}
                    className="w-full text-left px-3 py-2 text-[13px] text-[#334155] hover:bg-[#F8FAFC] cursor-pointer"
                  >
                    Admin Portal
                  </button>
                  <button
                    type="button"
                    onClick={() => handlePortalSwitch("INSTRUCTOR")}
                    className="w-full text-left px-3 py-2 text-[13px] text-[#334155] hover:bg-[#F8FAFC] cursor-pointer"
                  >
                    Instructor Portal
                  </button>
                  <button
                    type="button"
                    onClick={() => handlePortalSwitch("STUDENT")}
                    className="w-full text-left px-3 py-2 text-[13px] text-[#334155] hover:bg-[#F8FAFC] cursor-pointer"
                  >
                    Student Portal
                  </button>
                  <div className="my-1 border-t border-[#E2E8F0]" />
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="w-full text-left px-3 py-2 text-[13px] font-medium text-[#DC2626] hover:bg-[#FEE2E2]/40 cursor-pointer"
                  >
                    Sign Out
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="p-6 flex-1">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
