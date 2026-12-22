// Shared classroom data used by the mentor AND student portals: assignments, submissions, quizzes, notifications
// and the progress maths. Saved in localStorage for now.
//
// BACKEND HANDOFF: every read goes through useMentorData()/the helpers at the top and every write is one of the
// exported functions below (addAssignment, submitWork, gradeSubmission, attemptQuiz, ...). To connect a real API,
// replace the bodies of those functions with fetch calls – no page needs to change. See docs/BACKEND_HANDOFF.md.
import { useSyncExternalStore } from "react";
import { getUsers, mentorsOf, roleOf, fullName, findBySid, type User } from "./store";
import { notify } from "./portalNotifications";
export { notify, notesFor, useNotesFor, markNoteRead, markAllNotesRead, type Note } from "./portalNotifications";

export const STANDARDS = [6, 7, 8, 9, 10, 11];
/** Every assignment is marked out of this many marks by the mentor / evaluator. */
export const MAX_MARKS = 10;
export const standardLabel = (g: string | number) => {
  const n = Number(g);
  return `Standard ${n}`;
};

/** Groups items by subject, ignoring capital letters and spaces ("maths" and "Maths " land together), A to Z. */
export const subjectKey = (s: string) => (s.trim() || "General").toLowerCase();
export function groupBySubject<T extends { subject: string }>(items: T[]): { subject: string; items: T[] }[] {
  const map = new Map<string, { subject: string; items: T[] }>();
  for (const it of items) {
    const raw = it.subject.trim() || "General";
    const label = raw.charAt(0).toUpperCase() + raw.slice(1); // "maths" is shown as "Maths"
    const key = subjectKey(it.subject);
    const g = map.get(key) ?? { subject: label, items: [] };
    g.items.push(it);
    map.set(key, g);
  }
  return [...map.values()].sort((a, b) => a.subject.localeCompare(b.subject));
}
/** Distinct subjects (one spelling each), A to Z. */
export const subjectsOf = (items: { subject: string }[]) => groupBySubject(items).map((g) => g.subject);

export type Attachment = { name: string; size: number; type: string; data: string }; // data = data URL
export type Assignment = {
  id: number; mentorSid: string; title: string; subject: string; standard: number;
  due: string; marks: number; desc: string; status: "Active" | "Closed"; files: Attachment[];
};
export type Submission = {
  id: number; assignmentId: number; studentSid: string; date: string; answer: string; files: Attachment[];
  marks?: number; feedback?: string; gradedAt?: string; // set once the mentor has marked it
};
export type Question = { text: string; options: string[]; correct: number; marks: number };
export type Quiz = {
  id: number; mentorSid: string; title: string; subject: string; standard: number; due: string;
  status: "Active" | "Closed"; questions: Question[];
  scores: Record<string, number>; // student ID -> marks scored (set automatically when the student attempts, or typed by the mentor)
  attempts: Record<string, { answers: number[]; at: string }>; // student ID -> the option they picked for each question
};
/** Study resource uploaded by a mentor: a video lecture (URL or small uploaded file) or notes / study material (file).
 *  Students of the same mentor AND the same standard see it only while status is "Published". */
export type Lecture = {
  id: number; mentorSid: string; title: string; subject: string; standard: number; description: string;
  type: "video" | "notes"; duration: string; status: "Draft" | "Published"; updatedAt: string;
  videoUrl?: string;      // video: link (YouTube, Vimeo or a direct .mp4/.webm address)
  file?: Attachment;      // video: uploaded file, notes: PDF or other document
  content?: string;       // notes: optional plain text shown in the reader
};
/** Mentoring session. audience = a standard (6-11) or 0 for all of the mentor's students. */
export type Session = { id: number; mentorSid: string; title: string; date: string; time: string; audience: number; link: string; agenda: string };
export const sessionStart = (x: Pick<Session, "date" | "time">) => new Date(`${x.date}T${x.time || "00:00"}`);
export const isUpcoming = (x: Pick<Session, "date" | "time">) => sessionStart(x).getTime() >= Date.now();

export const quizTotal = (q: Quiz) => q.questions.reduce((n, x) => n + x.marks, 0);

// ---------- storage ----------
const K = { a: "sm_m_assignments_v3", s: "sm_m_submissions_v3", q: "sm_m_quizzes_v3", l: "sm_lectures_v2", m: "sm_sessions_v1" };
const day = (offset: number) => { const d = new Date(); d.setDate(d.getDate() + offset); return d.toISOString().slice(0, 10); };

