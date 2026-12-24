import { useStudentT } from "../../lib/useStudentT";
import {
  ArrowRight,
  Award,
  Bell,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  Clock3,
  FileText,
  GraduationCap,
  HelpCircle,
  Mail,
  MessageCircleQuestion,
  MessageSquare,
  Trophy,
  UserCircle,
} from "lucide-react";
import { Link } from "react-router-dom";
import Avatar from "../../components/Avatar";
import { findBySid, fullName, getCurrentUser, mentorsOf, useStore, type User } from "../../lib/store";
import { classLabel } from "../../lib/student";
import { myQueries } from "../../lib/studentData";
import { CATEGORIES, NO_POINTS, ranked, totalOf } from "../../lib/leaderboard";
import { subjectResults, useStudentWork } from "../../lib/studentWork";
import { useNotesFor, progressOf } from "../../lib/classroom";

type SavedNotification = { id: number; title: string; message: string; time: string; read: boolean; link: string };

const card = "rounded-2xl border border-[#D8E8F7] bg-white p-6 shadow-sm";
const DAY = 86_400_000;

function daysLeft(due: string) {
  const d = new Date(due);
  if (!due || Number.isNaN(d.getTime())) return 9999; // no deadline set
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return Math.round((d.getTime() - today.getTime()) / DAY);
}

function dueText(n: number) {
  if (n < 0) return `${-n} day${n === -1 ? "" : "s"} overdue`;
  if (n >= 9999) return "No deadline";
  if (n === 0) return "Due today";
  return `${n} day${n === 1 ? "" : "s"} left`;
}

