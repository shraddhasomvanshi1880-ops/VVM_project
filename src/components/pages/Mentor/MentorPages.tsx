// Mentor portal: home, students, progress overview and leaderboard (top 10).
import { useState } from "react";
import { DonutChart } from "../../components/ui/donut-chart";
import Avatar from "../../components/Avatar";
import { fullName, type User } from "../../lib/store";
import { quizTotal, standardLabel, STANDARDS } from "../../lib/classroom";
import { ranked, STUDENT_LEADERBOARD_LIMIT } from "../../lib/leaderboard";
import { Back, Bar, Card, Empty, PageHead, Row, Stat, THEAD, Th, btn, btnLight, fmtDate, input, pill, pillAmber, pillGreen } from "./parts";
import { useMentor } from "./hooks";

export function StandardSelect({ value, onChange, all = true }: { value: string; onChange: (v: string) => void; all?: boolean }) {
  return (
    <select aria-label="Filter by standard" value={value} onChange={(e) => onChange(e.target.value)} className={`${input} !w-auto`}>
      {all && <option value="all">All standards (6–11)</option>}
      {STANDARDS.map((g) => <option key={g} value={String(g)}>{standardLabel(g)}</option>)}
    </select>
  );
}
const avg = (xs: number[]) => (xs.length ? Math.round(xs.reduce((a, b) => a + b, 0) / xs.length) : 0);
const tone = (p: number) => (p >= 75 ? "#10B981" : p >= 50 ? "#4A90E2" : "#F59E0B");

/* ------------------------------------------------------------------ Home */
export function MentorHome({ go }: { go: (tab: string) => void }) {
  const { students, assignments, submissions, upcomingSessions, nameOf, progress } = useMentor();
  const pending = submissions.filter((s) => s.marks === undefined);
  const overall = students.map((s) => progress(s).overall);
  const next = upcomingSessions.slice(0, 3);
  return (
    <>
      <PageHead eyebrow="Mentor dashboard" title="Overview" sub="Your students, the work waiting for your marks and your next mentoring sessions." />
      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Assigned students" value={String(students.length)} hint={students.length ? undefined : "None allocated yet"} />
        <Stat label="Average student progress" value={students.length ? `${avg(overall)}%` : "—"} hint={students.length ? "course completion + marks" : "Shown once students are allocated"} />
        <Stat label="Pending assignment reviews" value={String(pending.length)} hint={pending.length ? "submissions waiting for marks" : "Nothing waiting"} />
        <Stat label="Upcoming mentoring sessions" value={String(upcomingSessions.length)} hint={upcomingSessions.length ? `Next: ${fmtDate(upcomingSessions[0].date)}, ${upcomingSessions[0].time}` : "None scheduled"} />
      </div>
      <div className="grid gap-6 xl:grid-cols-2">
        <Card title="Waiting for your marks" action={<button onClick={() => go("review")} className={btn}>Review work →</button>}>
          {pending.length === 0 ? <Empty>{assignments.length === 0 ? "No assignments yet. Create one and student submissions will appear here." : "No submissions are waiting for marks."}</Empty> : pending.slice(0, 5).map((s) => (
            <Row key={s.id} title={nameOf(s.studentSid)} sub={`${assignments.find((a) => a.id === s.assignmentId)?.title} · ${fmtDate(s.date)}`} />
          ))}
        </Card>
        <Card title="Upcoming sessions" action={<button onClick={() => go("sessions")} className={btn}>Schedule / view all →</button>}>
          {next.length === 0 ? <Empty>No mentoring sessions scheduled. Use Schedule to set one up.</Empty> : next.map((x) => (
            <Row key={x.id} title={x.title} sub={`${fmtDate(x.date)} · ${x.time} · ${x.audience ? standardLabel(x.audience) : "All your students"}`}>
              {x.link ? <a href={x.link} target="_blank" rel="noreferrer" className={btnLight}>Join</a> : <span className="text-xs text-[#8CA0B5]">No link</span>}
            </Row>
          ))}
        </Card>
      </div>
      <div className="mt-6">
        <Card title="Progress by standard" action={<button onClick={() => go("progress")} className={btn}>Full overview →</button>}>
          {students.length === 0 ? <Empty>No students are allocated to you yet. The admin can allocate students from Mentor Allocation.</Empty> : (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {STANDARDS.map((g) => {
                const ss = students.filter((s) => Number(s.cls) === g);
                const a = avg(ss.map((s) => progress(s).overall));
                return (
                  <div key={g} className="rounded-xl border border-[#D8E8F7] bg-[#F8FBFF] p-4">
                    <div className="text-sm text-[#6B7F95]">{standardLabel(g)} · {ss.length} student{ss.length === 1 ? "" : "s"}</div>
                    <div className="text-xl font-bold text-[#23405F]">{ss.length ? `${a}%` : "—"}</div>
                    <Bar pct={a} color={tone(a)} />
                  </div>
                );
              })}
            </div>
          )}
        </Card>
      </div>
    </>
  );
}

