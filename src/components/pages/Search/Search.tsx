import type { ComponentType } from "react";
import { Bell, BookOpen, ClipboardList, FileText, HelpCircle, LayoutGrid, MessageCircleQuestion, Search as SearchIcon, Upload } from "lucide-react";
import { Link, useSearchParams } from "react-router-dom";
import SearchBox from "../../components/SearchBox";
import { notesFor } from "../../lib/classroom";
import { getCurrentUser, useStore } from "../../lib/store";
import { myQueries } from "../../lib/studentData";
import { useStudentWork } from "../../lib/studentWork";
import { useStudentT } from "../../lib/useStudentT";

type Hit = { key: string; title: string; meta: string; to: string };
type Group = { label: string; icon: ComponentType<{ size?: number; className?: string }>; hits: Hit[] };

// the pages of the portal, so typing "settings" or "marks" also takes the student there
const PAGES: { name: string; to: string; words: string }[] = [
  { name: "Dashboard", to: "/student", words: "home overview progress" },
  { name: "Assignments", to: "/student/assignments", words: "homework tasks submit upload work" },
  { name: "Quizzes", to: "/student/quizzes", words: "test mcq exam" },
  { name: "Lectures", to: "/student/lectures", words: "video notes study material resources" },
  { name: "My Doubts", to: "/student/doubts", words: "query question ask mentor" },
  { name: "My Submissions", to: "/student/submissions", words: "submitted work files" },
  { name: "Results", to: "/student/results", words: "marks grades score" },
  { name: "Leaderboard", to: "/student/leaderboard", words: "rank top students" },
  { name: "Notifications", to: "/student/notifications", words: "alerts updates unread" },
  { name: "My Profile", to: "/student/profile", words: "account photo details name" },
  { name: "Scholarship", to: "/student/scholarship", words: "apply" },
  { name: "Acknowledgements", to: "/student/acknowledgements", words: "thanks credits" },
  { name: "Settings", to: "/student/settings", words: "preferences password language" },
];

function Search() {
  const { t } = useStudentT();
  useStore();
  const [params] = useSearchParams();
  const q = (params.get("q") ?? "").trim();
  const me = getCurrentUser();
  const work = useStudentWork();

  const terms = q.toLowerCase().split(/\s+/).filter(Boolean);
  const match = (...parts: (string | undefined)[]) => {
    const hay = parts.filter(Boolean).join(" ").toLowerCase();
    return terms.length > 0 && terms.every((w) => hay.includes(w));
  };

  const groups: Group[] = [
    { label: "Pages", icon: LayoutGrid, hits: PAGES.filter((p) => match(p.name, t(p.name), p.words)).map((p) => ({ key: p.to, title: t(p.name), meta: t("Open page"), to: p.to })) },
    { label: "Assignments", icon: FileText, hits: work.assignments.filter((a) => match(a.title, a.subject, a.description)).map((a) => ({ key: `a${a.id}`, title: a.title, meta: `${a.subject} • ${t(a.status)}`, to: `/student/assignments/${a.id}` })) },
    { label: "Quizzes", icon: ClipboardList, hits: work.quizzes.filter((x) => match(x.quiz.title, x.quiz.subject)).map((x) => ({ key: `q${x.quiz.id}`, title: x.quiz.title, meta: x.quiz.subject, to: "/student/quizzes" })) },
    { label: "Lectures", icon: BookOpen, hits: work.lectures.filter((l) => match(l.title, l.subject, l.description)).map((l) => ({ key: `l${l.id}`, title: l.title, meta: `${l.subject} • ${l.type === "video" ? t("Video Lecture") : t("Notes & Study Material")}`, to: `/student/lectures/${l.type === "video" ? "watch" : "notes"}/${l.id}` })) },
    { label: "My Submissions", icon: Upload, hits: work.submissions.filter((s) => match(s.title, s.subject, s.file)).map((s) => ({ key: `s${s.id}`, title: s.title, meta: `${s.subject} • ${t(s.status)}`, to: `/student/submission-details/${s.id}` })) },
    { label: "My Doubts", icon: HelpCircle, hits: myQueries(me).filter((d) => match(d.title, d.subject, d.description)).map((d) => ({ key: `d${d.id}`, title: d.title, meta: `${d.subject} • ${t(d.status)}`, to: `/student/query-details/${d.id}` })) },
    { label: "Notifications", icon: Bell, hits: (me ? notesFor(me.sid) : []).filter((n) => match(n.title, n.message)).map((n) => ({ key: `n${n.id}`, title: n.title, meta: n.message, to: n.link || "/student/notifications" })) },
  ].filter((g) => g.hits.length > 0);

  const total = groups.reduce((n, g) => n + g.hits.length, 0);

  return (
    <div className="space-y-7">
      <div>
        <h1 className="text-3xl font-bold text-[#23405F]">{t("Search")}</h1>
        <p className="mt-1 text-[#6B7F95]">{t("Find assignments, quizzes, lectures, doubts, notifications and pages.")}</p>
      </div>

      <SearchBox
        className="flex max-w-2xl items-center gap-2 rounded-xl border border-[#D8E8F7] bg-white px-4 py-3"
        inputClassName="w-full bg-transparent text-sm text-[#23405F] outline-none placeholder:text-[#8CA0B5]"
      />

      {!q && (
        <div className="rounded-2xl border border-dashed border-[#D8E8F7] bg-white py-14 text-center">
          <SearchIcon size={36} className="mx-auto text-[#8CA0B5]" />
          <p className="mt-3 text-sm text-[#6B7F95]">{t("Type something above and press Enter.")}</p>
        </div>
      )}

      {q && total === 0 && (
        <div className="rounded-2xl border border-dashed border-[#D8E8F7] bg-white py-14 text-center">
          <MessageCircleQuestion size={36} className="mx-auto text-[#8CA0B5]" />
          <h3 className="mt-3 text-lg font-semibold text-[#23405F]">{t("No results found")}</h3>
          <p className="mt-1 text-sm text-[#6B7F95]">{t("Nothing matched")} “{q}”. {t("Try another word, such as a subject or an assignment name.")}</p>
        </div>
      )}

      {q && total > 0 && (
        <>
          <p className="text-sm text-[#6B7F95]">{total} {t(total === 1 ? "result for" : "results for")} “{q}”</p>
          <div className="space-y-6">
            {groups.map(({ label, icon: Icon, hits }) => (
              <section key={label} className="rounded-2xl border border-[#D8E8F7] bg-white shadow-sm">
                <div className="flex items-center gap-3 border-b border-[#D8E8F7] px-5 py-4">
                  <div className="rounded-lg bg-[#DCEEFF] p-2"><Icon size={18} className="text-[#4A90E2]" /></div>
                  <h2 className="font-bold text-[#23405F]">{t(label)}</h2>
                  <span className="rounded-full bg-[#DCEEFF] px-2.5 py-0.5 text-xs font-semibold text-[#4A90E2]">{hits.length}</span>
                </div>
                <ul className="divide-y divide-[#D8E8F7]">
                  {hits.map((h) => (
                    <li key={h.key}>
                      <Link to={h.to} className="flex items-center justify-between gap-4 px-5 py-4 hover:bg-[#F8FBFF]">
                        <div className="min-w-0">
                          <p className="truncate font-semibold text-[#23405F]">{h.title}</p>
                          <p className="mt-0.5 truncate text-sm text-[#6B7F95]">{h.meta}</p>
                        </div>
                        <span className="shrink-0 text-xs font-semibold text-[#4A90E2]">{t("Open →")}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

export default Search;