const SEED_A: Assignment[] = [
  { id: 1, mentorSid: "MEN-0001", title: "Algebra worksheet 4", subject: "Maths", standard: 10, due: day(1), marks: 10, desc: "Solve all 15 questions on linear equations. Show your working.", status: "Active", files: [] },
  { id: 2, mentorSid: "MEN-0001", title: "Science project outline", subject: "Science", standard: 10, due: day(3), marks: 10, desc: "Write a one-page outline for your chosen science project.", status: "Active", files: [] },
  { id: 3, mentorSid: "MEN-0001", title: "Reading log – Week 6", subject: "English", standard: 9, due: day(5), marks: 10, desc: "Summarise the chapters you read this week in 5–6 lines.", status: "Active", files: [] },
  { id: 4, mentorSid: "MEN-0001", title: "Geometry practice set", subject: "Maths", standard: 9, due: day(7), marks: 10, desc: "Questions on triangles and circles. Attempt all questions.", status: "Active", files: [] },
];
const SEED_S: Submission[] = [
  { id: 1, assignmentId: 1, studentSid: "STU-0001", date: day(0), answer: "x = 4, y = 7 (full working attached)", files: [{ name: "algebra-worksheet.pdf", size: 0, type: "", data: "" }] },
  { id: 2, assignmentId: 2, studentSid: "STU-1004", date: day(-1), answer: "Project on solar-powered water heaters.", files: [{ name: "outline.docx", size: 0, type: "", data: "" }] },
  { id: 3, assignmentId: 3, studentSid: "STU-1005", date: day(-2), answer: "Read chapters 4 and 5 of the class novel.", files: [] },
  { id: 4, assignmentId: 1, studentSid: "STU-1006", date: day(-1), answer: "All 15 solved. Question 9 has two methods.", files: [{ name: "meera-algebra.pdf", size: 0, type: "", data: "" }] },
  { id: 5, assignmentId: 1, studentSid: "STU-1004", date: day(-3), answer: "Worksheet attached.", files: [{ name: "riya-algebra.pdf", size: 0, type: "", data: "" }], marks: 9, feedback: "Very neat working.", gradedAt: day(-2) },
  { id: 6, assignmentId: 2, studentSid: "STU-1006", date: day(-4), answer: "Outline on rainwater harvesting.", files: [], marks: 9, feedback: "Good structure, add references.", gradedAt: day(-3) },
  { id: 7, assignmentId: 1, studentSid: "STU-1013", date: day(-2), answer: "Attempted 12 of 15.", files: [], marks: 6.5, feedback: "Finish the remaining questions.", gradedAt: day(-1) },
];
const SEED_Q: Quiz[] = [
  { id: 1, mentorSid: "MEN-0001", title: "Linear equations quiz", subject: "Maths", standard: 10, due: day(4), status: "Active",
    questions: [
      { text: "Solve: 2x + 3 = 11", options: ["x = 3", "x = 4", "x = 5", "x = 7"], correct: 1, marks: 2 },
      { text: "If 3x = 18, then x = ?", options: ["5", "6", "9", "15"], correct: 1, marks: 2 },
      { text: "Slope of y = 5x − 2 is…", options: ["−2", "2", "5", "−5"], correct: 2, marks: 1 },
    ],
    scores: { "STU-1004": 4, "STU-1006": 5 }, attempts: { "STU-1004": { answers: [1, 1, 0], at: day(-1) }, "STU-1006": { answers: [1, 1, 2], at: day(-1) } } },
];

function read<T>(key: string, seed: T): T {
  try { const v = localStorage.getItem(key); if (v) return JSON.parse(v) as T; } catch { /* ignore */ }
  return seed;
}
// Data saved by an older version of the app may miss some fields. Fill them in so a page never crashes on old data.
const list = <T,>(v: unknown): T[] => (Array.isArray(v) ? (v.filter((x) => x && typeof x === "object") as T[]) : []);
const fixA = (v: unknown) => list<Assignment>(v).map((a) => ({ ...a, files: Array.isArray(a.files) ? a.files : [] }));
const fixS = (v: unknown) => list<Submission>(v).map((s) => ({ ...s, files: Array.isArray(s.files) ? s.files : [] }));
const fixQ = (v: unknown) => list<Quiz>(v).map((q) => ({ ...q, questions: Array.isArray(q.questions) ? q.questions : [], scores: q.scores && typeof q.scores === "object" ? q.scores : {}, attempts: q.attempts && typeof q.attempts === "object" ? q.attempts : {} }));