function Dashboard() {
  const { t } = useStudentT();
  useStore();
  const user = getCurrentUser();
  const mentors = mentorsOf(user).map((sid) => findBySid(sid)).filter((m): m is User => !!m);
  const work = useStudentWork();
  const { assignments, sessions, lectures } = work;

  // tasks
  const pending = assignments.filter((a) => a.status === "Pending" || a.status === "Overdue");
  const completed = assignments.filter((a) => a.status === "Submitted" || a.status === "Marked");
  const deadlines = [...pending]
    .map((a) => ({ ...a, left: daysLeft(a.dueISO) }))
    .sort((a, b) => a.left - b.left);

  // notifications and queries (same saved data as their own pages)
  const notifications: SavedNotification[] = useNotesFor(user?.sid);
  const queries = myQueries(user); // this student's own doubts only
  const unread = notifications.filter((n) => !n.read).length;
  const openQueries = queries.filter((q) => q.status === "Pending").length;

  // points and rank
  const pts = user?.pts ?? NO_POINTS;
  const total = totalOf(pts);
  const mine = ranked().find((r) => r.sid === user?.sid);
  const prog = user ? progressOf(user) : null;
  const progress = prog?.overall ?? 0;

  // marks, grades and feedback – only what the mentor has really marked
  const subjects = subjectResults(work);
  const marked = assignments.filter((a) => a.earned !== undefined);

  // subject-wise assignments and lectures
  const bySubject = new Map<string, { assignments: number; pending: number; lectures: number }>();
  const slot = (name: string) => bySubject.get(name) ?? { assignments: 0, pending: 0, lectures: 0 };
  assignments.forEach((a) => bySubject.set(a.subject, { ...slot(a.subject), assignments: slot(a.subject).assignments + 1, pending: slot(a.subject).pending + (a.status === "Pending" || a.status === "Overdue" ? 1 : 0) }));
  lectures.forEach((l) => bySubject.set(l.subject, { ...slot(l.subject), lectures: slot(l.subject).lectures + 1 }));
  const subjectRows = [...bySubject.entries()].sort((a, b) => a[0].localeCompare(b[0]));

  return (
    <div className="space-y-7">
      {/* 1. Personalized welcome and summary */}
      <div className="rounded-2xl bg-[#4A90E2] p-7 text-white shadow-sm">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-sm text-blue-100">{t("Welcome back")}</p>
            <h1 className="mt-1 text-3xl font-bold">{t("Hello,")} {user?.first ?? "there"}! 👋</h1>
            <p className="mt-2 max-w-xl text-sm text-blue-100">
              {t("You have")} {pending.length} {t("pending task")}{pending.length === 1 ? "" : t("s")}, {unread} {t("unread notification")}{unread === 1 ? "" : t("s")}
              {mine && user?.pts ? ` and you are ranked #${mine.rank} on the leaderboard.` : "."}
            </p>
            <div className="mt-4 max-w-sm">
              <div className="flex justify-between text-xs text-blue-100"><span>{t("Overall progress")}</span><span>{progress}%</span></div>
              <div className="mt-1 h-2 overflow-hidden rounded-full bg-white/25"><div className="h-full rounded-full bg-white" style={{ width: `${progress}%` }} /></div>
            </div>
          </div>
          <div className="hidden rounded-2xl bg-white/15 p-4 md:block"><GraduationCap size={42} /></div>
        </div>
      </div>

      {/* Profile summary (same details as My Profile) */}
      {user && (
        <div className={card}>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-bold text-[#23405F]">{t("My Details")}</h2>
            <Link to="/student/profile" className="text-sm font-semibold text-[#4A90E2] hover:underline">{t("Edit profile")}</Link>
          </div>
          <dl className="mt-4 grid grid-cols-2 gap-4 text-sm md:grid-cols-4 lg:grid-cols-7">
            {[
              ["Student ID", user.sid],
              ["Standard / Class", t(classLabel(user.cls))],
              ["Section", user.sec || "—"],
              ["School", user.school || "—"],
              ["State", user.state || "—"],
              ["Prant / Region", user.region || "—"],
              ["Front Region", user.frontRegion || t("Not applicable")],
            ].map(([k, v]) => (
              <div key={k}><dt className="text-xs text-[#8CA0B5]">{t(k)}</dt><dd className="mt-0.5 font-semibold text-[#23405F]">{v}</dd></div>
            ))}
          </dl>
          <p className="mt-4 text-sm text-[#6B7F95]">
            {t("Student category:")} <b className="text-[#23405F]">{user.studentCategory ? `${user.studentCategory} (${t("self-reported, not verified")})` : t("None / not applicable")}</b>
            {" · "}{t("Marks & mentor feedback:")}{" "}
            {assignments.some((a) => a.status === "Marked")
              ? <Link to="/student/results" className="font-semibold text-[#4A90E2] hover:underline">{t("see your Results")}</Link>
              : t("not available yet – your mentor has not marked any work.")}
          </p>
        </div>
      )}

      {/* Summary tiles */}
      <div className="grid grid-cols-2 gap-5 lg:grid-cols-4">
        {[
          { label: "Pending tasks", value: pending.length, icon: FileText },
          { label: "Completed tasks", value: completed.length, icon: CheckCircle2 },
          { label: "Open queries", value: openQueries, icon: MessageCircleQuestion },
          { label: "Unread notifications", value: unread, icon: Bell },
        ].map(({ label, value, icon: Icon }) => (
          <div key={label} className="rounded-2xl border border-[#D8E8F7] bg-white p-5 shadow-sm">
            <div className="w-fit rounded-xl bg-[#DCEEFF] p-3"><Icon size={21} className="text-[#4A90E2]" /></div>
            <p className="mt-4 text-sm text-[#6B7F95]">{t(label)}</p>
            <p className="mt-1 text-3xl font-bold text-[#23405F]">{value}</p>
          </div>
        ))}
      </div>

      {/* Grades and progress overview – real marks only */}
      <div className={card}>
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-[#23405F]">{t("Grades & Progress")}</h2>
          <Link to="/student/results" className="text-sm font-semibold text-[#4A90E2] hover:underline">{t("Full results")}</Link>
        </div>
        {prog && (
          <div className="mt-4 grid grid-cols-2 gap-4 lg:grid-cols-4">
            {[
              ["Average score", prog.avgScore === null ? "Nothing marked yet" : `${prog.avgScore} / 10`],
              ["Marks scored", prog.marksPct === null ? "Nothing marked yet" : `${prog.marksPct}%`],
              ["Assignments marked", `${prog.asgGraded} of ${prog.asgTotal}`],
              ["Quizzes done", `${prog.quizDone} of ${prog.quizTotal}`],
            ].map(([k, v]) => (
              <div key={k} className="rounded-xl bg-[#F8FBFF] p-3"><p className="text-xs text-[#8CA0B5]">{t(k)}</p><p className="mt-0.5 font-semibold text-[#23405F]">{t(v)}</p></div>
            ))}
          </div>
        )}
        <h3 className="mt-6 text-sm font-bold uppercase tracking-wider text-[#8CA0B5]">{t("Subject-wise grades")}</h3>
        {subjects.length === 0 ? (
          <p className="mt-3 text-sm text-[#6B7F95]">{t("No marks yet. Grades appear here once your mentor marks your work.")}</p>
        ) : (
          <div className="mt-3 overflow-x-auto"><table className="w-full min-w-[420px] text-left text-sm">
            <thead className="text-xs uppercase tracking-wider text-[#8CA0B5]"><tr><th className="py-2">{t("Subject")}</th><th>{t("Marks")}</th><th>{t("Percent")}</th><th>{t("Grade")}</th></tr></thead>
            <tbody>{subjects.map((r) => (
              <tr key={r.name} className="border-t border-[#EAF1F8]"><td className="py-2 font-medium text-[#23405F]">{r.name}</td><td>{r.earned} / {r.possible}</td><td>{r.pct}%</td><td><b className="text-[#4A90E2]">{r.grade}</b></td></tr>
            ))}</tbody>
          </table></div>
        )}
        <h3 className="mt-6 text-sm font-bold uppercase tracking-wider text-[#8CA0B5]">{t("Recent marks & mentor feedback")}</h3>
        <div className="mt-3 space-y-2">
          {marked.length === 0 && <p className="text-sm text-[#6B7F95]">{t("Nothing has been marked yet.")}</p>}
          {marked.slice(0, 4).map((a) => (
            <Link key={a.id} to={`/student/assignments/${a.id}`} className="flex items-start gap-3 rounded-xl bg-[#F8FBFF] px-4 py-3 text-sm hover:bg-[#DCEEFF]">
              <MessageSquare size={17} className="mt-0.5 shrink-0 text-[#4A90E2]" />
              <div className="min-w-0 flex-1">
                <p className="font-semibold text-[#23405F]">{a.title} <span className="font-normal text-[#8CA0B5]">· {a.subject}</span></p>
                <p className="text-xs text-[#6B7F95]">{a.feedback ? a.feedback : t("No written feedback from your mentor.")}</p>
              </div>
              <b className="shrink-0 text-[#23405F]">{a.earned} / {a.marks}</b>
            </Link>
          ))}
        </div>
      </div>

      {/* Subject-wise assignments and lectures */}
      <div className={card}>
        <h2 className="text-lg font-bold text-[#23405F]">{t("Subjects")}</h2>
        {subjectRows.length === 0 ? (
          <p className="mt-3 text-sm text-[#6B7F95]">{t("Your mentor has not added assignments or lectures for your class yet.")}</p>
        ) : (
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {subjectRows.map(([name, c]) => (
              <div key={name} className="rounded-xl border border-[#D8E8F7] p-4">
                <h3 className="font-semibold text-[#23405F]">{name}</h3>
                <p className="mt-2 text-xs text-[#6B7F95]">{c.assignments} {t("assignment")}{c.assignments === 1 ? "" : t("s")}{c.pending ? ` (${c.pending} pending)` : ""} · {c.lectures} {t("lecture")}{c.lectures === 1 ? "" : t("s")}</p>
                <div className="mt-3 flex gap-3 text-xs font-semibold text-[#4A90E2]">
                  <Link to="/student/assignments" className="hover:underline">{t("Assignments")}</Link>
                  <Link to="/student/lectures" className="hover:underline">{t("Lectures")}</Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Upcoming mentoring sessions (scheduled by the mentor) */}
      <div className={card}>
        <h2 className="text-lg font-bold text-[#23405F]">{t("Upcoming Mentoring Sessions")}</h2>
        <div className="mt-4 space-y-3">
          {sessions.length === 0 && <p className="text-sm text-[#6B7F95]">{t("No sessions scheduled yet. Your mentor will add them here.")}</p>}
          {sessions.slice(0, 3).map((x) => (
            <div key={x.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#D8E8F7] p-4">
              <div>
                <h3 className="font-semibold text-[#23405F]">{x.title}</h3>
                <p className="mt-1 text-xs text-[#6B7F95]">{new Date(x.date).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })} • {x.time}{x.agenda ? ` • ${x.agenda}` : ""}</p>
              </div>
              {x.link ? <a href={x.link} target="_blank" rel="noreferrer" className="rounded-xl bg-[#4A90E2] px-4 py-2 text-sm font-semibold text-white hover:bg-[#3B7FCB]">{t("Join meeting")}</a> : <span className="text-xs text-[#8CA0B5]">{t("Link will be shared")}</span>}
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* 4. Upcoming deadlines */}
        <div className={`${card} lg:col-span-2`}>
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-[#23405F]">{t("Upcoming Deadlines")}</h2>
              <p className="mt-1 text-sm text-[#6B7F95]">{t("Nearest first")}</p>
            </div>
            <Link to="/student/assignments" className="text-sm font-semibold text-[#4A90E2] hover:underline">{t("View All")}</Link>
          </div>
          <div className="mt-5 space-y-3">
            {deadlines.length === 0 && <p className="text-sm text-[#6B7F95]">{t("No pending deadlines. Great job!")}</p>}
            {deadlines.slice(0, 4).map((a) => (
              <Link key={a.id} to={`/student/assignments/${a.id}`} className="flex items-center justify-between gap-3 rounded-xl border border-[#D8E8F7] p-4 hover:bg-[#F8FBFF]">
                <div className="flex items-center gap-4">
                  <div className="rounded-xl bg-[#DCEEFF] p-3"><FileText size={20} className="text-[#4A90E2]" /></div>
                  <div>
                    <h3 className="font-semibold text-[#23405F]">{a.title}</h3>
                    <p className="mt-1 text-xs text-[#6B7F95]">{a.subject} • {a.marks} {t("marks • Due")} {a.dueDate}</p>
                  </div>
                </div>
                <span className={`flex shrink-0 items-center gap-1 text-xs font-medium ${a.left < 0 ? "text-red-500" : a.left <= 2 ? "text-amber-600" : "text-[#4A90E2]"}`}>
                  <Clock3 size={14} />{t(dueText(a.left))}
                </span>
              </Link>
            ))}
          </div>

          {/* 3. Completed tasks */}
          <h3 className="mt-6 text-sm font-bold uppercase tracking-wider text-[#8CA0B5]">{t("Completed")}</h3>
          <div className="mt-3 space-y-2">
            {completed.length === 0 && <p className="text-sm text-[#6B7F95]">{t("Nothing submitted yet.")}</p>}
            {completed.map((a) => (
              <div key={a.id} className="flex items-center gap-3 rounded-xl bg-[#F8FBFF] px-4 py-3 text-sm text-[#46627F]">
                <CheckCircle2 size={18} className="text-emerald-500" /><span className="font-medium">{a.title}</span><span className="ml-auto text-xs text-[#8CA0B5]">{a.subject}</span>
              </div>
            ))}
          </div>
        </div>

        {/* 2. Assigned mentor */}
        <div className={card}>
          <h2 className="text-lg font-bold text-[#23405F]">{mentors.length > 1 ? t("My Mentors") : t("My Mentor")}</h2>
          <div className="mt-5">
            {mentors.length > 0 ? (
              <>
                <div className="space-y-4">
                  {mentors.map((mentor) => (
                    <div key={mentor.sid} className={`flex items-center gap-4 ${mentors.length === 1 ? "flex-col text-center" : ""}`}>
                      <Avatar user={mentor} size={mentors.length === 1 ? 64 : 48} className={mentors.length === 1 ? "mx-auto" : "shrink-0"} />
                      <div className="min-w-0">
                        <h3 className="font-semibold text-[#23405F]">{fullName(mentor)}</h3>
                        <p className="mt-0.5 text-sm text-[#6B7F95]">{mentor.expertise || t("Academic Mentor")}</p>
                        <p className={`mt-0.5 flex items-center gap-1 break-all text-xs text-[#8CA0B5] ${mentors.length === 1 ? "justify-center" : ""}`}><Mail size={13} className="shrink-0" />{mentor.email}</p>
                        <p className="mt-0.5 text-xs text-[#8CA0B5]">{t("ID:")} {mentor.sid}</p>
                      </div>
                    </div>
                  ))}
                </div>
                <Link to="/student/raise-query" className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-[#4A90E2] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#3B7FCB]">
                  {t("Ask a Question")} <ArrowRight size={16} />
                </Link>
              </>
            ) : (
              <p className="text-center text-sm text-[#6B7F95]">{t("A mentor will be assigned to you soon.")}</p>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* 5. Notifications and queries */}
        <div className={`${card} lg:col-span-2`}>
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-[#23405F]">{t("Recent Notifications")}</h2>
            <Link to="/student/notifications" className="text-sm font-semibold text-[#4A90E2] hover:underline">{t("View All")}</Link>
          </div>
          <div className="mt-4 space-y-2">
            {notifications.length === 0 && <p className="text-sm text-[#6B7F95]">{t("No notifications yet.")}</p>}
            {notifications.slice(0, 3).map((n) => (
              <Link key={n.id} to={`/student/notifications/${n.id}`} className="flex items-start gap-3 rounded-xl border border-[#D8E8F7] p-3 hover:bg-[#F8FBFF]">
                <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${n.read ? "bg-[#D8E8F7]" : "bg-[#4A90E2]"}`} />
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[#23405F]">{n.title}</p>
                  <p className="truncate text-xs text-[#6B7F95]">{n.message}</p>
                </div>
                <span className="ml-auto shrink-0 text-xs text-[#8CA0B5]">{n.time}</span>
              </Link>
            ))}
          </div>
          <div className="mt-5 flex items-center justify-between">
            <h3 className="text-sm font-bold uppercase tracking-wider text-[#8CA0B5]">{t("Recent Queries")}</h3>
            <Link to="/student/doubts" className="text-sm font-semibold text-[#4A90E2] hover:underline">{t("All doubts")}</Link>
          </div>
          <div className="mt-3 space-y-2">
            {queries.length === 0 && <p className="text-sm text-[#6B7F95]">{t("You have not raised any queries yet.")}</p>}
            {[...queries].reverse().slice(0, 3).map((q) => (
              <Link key={q.id} to={`/student/query-details/${q.id}`} className="flex items-center justify-between gap-3 rounded-xl bg-[#F8FBFF] px-4 py-3 text-sm hover:bg-[#DCEEFF]">
                <span className="font-medium text-[#23405F]">{q.title}</span>
                <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${q.status === "Answered" ? "bg-green-50 text-green-600" : "bg-orange-50 text-orange-500"}`}>{t(q.status)}</span>
              </Link>
            ))}
          </div>
        </div>

        {/* 6. Achievement points and rank */}
        <div className={card}>
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-[#23405F]">{t("My Points")}</h2>
            <Award className="text-amber-500" size={22} />
          </div>
          <div className="mt-4 grid grid-cols-2 gap-3 text-center">
            <div className="rounded-xl bg-[#EAF4FF] p-3"><p className="text-xs text-[#6B7F95]">{t("Total points")}</p><p className="text-2xl font-bold text-[#23405F]">{total}</p></div>
            <div className="rounded-xl bg-amber-50 p-3"><p className="text-xs text-[#6B7F95]">{t("Leaderboard rank")}</p><p className="text-2xl font-bold text-[#23405F]">{mine ? `#${mine.rank}` : "–"}</p></div>
          </div>
          <ul className="mt-4 space-y-1.5 text-sm">
            {CATEGORIES.map(([key, label]) => (
              <li key={key} className="flex justify-between text-[#46627F]"><span>{t(label)}</span><b className="text-[#23405F]">{pts[key]}</b></li>
            ))}
          </ul>
          <Link to="/student/leaderboard" className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl border border-[#4A90E2] px-4 py-2.5 text-sm font-semibold text-[#4A90E2] hover:bg-[#EAF4FF]">
            <Trophy size={16} /> {t("View Leaderboard")}
          </Link>
        </div>
      </div>

      {/* 7. Quick access */}
      <div className={card}>
        <h2 className="text-lg font-bold text-[#23405F]">{t("Quick Access")}</h2>
        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { to: "/student/assignments", label: "Assignments", icon: FileText },
            { to: "/student/lectures", label: "Resources & Lectures", icon: BookOpen },
            { to: "/student/profile", label: "My Profile", icon: UserCircle },
            { to: "/student/raise-query", label: "Ask My Mentor", icon: HelpCircle },
            { to: "/student/leaderboard", label: "Leaderboard", icon: Trophy },
            { to: "/student/results", label: "View Results", icon: CheckCircle2 },
            { to: "/student/submissions", label: "My Submissions", icon: CalendarDays },
            { to: "/student/notifications", label: "Notifications", icon: Bell },
          ].map(({ to, label, icon: Icon }) => (
            <Link key={to} to={to} className="flex items-center gap-3 rounded-xl bg-[#F8FBFF] p-4 transition hover:bg-[#DCEEFF]">
              <Icon size={20} className="text-[#4A90E2]" />
              <span className="text-sm font-medium text-[#46627F]">{t(label)}</span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
