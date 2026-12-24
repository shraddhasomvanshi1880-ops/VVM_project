// Mentor "Review work" tab: give marks and feedback to the work students submitted.
import { useState } from "react";
import { clearGrade, gradeSubmission, standardLabel, type Assignment, type Submission } from "../../lib/classroom";
import { Card, Empty, PageHead, btn, btnLight, fmtDate, input, pill, pillAmber, pillGreen } from "./parts";
import { StandardSelect } from "./MentorPages";
import { useMentor } from "./hooks";
import FileLinks from "../../components/FileLinks";

function ReviewCard({ sub, a, student }: { sub: Submission; a: Assignment; student: string }) {
  const done = sub.marks !== undefined;
  const [editing, setEditing] = useState(false);
  const [marks, setMarks] = useState(done ? String(sub.marks) : ""); const [feedback, setFeedback] = useState(sub.feedback ?? ""); const [error, setError] = useState("");
  const save = () => {
    if (marks.trim() === "") return setError("Enter the marks first.");
    const err = gradeSubmission(sub.id, Number(marks), feedback);
    if (err) return setError(err);
    setError(""); setEditing(false);
  };
  return (
    <div data-submission-id={sub.id} className="rounded-2xl border border-[#D8E8F7] bg-white p-5 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div><b className="text-[#23405F]">{student}</b><div className="text-sm text-[#6B7F95]">{a.title} · {standardLabel(a.standard)} · submitted {fmtDate(sub.date)}</div></div>
        {done ? <span className={pillGreen}>{sub.marks} / {a.marks} marks</span> : <span className={pillAmber}>To review</span>}
      </div>
      <div className="mt-3 rounded-xl bg-[#F8FBFF] p-3 text-sm text-[#23405F]">{sub.answer || <i className="text-[#8CA0B5]">No written answer.</i>}{sub.files.length > 0 && <div className="mt-3"><p className="mb-2 font-semibold text-[#23405F]">Submitted files ({sub.files.length})</p><FileLinks files={sub.files} /></div>}</div>
      {done && !editing ? (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm text-[#46627F]">{sub.feedback ? <>Feedback: {sub.feedback}</> : "No feedback written."}<span className="text-[#8CA0B5]"> · marked {fmtDate(sub.gradedAt ?? "")}</span></p>
          <div className="flex gap-2"><button onClick={() => setEditing(true)} className={btnLight}>Edit marks</button><button onClick={() => { clearGrade(sub.id); setMarks(""); }} className={btnLight}>Clear</button></div>
        </div>
      ) : (
        <div className="mt-3 grid gap-3 sm:grid-cols-[160px_1fr_auto] sm:items-end">
          <label className="text-sm font-semibold text-[#23405F]">Marks (out of {a.marks})<input type="number" min={0} max={a.marks} step="0.5" value={marks} onChange={(e) => setMarks(e.target.value)} className={`${input} mt-1`} /></label>
          <label className="text-sm font-semibold text-[#23405F]">Feedback<input value={feedback} onChange={(e) => setFeedback(e.target.value)} placeholder="Optional comment for the student" className={`${input} mt-1`} /></label>
          <div className="flex gap-2"><button onClick={save} className={btn}>Save marks</button>{editing && <button onClick={() => { setEditing(false); setError(""); }} className={btnLight}>Cancel</button>}</div>
          {error && <p className="text-sm font-medium text-red-600 sm:col-span-3">{error}</p>}
        </div>
      )}
    </div>
  );
}

export function ReviewTab({ focusId, onClearFocus }: { focusId?: string; onClearFocus?: () => void }) {
  const { assignments, submissions, nameOf } = useMentor();
  const [std, setStd] = useState("all"); const [status, setStatus] = useState(focusId ? "all" : "todo"); const [asg, setAsg] = useState("all");
  const rows = submissions
    .map((s) => ({ s, a: assignments.find((x) => x.id === s.assignmentId) as Assignment }))
    .filter(({ s, a }) => a && (!focusId || String(s.id) === focusId) && (std === "all" || a.standard === Number(std)) && (asg === "all" || a.id === Number(asg)) && (status === "all" || (status === "todo") === (s.marks === undefined)))
    .sort((x, y) => y.s.date.localeCompare(x.s.date));
  const todo = submissions.filter((s) => s.marks === undefined).length;
  return (
    <>
      <PageHead eyebrow="Review work" title="Review & mark submissions" sub={`${todo} submission${todo === 1 ? "" : "s"} waiting for marks. Marks count towards each student's progress.`} />
      {focusId && <div className="mb-4 flex flex-wrap items-center gap-3 rounded-xl bg-[#EAF4FF] p-3 text-sm text-[#46627F]"><p>{rows.length ? "Showing the submission linked to your notification." : "This submission is no longer available for your account."}</p><button type="button" className={btnLight} onClick={onClearFocus}>Show all submissions</button></div>}
      {!focusId && <div className="mb-5 flex flex-wrap gap-2">
        <StandardSelect value={std} onChange={(v) => { setStd(v); setAsg("all"); }} />
        <select aria-label="Assignment" className={`${input} !w-auto`} value={asg} onChange={(e) => setAsg(e.target.value)}>
          <option value="all">All assignments</option>
          {assignments.filter((a) => std === "all" || a.standard === Number(std)).map((a) => <option key={a.id} value={a.id}>{a.title}</option>)}
        </select>
        <select aria-label="Status" className={`${input} !w-auto`} value={status} onChange={(e) => setStatus(e.target.value)}><option value="todo">To review</option><option value="done">Marked</option><option value="all">All submissions</option></select>
      </div>}
      {rows.length === 0 ? <Card><Empty>No submissions found for this filter.</Empty></Card> : <div className="space-y-4">{rows.map(({ s, a }) => <ReviewCard key={`${s.id}-${s.marks}`} sub={s} a={a} student={nameOf(s.studentSid)} />)}</div>}
      <p className="mt-4 text-xs text-[#8CA0B5]"><span className={pill}>Tip</span> Marks can be edited later; the student's progress updates straight away.</p>
    </>
  );
}