/** Older assignments had a "maximum marks" of their own (20, 15 …). Everything is out of 10 now, so rescale
 *  those assignments and the marks already given for them, and save the result once. */
function toTenScale(a: Assignment[], s: Submission[]): { a: Assignment[]; s: Submission[]; changed: boolean } {
  const factor = new Map<number, number>();
  const na = a.map((x) => {
    if (x.marks === MAX_MARKS || !(x.marks > 0)) return x.marks > 0 ? x : { ...x, marks: MAX_MARKS };
    factor.set(x.id, MAX_MARKS / x.marks);
    return { ...x, marks: MAX_MARKS };
  });
  const ns = s.map((x) => (x.marks !== undefined && factor.has(x.assignmentId) ? { ...x, marks: Math.round(x.marks * factor.get(x.assignmentId)! * 2) / 2 } : x));
  return { a: na, s: ns, changed: factor.size > 0 };
}
const startA = fixA(read<unknown>(K.a, SEED_A)); const startS = fixS(read<unknown>(K.s, SEED_S));
const scaled = toTenScale(startA, startS);
if (scaled.changed) { try { localStorage.setItem(K.a, JSON.stringify(scaled.a)); localStorage.setItem(K.s, JSON.stringify(scaled.s)); } catch { /* storage full – scaled in memory only */ } }
let cache: { a: Assignment[]; s: Submission[]; q: Quiz[]; l: Lecture[]; m: Session[] } = {
  a: scaled.a, s: scaled.s, q: fixQ(read<unknown>(K.q, SEED_Q)),
  l: list<Lecture>(read<unknown>(K.l, [])), m: list<Session>(read<unknown>(K.m, [])),
};
let version = 0;
const listeners = new Set<() => void>();
const subscribe = (cb: () => void) => { listeners.add(cb); return () => { listeners.delete(cb); }; };
window.addEventListener("storage", (event) => {
  if (event.key === K.a) cache = { ...cache, a: fixA(read<unknown>(K.a, SEED_A)) };
  else if (event.key === K.s) cache = { ...cache, s: fixS(read<unknown>(K.s, SEED_S)) };
  else if (event.key === K.q) cache = { ...cache, q: fixQ(read<unknown>(K.q, SEED_Q)) };
  else if (event.key === K.l) cache = { ...cache, l: list<Lecture>(read<unknown>(K.l, [])) };
  else if (event.key === K.m) cache = { ...cache, m: list<Session>(read<unknown>(K.m, [])) };
  else return;
  version++; listeners.forEach((cb) => cb());
});
/** Re-renders the component whenever mentor data changes. */
export const useMentorData = () => { useSyncExternalStore(subscribe, () => version); return cache; };

/** Saves one list. Returns an error text when browser storage is full (large attachments) and keeps the old data then. */
function save<K extends keyof typeof cache>(k: K, list: (typeof cache)[K]): string | null {
  try { localStorage.setItem(K[k], JSON.stringify(list)); } catch { return "Could not save – browser storage is full. Remove or shrink the attached files."; }
  cache = { ...cache, [k]: list };
  version++; listeners.forEach((l) => l());
  return null;
}
const nextId = (l: { id: number }[]) => Math.max(0, ...l.map((x) => x.id)) + 1;

export const MAX_FILE = 3_000_000; // bytes per attached file (kept small because it lives in browser storage)
export function readFile(file: File, limit = MAX_FILE): Promise<Attachment> {
  return new Promise((resolve, reject) => {
    if (file.size > limit) return reject(new Error(`“${file.name}” is larger than ${(limit / 1e6).toFixed(1)} MB. For big videos paste a video link instead.`));
    const r = new FileReader();
    r.onload = () => resolve({ name: file.name, size: file.size, type: file.type, data: String(r.result) });
    r.onerror = () => reject(new Error(`Could not read “${file.name}”.`));
    r.readAsDataURL(file);
  });
}

// ---------- notifications are shared by student and mentor portals (see portalNotifications.ts) ----------
const classOf = (mentorSid: string, standard: number) => getUsers().filter((u) => roleOf(u) === "student" && mentorsOf(u).includes(mentorSid) && (standard === 0 || Number(u.cls) === standard) && u.status !== "Inactive").map((u) => u.sid);

