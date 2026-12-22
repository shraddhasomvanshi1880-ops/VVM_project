// Student-side view of the shared classroom data: the student's assignments, submissions and quizzes.
import { getCurrentUser, fullName, findBySid, mentorNames, mentorsOf, useStore, type User } from "./store";
import { isUpcoming, quizTotal, sessionStart, useMentorData, type Assignment, type Attachment, type Quiz, type Submission } from "./classroom";

const today = () => new Date().toISOString().slice(0, 10);
export const niceDate = (iso: string) => { const d = new Date(iso); return iso && !Number.isNaN(d.getTime()) ? d.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }) : "No due date"; };

export type MyAssignment = {
  id: string; title: string; subject: string; description: string;
  dueDate: string; dueISO: string;           // dueDate is the display text, dueISO the raw date ("" = none)
  status: "Pending" | "Submitted" | "Marked" | "Overdue";
  marks: number; earned?: number; feedback?: string;
  files: Attachment[]; closed: boolean; submission?: Submission; mentor: string;
};
export type MySubmission = {
  id: string; title: string; subject: string; submittedOn: string; status: "Evaluated" | "Under Review";
  marks: string; file: string; files: Attachment[]; answer: string; mentor: string; feedback: string;
};
export type MyQuiz = { quiz: Quiz; total: number; done: boolean; score?: number; overdue: boolean };

/** Everything the student pages need, for the logged-in student. */
export function useStudentWork() {
  useStore();
  const data = useMentorData();
  const me = getCurrentUser() as User;
  const std = Number(me?.cls);
  const myMentors = mentorsOf(me);
  const names = mentorNames(me);
  const mentorName = names.length ? names.join(", ") : "Your mentor";
  // the mentor who set one particular item (a student can have several mentors)
  const setBy = (mentorSid: string) => { const m = findBySid(mentorSid); return m ? fullName(m) : mentorName; };
  const mine = (a: { mentorSid: string; standard: number }) => !!me && myMentors.includes(a.mentorSid) && a.standard === std;

  const assignments: MyAssignment[] = data.a.filter(mine).map((a: Assignment) => {
    const sub = data.s.find((s) => s.assignmentId === a.id && s.studentSid === me.sid);
    const status: MyAssignment["status"] = sub ? (sub.marks !== undefined ? "Marked" : "Submitted") : a.due && a.due < today() ? "Overdue" : "Pending";
    return { id: String(a.id), title: a.title, subject: a.subject, description: a.desc || "Follow your mentor's instructions.", dueDate: niceDate(a.due), dueISO: a.due, status, marks: a.marks, earned: sub?.marks, feedback: sub?.feedback, files: a.files, closed: a.status === "Closed", submission: sub, mentor: setBy(a.mentorSid) };
  }).sort((x, y) => (x.dueISO || "9").localeCompare(y.dueISO || "9"));

  const submissions: MySubmission[] = data.s.filter((s) => s.studentSid === me?.sid).flatMap((s) => {
    const a = data.a.find((x) => x.id === s.assignmentId);
    if (!a) return [];
    return [{ id: String(s.id), title: a.title, subject: a.subject, submittedOn: niceDate(s.date), status: s.marks !== undefined ? "Evaluated" as const : "Under Review" as const,
      marks: s.marks !== undefined ? `${s.marks} / ${a.marks}` : "Pending", file: s.files.map((f) => f.name).join(", ") || "No file attached", files: s.files, answer: s.answer, mentor: setBy(a.mentorSid),
      feedback: s.marks !== undefined ? s.feedback || "Marked by your mentor." : "Your submission has been received and is waiting for your mentor's marks." }];
  }).reverse();

  const quizzes: MyQuiz[] = data.q.filter(mine).map((quiz) => ({
    quiz, total: quizTotal(quiz), done: quiz.scores[me.sid] !== undefined, score: quiz.scores[me.sid], overdue: !!quiz.due && quiz.due < today(),
  }));
  // sessions from my mentor, for everyone or for my standard
  const sessions = data.m.filter((x) => !!me && myMentors.includes(x.mentorSid) && (x.audience === 0 || x.audience === std) && isUpcoming(x))
    .sort((a, b) => sessionStart(a).getTime() - sessionStart(b).getTime());
  // study material: published by my mentor for my standard only
  const lectures = data.l.filter((x) => x.status === "Published" && mine(x)).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt) || b.id - a.id);
  return { me, mentorName, assignments, submissions, quizzes, sessions, lectures };
}

/** Marks grouped by subject (assignments + quizzes) for the Results page. */
export function subjectResults(work: ReturnType<typeof useStudentWork>) {
  const map = new Map<string, { earned: number; possible: number; items: { title: string; kind: string; got: number; of: number; feedback?: string }[] }>();
  const add = (subject: string, title: string, kind: string, got: number, of: number, feedback?: string) => {
    const r = map.get(subject) ?? { earned: 0, possible: 0, items: [] };
    r.earned += got; r.possible += of; r.items.push({ title, kind, got, of, feedback }); map.set(subject, r);
  };
  work.assignments.forEach((a) => a.earned !== undefined && add(a.subject, a.title, "Assignment", a.earned, a.marks, a.feedback));
  work.quizzes.forEach((q) => q.done && add(q.quiz.subject, q.quiz.title, "Quiz", q.score ?? 0, q.total));
  return [...map.entries()].map(([name, r]) => {
    const pct = Math.round((r.earned / r.possible) * 100);
    return { name, ...r, pct, grade: pct >= 90 ? "A+" : pct >= 80 ? "A" : pct >= 70 ? "B+" : pct >= 60 ? "B" : pct >= 50 ? "C" : "D" };
  }).sort((a, b) => a.name.localeCompare(b.name));
}
