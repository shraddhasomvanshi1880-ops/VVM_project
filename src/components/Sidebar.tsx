import { useStudentT } from "../lib/useStudentT";
import {
  BadgeCheck,
  Bell,
  ClipboardCheck,
  FileText,
  ClipboardList,
  GraduationCap,
  HelpCircle,
  LayoutDashboard,
  LogOut,
  BookOpen,
  Settings,
  Trophy,
  UserCircle,
} from "lucide-react";
import { NavLink, useNavigate } from "react-router-dom";
import Avatar from "./Avatar";
import SearchBox from "./SearchBox";
import { fullName, getCurrentUser, logout, useStore } from "../lib/store";

const menuItems = [
  { name: "Dashboard", path: "/student", icon: LayoutDashboard },
  { name: "Assignments", path: "/student/assignments", icon: FileText },
  { name: "Quizzes", path: "/student/quizzes", icon: ClipboardList },
  { name: "Lectures", path: "/student/lectures", icon: BookOpen },
  { name: "My Doubts", path: "/student/doubts", icon: HelpCircle },
  { name: "My Submissions", path: "/student/submissions", icon: FileText },
  { name: "Results", path: "/student/results", icon: ClipboardCheck },
  { name: "Leaderboard", path: "/student/leaderboard", icon: Trophy },
  { name: "Notifications", path: "/student/notifications", icon: Bell },
];

function Sidebar({ open = false, onClose = () => {} }: { open?: boolean; onClose?: () => void }) {
  const { t } = useStudentT();
  useStore();
  const user = getCurrentUser();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <aside className={`fixed left-0 top-0 z-40 flex h-dvh w-64 max-w-[85vw] flex-col border-r border-[#D8E8F7] bg-[#EAF4FF] transition-transform duration-200 lg:max-w-none lg:translate-x-0 ${open ? "translate-x-0" : "-translate-x-full"}`}>
      
      {/* Logo */}
      <div className="border-b border-[#D8E8F7] px-6 py-6">
        <div className="flex items-center gap-3">
          <img src="/logo.jpg" alt={t("Vidyarthi Vigyan Manthan logo")} className="h-11 w-11 shrink-0 rounded-full object-cover shadow-sm" />

          <div>
            <h1 className="text-lg font-bold text-[#23405F]">
              {t("Vidyarthi Vigyan Manthan")}
            </h1>

            <p className="text-xs font-medium text-[#4A90E2]">
             {t("Student Portal")}
            </p>
          </div>
        </div>
      </div>

      {/* Search */}
      <div className="px-4 pt-5">
        <SearchBox
          onDone={onClose}
          className="flex items-center gap-2 rounded-xl border border-[#D8E8F7] bg-white px-3 py-2.5"
          inputClassName="w-full bg-transparent text-sm text-[#23405F] outline-none placeholder:text-[#8CA0B5]"
        />
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-1 overflow-y-auto px-4 py-5">
        <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-[#8CA0B5]">
          {t("Main Menu")}
        </p>

        {menuItems.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink
              key={item.name}
              to={item.path}
              end={item.path === "/student"}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-all duration-200 ${
                  isActive
                    ? "bg-[#4A90E2] text-white shadow-sm"
                    : "text-[#46627F] hover:bg-[#DCEEFF] hover:text-[#4A90E2]"
                }`
              }
            >
              <Icon size={19} />
              <span>{t(item.name)}</span>
            </NavLink>
          );
        })}

        <div className="my-5 border-t border-[#D8E8F7]" />

        <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-[#8CA0B5]">
          {t("More")}
        </p>

        {/* My Profile */}
        <NavLink
          to="/student/profile"
          onClick={onClose}
          className={({ isActive }) =>
            `flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-all duration-200 ${
              isActive
                ? "bg-[#4A90E2] text-white shadow-sm"
                : "text-[#46627F] hover:bg-[#DCEEFF] hover:text-[#4A90E2]"
            }`
          }
        >
          <UserCircle size={19} />
          <span>{t("My Profile")}</span>
        </NavLink>

        {/* Scholarship */}
        <NavLink
          to="/student/scholarship"
          onClick={onClose}
          className={({ isActive }) =>
            `flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-all duration-200 ${
              isActive
                ? "bg-[#4A90E2] text-white shadow-sm"
                : "text-[#46627F] hover:bg-[#DCEEFF] hover:text-[#4A90E2]"
            }`
          }
        >
          <GraduationCap size={19} />
          <span>{t("Scholarship")}</span>
        </NavLink>
        <NavLink
  to="/student/acknowledgements"
  onClick={onClose}
  className={({ isActive }) =>
    `flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-all duration-200 ${
      isActive
        ? "bg-[#4A90E2] text-white shadow-sm"
        : "text-[#46627F] hover:bg-[#DCEEFF] hover:text-[#4A90E2]"
    }`
  }
>
  <BadgeCheck size={19} />
  <span>{t("Acknowledgements")}</span>
</NavLink>

        {/* Settings */}
        <NavLink
          to="/student/settings"
          onClick={onClose}
          className={({ isActive }) =>
            `flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-all duration-200 ${
              isActive
                ? "bg-[#4A90E2] text-white shadow-sm"
                : "text-[#46627F] hover:bg-[#DCEEFF] hover:text-[#4A90E2]"
            }`
          }
        >
          <Settings size={19} />
          <span>{t("Settings")}</span>
        </NavLink>
      </nav>

      {/* Student Profile */}
      <div className="border-t border-[#D8E8F7] p-4">
        <div className="flex items-center gap-3 rounded-xl bg-white p-3 shadow-sm">
          
          {/* Avatar */}
          {user && <Avatar user={user} size={40} />}

          {/* Student Info */}
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-[#23405F]">
              {user ? fullName(user) : ""}
            </p>

            <p className="text-xs text-[#6B7F95]">
              {t("Student")}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-[#D8E8F7] bg-white px-4 py-2.5 text-sm font-semibold text-[#46627F] transition hover:border-red-300 hover:text-red-600"
        >
          <LogOut size={17} />
          {t("Logout")}
        </button>
      </div>
    </aside>
  );
}

export default Sidebar;