// ---------- assignments ----------
export function addAssignment(a: Omit<Assignment, "id">) {
  const id = nextId(cache.a);
  const err = save("a", [...cache.a, { ...a, id }]);
  if (!err) notify(classOf(a.mentorSid, a.standard), { title: "New assignment", message: `${a.title} (${a.subject}) – ${a.marks} marks${a.due ? `, due ${a.due}` : ""}.`, type: "Assignment", link: `/student/assignments/${id}` });
  return err;
}
export const updateAssignment = (id: number, patch: Partial<Assignment>) => save("a", cache.a.map((x) => (x.id === id ? { ...x, ...patch } : x)));
export function deleteAssignment(id: number) {
  const err = save("a", cache.a.filter((x) => x.id !== id));
  if (!err) save("s", cache.s.filter((x) => x.assignmentId !== id));
  return err;
}
// ---------- submissions ----------
/** Mentor marks a submission. Marks must be between 0 and the assignment's maximum. */
export function gradeSubmission(id: number, marks: number, feedback: string): string | null {
  const sub = cache.s.find((s) => s.id === id);
  const a = sub && cache.a.find((x) => x.id === sub.assignmentId);
  if (!sub || !a) return "Submission not found.";
  if (!Number.isFinite(marks) || marks < 0 || marks > a.marks) return `Marks must be between 0 and ${a.marks}.`;
  const err = save("s", cache.s.map((s) => (s.id === id ? { ...s, marks, feedback: feedback.trim(), gradedAt: day(0) } : s)));
  if (!err) notify([sub.studentSid], { title: "Assignment marked", message: `${a.title}: you scored ${marks} / ${a.marks}.`, type: "Submission", link: `/student/submission-details/${id}` });
  return err;
}

