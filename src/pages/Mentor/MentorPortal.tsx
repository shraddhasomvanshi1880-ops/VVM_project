// Mentor layout – same full-screen sidebar + top bar as the student and admin portals. Tabs switch the page.
import { useSearchParams } from "react-router-dom";
import { Bell, BookOpen, CalendarDays, ClipboardCheck, ClipboardList, FileText, LayoutDashboard, MessageSquareText, TrendingUp, Trophy, UserCircle, Users } from "lucide-react";
import { getCurrentUser, useStore } from "../../lib/store";
import ProfileDropdown from "../../components/ProfileDropdown";
import { MentorBell } from "../../components/NotificationBell";
import { MentorNotificationsTab } from "./MentorNotifications";
import { MentorHome, StudentsTab, ProgressTab, MentorLeaderboardTab } from "./MentorPages";
import { ActivitiesTab } from "./MentorAssignments";
import { ReviewTab } from "./MentorReview";
import { QuizzesTab } from "./MentorQuizzes";
import { MentorProfileTab } from "./MentorProfile";
import { ResourcesTab } from "./MentorResources";
import { SessionsTab } from "./MentorSessions";
import { MentorQueriesTab } from "./MentorQueries";

const TABS = [
  { id: "home", icon: LayoutDashboard, label: "Dashboard" },
  { id: "students", icon: Users, label: "Students" },
  { id: "activities", icon: FileText, label: "Assignments" },
  { id: "quizzes", icon: ClipboardList, label: "Quizzes" },
  { id: "resources", icon: BookOpen, label: "Resources" },
  { id: "review", icon: ClipboardCheck, label: "Review work" },
  { id: "queries", icon: MessageSquareText, label: "Student Queries" },
  { id: "sessions", icon: CalendarDays, label: "Sessions" },
  { id: "progress", icon: TrendingUp, label: "Progress" },
  { id: "leaderboard", icon: Trophy, label: "Leaderboard" },
  { id: "notifications", icon: Bell, label: "Notifications" },
  { id: "profile", icon: UserCircle, label: "Profile" },
];

export default function MentorPortal() {
  const [params, setParams] = useSearchParams();
  const tab = TABS.some((t) => t.id === params.get("tab")) ? params.get("tab")! : "home";
  const setTab = (id: string) => setParams(id === "home" ? {} : { tab: id });
  const submission = params.get("submission") ?? undefined;
  const query = params.get("query") ?? undefined;
  useStore();
  const u = getCurrentUser();
  if (!u) return null;
  const current = TABS.find((t) => t.id === tab);

  return (
    <div className="min-h-screen bg-[#F8FBFF]">
      <aside className="fixed left-0 top-0 z-40 hidden h-dvh w-64 flex-col border-r border-[#D8E8F7] bg-[#EAF4FF] lg:flex">
        <div className="flex items-center gap-3 border-b border-[#D8E8F7] px-6 py-6">
          <img src="/logo.jpg" alt="Vidyarthi Vigyan Manthan logo" className="h-11 w-11 shrink-0 rounded-full object-cover shadow-sm" />
          <div><h1 className="text-lg font-bold text-[#23405F]">Vidyarthi Vigyan Manthan</h1><p className="text-xs font-medium text-[#4A90E2]">Mentor Portal</p></div>
        </div>
        <nav className="flex-1 space-y-1 overflow-y-auto px-4 py-5">
          <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-[#8CA0B5]">Main Menu</p>
          {TABS.map((t) => (
            <button key={t.id} onClick={() => setTab(t.id)}
              className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-medium transition ${tab === t.id ? "bg-[#4A90E2] text-white shadow-sm" : "text-[#46627F] hover:bg-[#DCEEFF] hover:text-[#4A90E2]"}`}>
              <t.icon size={19} />{t.label}
            </button>
          ))}
        </nav>
        <div className="border-t border-[#D8E8F7] p-4">
          <div className="px-2 py-2"><ProfileDropdown user={u} roleLabel="Mentor" compact profileTo="/mentor" onProfile={() => setTab("profile")} /></div>
        </div>
      </aside>

      <div className="min-h-screen min-w-0 lg:ml-64">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-[#D8E8F7] bg-white px-4 md:h-20 md:px-8">
          <div className="min-w-0">
            <h2 className="truncate text-lg font-bold text-[#23405F] md:text-xl">{current?.label ?? "Mentor"}</h2>
            <p className="hidden truncate text-sm text-[#6B7F95] sm:block">Hello, {u.first} 👋 Welcome to your mentor portal.</p>
          </div>
          <div className="flex shrink-0 items-center gap-2 sm:gap-4">
            <MentorBell />
            <ProfileDropdown user={u} roleLabel={`${u.sid} · Mentor`} onProfile={() => setTab("profile")} />
          </div>
        </header>

        {/* phone / small screens: horizontal menu instead of the sidebar */}
        <nav className="flex gap-1 overflow-x-auto border-b border-[#D8E8F7] bg-white px-3 py-2 lg:hidden">
          {TABS.map((t) => (
            <button key={t.id} onClick={() => setTab(t.id)} className={`flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium ${tab === t.id ? "bg-[#4A90E2] text-white" : "text-[#46627F]"}`}><t.icon size={16} />{t.label}</button>
          ))}
          <ProfileDropdown user={u} roleLabel="Mentor" compact onProfile={() => setTab("profile")} />
        </nav>

        <main className="min-w-0 p-4 sm:p-6 lg:p-8">
          {tab === "home" ? <MentorHome go={setTab} /> : tab === "students" ? <StudentsTab /> : tab === "activities" ? <ActivitiesTab />
            : tab === "quizzes" ? <QuizzesTab /> : tab === "resources" ? <ResourcesTab /> : tab === "review" ? <ReviewTab key={submission ?? "all"} focusId={submission} onClearFocus={() => setTab("review")} /> : tab === "queries" ? <MentorQueriesTab key={query ?? "all"} focusId={query} /> : tab === "sessions" ? <SessionsTab /> : tab === "progress" ? <ProgressTab />
            : tab === "leaderboard" ? <MentorLeaderboardTab /> : tab === "notifications" ? <MentorNotificationsTab noteId={params.get("note") ?? undefined} /> : <MentorProfileTab key={u.email + u.first + u.last} user={u} />}
        </main>
      </div>
    </div>
  );
}