/* -------------------------------------------------------- Student detail */
function StudentDetail({ s, onBack }: { s: User; onBack: () => void }) {
  const { assignments, quizzes, submissions, progress } = useMentor();
  const p = progress(s);
  const std = Number(s.cls);
  const myAsg = assignments.filter((a) => a.standard === std);
  const myQuiz = quizzes.filter((q) => q.standard === std);
  return (
    <div className="space-y-6">
      <Back onClick={onBack} />
      <Card>
        <div className="flex flex-wrap items-center gap-4">
          <Avatar user={s} size={64} />
          <div className="flex-1">
            <h2 className="text-2xl font-bold text-[#23405F]">{fullName(s)}</h2>
            <p className="text-sm text-[#6B7F95]">{standardLabel(std)} · Division {s.sec} · {s.school} · {s.email}</p>
          </div>
          <div className="text-right"><div className="text-3xl font-bold text-[#23405F]">{p.overall}%</div><div className="text-xs text-[#6B7F95]">Overall Progress</div></div>
        </div>
        <div className="mt-5 grid gap-4 sm:grid-cols-3">
          <div><div className="text-sm text-[#6B7F95]">Course completion</div><div className="font-bold text-[#23405F]">{p.completion}%</div><Bar pct={p.completion} /></div>
          <div><div className="text-sm text-[#6B7F95]">Marks scored (assignments + quizzes)</div><div className="font-bold text-[#23405F]">{p.marksPct === null ? "Nothing marked yet" : `${p.marksPct}%`}</div><Bar pct={p.marksPct ?? 0} color={tone(p.marksPct ?? 0)} /></div>
          <div><div className="text-sm text-[#6B7F95]">Leaderboard points</div><div className="font-bold text-[#23405F]">{Object.values(s.pts ?? {}).reduce((a, b) => a + b, 0)}</div></div>
        </div>
      </Card>
      <div className="grid gap-6 xl:grid-cols-2">
        <Card title={`Assignments · ${p.asgEarned}/${p.asgPossible} marks`}>
          {myAsg.length === 0 && <Empty>No assignments for this standard yet.</Empty>}
          {myAsg.map((a) => {
            const sub = submissions.find((x) => x.assignmentId === a.id && x.studentSid === s.sid);
            return (
              <Row key={a.id} title={a.title} sub={`${a.subject} · due ${fmtDate(a.due)}`}>
                {!sub ? <span className={pill}>Not submitted</span> : sub.marks === undefined ? <span className={pillAmber}>Awaiting marks</span> : <span className={pillGreen}>{sub.marks} / {a.marks}</span>}
              </Row>
            );
          })}
        </Card>
        <Card title={`Quizzes · ${p.quizEarned}/${p.quizPossible} marks`}>
          {myQuiz.length === 0 && <Empty>No quizzes for this standard yet.</Empty>}
          {myQuiz.map((q) => (
            <Row key={q.id} title={q.title} sub={`${q.subject} · due ${fmtDate(q.due)}`}>
              {q.scores[s.sid] === undefined ? <span className={pill}>Not scored</span> : <span className={pillGreen}>{q.scores[s.sid]} / {quizTotal(q)}</span>}
            </Row>
          ))}
        </Card>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------- Students */
export function StudentsTab() {
  const { students, progress } = useMentor();
  const [std, setStd] = useState("all"); const [query, setQuery] = useState(""); const [openId, setOpenId] = useState<string | null>(null);
  const open = students.find((x) => x.sid === openId);
  if (open) return <StudentDetail s={open} onBack={() => setOpenId(null)} />;
  const rows = students.filter((s) => (std === "all" || Number(s.cls) === Number(std)) && fullName(s).toLowerCase().includes(query.toLowerCase()));
  return (
    <>
      <PageHead eyebrow="Mentoring" title="My students" sub="Students the admin has allocated to you." />
      <Card>
        <div className="mb-4 flex flex-wrap gap-2"><StandardSelect value={std} onChange={setStd} /><input className={`${input} min-w-[180px] flex-1`} placeholder="Search student name…" value={query} onChange={(e) => setQuery(e.target.value)} /></div>
        {rows.length === 0 ? <Empty>No students match. The admin can allocate students from Mentor Allocation.</Empty> : (
          <div className="overflow-x-auto"><table className="w-full min-w-[720px] text-left text-sm">
            <thead className={THEAD}><tr><Th>Student</Th><Th>Standard</Th><Th>School</Th><Th>Completion</Th><Th>Marks</Th><Th>Overall Progress</Th><Th /></tr></thead>
            <tbody>{rows.map((s) => { const p = progress(s); return (
              <tr key={s.sid} className="border-t border-[#EAF1F8]">
                <td className="px-4 py-3"><div className="flex items-center gap-3"><Avatar user={s} size={34} /><b className="text-[#23405F]">{fullName(s)}</b></div></td>
                <td className="px-4 py-3"><span className={pill}>{standardLabel(s.cls)}</span></td>
                <td className="px-4 py-3 text-[#46627F]">{s.school}</td>
                <td className="px-4 py-3">{p.completion}%</td>
                <td className="px-4 py-3">{p.marksPct === null ? "—" : `${p.marksPct}%`}</td>
                <td className="px-4 py-3 font-bold text-[#23405F]">{p.overall}%</td>
                <td className="px-4 py-3 text-right"><button onClick={() => setOpenId(s.sid)} className={btn}>Details</button></td>
              </tr>); })}</tbody>
          </table></div>
        )}
      </Card>
    </>
  );
}

/* -------------------------------------------------------------- Progress */
export function ProgressTab() {
  const { students, submissions, quizzes, progress } = useMentor();
  const [std, setStd] = useState("all"); const [openId, setOpenId] = useState<string | null>(null);
  const open = students.find((x) => x.sid === openId);
  if (open) return <StudentDetail s={open} onBack={() => setOpenId(null)} />;
  const rows = students.filter((s) => std === "all" || Number(s.cls) === Number(std)).map((s) => ({ s, p: progress(s) })).sort((a, b) => b.p.overall - a.p.overall);
  const marked = rows.filter((r) => r.p.marksPct !== null).map((r) => r.p.marksPct as number);
  const sids = new Set(rows.map((r) => r.s.sid));
  const subs = submissions.filter((x) => sids.has(x.studentSid));
  const graded = subs.filter((x) => x.marks !== undefined).length;
  const quizScores = quizzes.reduce((n, q) => n + Object.keys(q.scores).filter((k) => sids.has(k)).length, 0);
  return (
    <>
      <PageHead eyebrow="Mentoring" title="Student progress" sub="Overall progress = average of course completion and marks scored in assignments and quizzes." />
      <div className="mb-6 flex flex-wrap items-center gap-3"><StandardSelect value={std} onChange={setStd} /></div>
      <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat label="Students" value={String(rows.length)} />
        <Stat label="Avg. overall progress" value={rows.length ? `${avg(rows.map((r) => r.p.overall))}%` : "—"} />
        <Stat label="Avg. marks scored" value={marked.length ? `${avg(marked)}%` : "—"} hint="assignments + quizzes" />
        <Stat label="Marks entered" value={`${graded} assignments · ${quizScores} quizzes`} />
      </div>
      <div className="grid gap-6 xl:grid-cols-3">
        <div className="min-w-0 xl:col-span-2">
          <Card title="Every student at a glance">
            {rows.length === 0 ? <Empty>No students for this standard.</Empty> : (
              <div className="overflow-x-auto"><table className="w-full min-w-[600px] text-left text-sm">
                <thead className={THEAD}><tr><Th>Student</Th><Th>Assignments</Th><Th>Quizzes</Th><Th>Completion</Th><Th>Overall Progress</Th><Th /></tr></thead>
                <tbody>{rows.map(({ s, p }) => (
                  <tr key={s.sid} className="border-t border-[#EAF1F8]">
                    <td className="px-4 py-3"><b className="text-[#23405F]">{fullName(s)}</b><div className="text-xs text-[#8CA0B5]">{standardLabel(s.cls)}</div></td>
                    <td className="px-4 py-3">{p.asgPossible ? `${p.asgEarned}/${p.asgPossible}` : "—"}<div className="text-xs text-[#8CA0B5]">{p.asgGraded}/{p.asgTotal} marked{p.asgPending > 0 ? ` · ${p.asgPending} pending` : ""}</div></td>
                    <td className="px-4 py-3">{p.quizPossible ? `${p.quizEarned}/${p.quizPossible}` : "—"}<div className="text-xs text-[#8CA0B5]">{p.quizDone}/{p.quizTotal} scored</div></td>
                    <td className="px-4 py-3 text-[#46627F]">{p.completion}%</td>
                    <td className="w-40 px-4 py-3"><b className="text-[#23405F]">{p.overall}%</b><Bar pct={p.overall} color={tone(p.overall)} /></td>
                    <td className="px-4 py-3 text-right"><button onClick={() => setOpenId(s.sid)} className="text-sm font-semibold text-[#4A90E2] hover:underline">Details</button></td>
                  </tr>))}</tbody>
              </table></div>
            )}
          </Card>
        </div>
        <div className="min-w-0 space-y-6">
          <Card title="Submission status">
            <DonutChart centerLabel="Submissions" size={170} data={[
              { label: "Marked", value: graded, color: "#4A90E2" },
              { label: "To review", value: subs.length - graded, color: "#F59E0B" },
            ]} />
          </Card>
          <Card title="Standard comparison">
            <table className="w-full text-left text-sm"><thead className={THEAD}><tr><Th>Standard</Th><Th>Students</Th><Th right>Avg.</Th></tr></thead>
              <tbody>{STANDARDS.map((g) => { const ss = students.filter((s) => Number(s.cls) === g); return (
                <tr key={g} className="border-t border-[#EAF1F8]"><td className="px-4 py-2.5 font-semibold text-[#23405F]">{g}</td><td className="px-4 py-2.5">{ss.length}</td><td className="px-4 py-2.5 text-right">{ss.length ? `${avg(ss.map((s) => progress(s).overall))}%` : "—"}</td></tr>); })}</tbody>
            </table>
          </Card>
        </div>
      </div>
    </>
  );
}

/* ----------------------------------------------------------- Leaderboard */
export function MentorLeaderboardTab() {
  const { students } = useMentor();
  const [scope, setScope] = useState<"mine" | "all">("mine"); const [std, setStd] = useState("all");
  const mine = new Set(students.map((s) => s.sid));
  const stdOf = new Map(students.map((s) => [s.sid, Number(s.cls)]));
  // ranked() already orders by points; re-number after filtering so "My students" also starts at 1
  const filtered = ranked().filter((r) => (scope === "all" || mine.has(r.sid)) && (std === "all" || stdOf.get(r.sid) === Number(std)));
  const rows = filtered.map((r, i, a) => ({ ...r, rank: i > 0 && a[i - 1].total === r.total ? 0 : i + 1 }));
  rows.forEach((r, i) => { if (r.rank === 0) r.rank = rows[i - 1].rank; });
  const top = rows.filter((r) => r.rank <= STUDENT_LEADERBOARD_LIMIT);
  const medal = (n: number) => (n === 1 ? "🥇" : n === 2 ? "🥈" : n === 3 ? "🥉" : n);
  return (
    <>
      <PageHead eyebrow="Recognition" title={`Leaderboard – Top ${STUDENT_LEADERBOARD_LIMIT}`} sub="Points from assignments, achievements, participation, academics and mentor evaluation. Equal points share a rank." />
      <div className="mb-6 flex flex-wrap items-center gap-2">
        {(["mine", "all"] as const).map((k) => (
          <button key={k} onClick={() => { setScope(k); if (k === "all") setStd("all"); }} className={`rounded-full px-4 py-1.5 text-sm font-medium ${scope === k ? "bg-[#4A90E2] text-white" : "border border-[#D8E8F7] bg-white text-[#46627F] hover:bg-[#DCEEFF]"}`}>{k === "mine" ? "My students" : "All students"}</button>
        ))}
        {scope === "mine" && <StandardSelect value={std} onChange={setStd} />}
      </div>
      <Card>
        {top.length === 0 ? <Empty>No students to show yet.</Empty> : (
          <div className="overflow-x-auto"><table className="w-full min-w-[560px] text-left text-sm">
            <thead className={THEAD}><tr><Th>Rank</Th><Th>Student</Th><Th>Region</Th><Th right>Points</Th></tr></thead>
            <tbody>{top.map((r) => (
              <tr key={r.sid} className={`border-t border-[#EAF1F8] ${r.rank <= 3 ? "bg-amber-50/40" : ""}`}>
                <td className="px-4 py-3 text-lg">{medal(r.rank)}</td>
                <td className="px-4 py-3 text-[#23405F]"><b>{r.name}</b>{mine.has(r.sid) && scope === "all" && <span className="ml-2 rounded-full bg-[#4A90E2] px-2 py-0.5 text-[10px] text-white">Your student</span>}<div className="text-xs text-[#8CA0B5]">{r.school}</div></td>
                <td className="px-4 py-3 text-[#46627F]">{r.region}</td>
                <td className="px-4 py-3 text-right font-bold text-[#23405F]">{r.total}</td>
              </tr>))}</tbody>
          </table></div>
        )}
        {rows.length > top.length && <p className="mt-3 text-center text-xs text-[#8CA0B5]">Showing the top {STUDENT_LEADERBOARD_LIMIT} of {rows.length} students.</p>}
      </Card>
    </>
  );
}