/** Student hands in work. Allowed again (replaces the old one) until the mentor has marked it. */
export function submitWork(assignmentId: number, studentSid: string, answer: string, files: Attachment[]): string | null {
  const a = cache.a.find((x) => x.id === assignmentId);
  if (!a) return "Assignment not found.";
  if (a.status === "Closed") return "This assignment is closed.";
  if (!answer.trim() && files.length === 0) return "Write an answer or attach a file first.";
  const old = cache.s.find((x) => x.assignmentId === assignmentId && x.studentSid === studentSid);
  if (old?.marks !== undefined) return "This work has already been marked and can no longer be changed.";
  const entry: Submission = { id: old?.id ?? nextId(cache.s), assignmentId, studentSid, date: day(0), answer: answer.trim(), files };
  const err = save("s", old ? cache.s.map((x) => (x === old ? entry : x)) : [...cache.s, entry]);
  if (!err) {
    const student = findBySid(studentSid);
    // Notify only the mentor who owns the assignment, including a real link to this submission.
    const studentLabel = student ? fullName(student) + " (" + studentSid + ")" : studentSid;
    const changed = !old || old.answer !== entry.answer || JSON.stringify(old.files) !== JSON.stringify(entry.files);
    if (changed) notify([a.mentorSid], {
      title: old ? "Assignment submission updated" : "New assignment submission",
      message: `${studentLabel} submitted “${a.title}”${files.length ? ` with ${files.length} file${files.length === 1 ? "" : "s"}` : ""}.`,
      type: "Submission", link: `/mentor?tab=review&submission=${entry.id}`,
    });
  }
  return err;
}
export const clearGrade = (id: number) => save("s", cache.s.map((s) => (s.id === id ? { ...s, marks: undefined, feedback: undefined, gradedAt: undefined } : s)));
// ---------- lectures & study material ----------
export const MAX_RESOURCE_FILE = 2_000_000; // bytes – browser storage is small; use a video URL for big videos
const isUrl = (u: string) => /^https?:\/\/\S+\.\S+/i.test(u.trim());
function checkLecture(x: Omit<Lecture, "id" | "updatedAt">): string | null {
  if (!x.title.trim()) return "Enter a title.";
  if (!x.subject.trim()) return "Enter the subject.";
  if (!x.description.trim()) return "Enter a short description.";
  if (!STANDARDS.includes(x.standard)) return "Choose a class (Standard 6 to 11).";
  if (x.type === "video" && !x.file && !(x.videoUrl && isUrl(x.videoUrl))) return "Add a video: paste a link starting with http:// or https://, or upload a video file.";
  if (x.type === "notes" && !x.file && !x.content?.trim()) return "Upload the notes file (PDF or document).";
  return null;
}
export function addLecture(x: Omit<Lecture, "id" | "updatedAt">): string | null {
  const err = checkLecture(x); if (err) return err;
  const e = save("l", [...cache.l, { ...x, id: nextId(cache.l), updatedAt: day(0) }]);
  if (!e && x.status === "Published") announceLecture(x);
  return e;
}
export function updateLecture(id: number, x: Omit<Lecture, "id" | "updatedAt">): string | null {
  const err = checkLecture(x); if (err) return err;
  const old = cache.l.find((l) => l.id === id);
  const e = save("l", cache.l.map((l) => (l.id === id ? { ...x, id, updatedAt: day(0) } : l)));
  if (!e && x.status === "Published" && old?.status !== "Published") announceLecture(x);
  return e;
}
export const setLectureStatus = (id: number, status: Lecture["status"]) => {
  const old = cache.l.find((l) => l.id === id);
  const e = save("l", cache.l.map((l) => (l.id === id ? { ...l, status, updatedAt: day(0) } : l)));
  if (!e && old && status === "Published" && old.status !== "Published") announceLecture(old);
  return e;
};
export const deleteLecture = (id: number) => save("l", cache.l.filter((l) => l.id !== id));
function announceLecture(x: Pick<Lecture, "mentorSid" | "standard" | "title" | "subject" | "type">) {
  notify(classOf(x.mentorSid, x.standard), { title: x.type === "video" ? "New video lecture" : "New study material", message: `${x.title} (${x.subject})`, type: "Resource", link: "/student/lectures" });
}
/** Turns a pasted video link into something the page can play: an embeddable address, a direct video file, or just a link. */
export function videoSource(url: string): { kind: "embed" | "file" | "link"; src: string } {
  const u = url.trim();
  const yt = u.match(/(?:youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/)|youtu\.be\/)([\w-]{11})/i);
  if (yt) return { kind: "embed", src: `https://www.youtube.com/embed/${yt[1]}` };
  const vm = u.match(/vimeo\.com\/(?:video\/)?(\d+)/i);
  if (vm) return { kind: "embed", src: `https://player.vimeo.com/video/${vm[1]}` };
  if (/\.(mp4|webm|ogg)(\?.*)?$/i.test(u)) return { kind: "file", src: u };
  return { kind: "link", src: u };
}

// ---------- mentoring sessions ----------
export function addSession(x: Omit<Session, "id">): string | null {
  const err = checkSession(x);
  if (err) return err;
  const id = nextId(cache.m);
  const e = save("m", [...cache.m, { ...x, id }]);
  if (!e) notify(classOf(x.mentorSid, x.audience), { title: "Mentoring session scheduled", message: `${x.title} on ${x.date} at ${x.time}.`, type: "Session", link: "/student" });
  return e;
}
export const deleteSession = (id: number) => save("m", cache.m.filter((s) => s.id !== id));
function checkSession(x: Omit<Session, "id">): string | null {
  if (!x.title.trim()) return "Give the session a title.";
  if (!x.date || !x.time) return "Choose a date and a time.";
  if (!isUpcoming(x)) return "The session must be in the future.";
  if (x.link && !/^https?:\/\/\S+\.\S+/i.test(x.link.trim())) return "The meeting link must start with http:// or https://";
  return null;
}

// ---------- quizzes ----------
export function addQuiz(q: Omit<Quiz, "id" | "scores" | "attempts">) {
  const id = nextId(cache.q);
  const err = save("q", [...cache.q, { ...q, id, scores: {}, attempts: {} }]);
  if (!err) notify(classOf(q.mentorSid, q.standard), { title: "New quiz", message: `${q.title} (${q.subject}) – ${q.questions.reduce((n, x) => n + x.marks, 0)} marks${q.due ? `, due ${q.due}` : ""}.`, type: "Quiz", link: "/student/quizzes" });
  return err;
}
/** Student takes a quiz: one attempt only, scored straight away against the answer key. */
export function attemptQuiz(quizId: number, studentSid: string, answers: number[]): string | null {
  const q = cache.q.find((x) => x.id === quizId);
  if (!q) return "Quiz not found.";
  if (q.status === "Closed") return "This quiz is closed.";
  if (q.attempts?.[studentSid] || q.scores[studentSid] !== undefined) return "You have already attempted this quiz.";
  if (answers.length !== q.questions.length || answers.some((a) => a < 0)) return "Answer every question before submitting.";
  const score = q.questions.reduce((n, x, i) => n + (answers[i] === x.correct ? x.marks : 0), 0);
  return updateQuiz(quizId, { attempts: { ...q.attempts, [studentSid]: { answers, at: day(0) } }, scores: { ...q.scores, [studentSid]: score } });
}
export const updateQuiz = (id: number, patch: Partial<Quiz>) => save("q", cache.q.map((x) => (x.id === id ? { ...x, ...patch } : x)));
export const deleteQuiz = (id: number) => save("q", cache.q.filter((x) => x.id !== id));
export function setQuizScore(id: number, sid: string, marks: number | null): string | null {
  const q = cache.q.find((x) => x.id === id);
  if (!q) return "Quiz not found.";
  const scores = { ...q.scores };
  if (marks === null) delete scores[sid];
  else {
    if (!Number.isFinite(marks) || marks < 0 || marks > quizTotal(q)) return `Marks must be between 0 and ${quizTotal(q)}.`;
    scores[sid] = marks;
  }
  return updateQuiz(id, { scores });
}

// ---------- progress ----------
export type Progress = {
  completion: number;                // old admin-entered course completion (kept only for old data, no longer used)
  asgEarned: number; asgPossible: number; asgGraded: number; asgTotal: number; asgPending: number;
  quizEarned: number; quizPossible: number; quizDone: number; quizTotal: number;
  marksPct: number | null;           // average score of everything marked, as a percentage (a score of 10/10 = 100%)
  avgScore: number | null;           // the same average, out of 10
  overall: number;                   // progress = marksPct (0 until something is marked)
};

/**
 * Progress is decided by the scores the mentors / evaluators award.
 * Every marked assignment counts as a score out of 10, and every scored quiz is scaled to a score out of 10 too.
 * Progress % = average of those scores x 10. Until something is marked, progress is 0.
 * A student can have several mentors, so work from all of their mentors is counted.
 */
export function progressOf(s: User, data = cache): Progress {
  const std = Number(s.cls);
  const mine = mentorsOf(s);
  const asg = data.a.filter((a) => a.standard === std && mine.includes(a.mentorSid));
  const subs = data.s.filter((x) => x.studentSid === s.sid && asg.some((a) => a.id === x.assignmentId));
  const graded = subs.filter((x) => x.marks !== undefined);
  const asgEarned = graded.reduce((n, x) => n + (x.marks ?? 0), 0);
  const asgPossible = graded.reduce((n, x) => n + (asg.find((a) => a.id === x.assignmentId)?.marks ?? MAX_MARKS), 0);
  const quizzes = data.q.filter((q) => q.standard === std && mine.includes(q.mentorSid));
  const done = quizzes.filter((q) => q.scores[s.sid] !== undefined);
  const quizEarned = done.reduce((n, q) => n + q.scores[s.sid], 0);
  const quizPossible = done.reduce((n, q) => n + quizTotal(q), 0);
  // every marked item as a score out of 10
  const scores = [
    ...graded.map((x) => ((x.marks ?? 0) / (asg.find((a) => a.id === x.assignmentId)?.marks || MAX_MARKS)) * MAX_MARKS),
    ...done.filter((q) => quizTotal(q) > 0).map((q) => (q.scores[s.sid] / quizTotal(q)) * MAX_MARKS),
  ];
  const avgScore = scores.length ? Math.round((scores.reduce((a, b) => a + b, 0) / scores.length) * 10) / 10 : null;
  const marksPct = avgScore === null ? null : Math.min(100, Math.round((avgScore / MAX_MARKS) * 100));
  return {
    completion: s.progress ?? 0, asgEarned, asgPossible, asgGraded: graded.length, asgTotal: asg.length, asgPending: subs.length - graded.length,
    quizEarned, quizPossible, quizDone: done.length, quizTotal: quizzes.length,
    marksPct, avgScore, overall: marksPct ?? 0,
  };
}

export const studentsOfMentor = (mentorSid: string) => getUsers().filter((u) => roleOf(u) === "student" && mentorsOf(u).includes(mentorSid));
