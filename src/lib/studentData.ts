// Per-student storage for the student pages: My Doubts (queries) and scholarship applications.
//
// Each student's data lives under its own browser key ("vvm_queries:STU-0007"), so one student never reads another's list.
// The old shared keys ("vvm_queries", "vvm_scholarships") are never deleted or edited – see migrateStudentData().
//
// NOTE: this is browser localStorage. The separation is a display rule, not security: anyone using this browser can open
// the developer tools and read every key. A backend must enforce it for real.
import { getCurrentUser, getUsers, roleOf, mentorsOf, fullName, type User } from "./store";
import { notify } from "./portalNotifications";

/** The built-in demo student. The sample doubts in this project belong to this account only. */
export const SAMPLE_SID = "STU-0001";
export const isSampleStudent = (u: User | null | undefined) => !!u && u.sid.trim().toUpperCase() === SAMPLE_SID;

const sidKey = (sid: string) => sid.trim().toUpperCase();
const ownerKey = (user: User) => user.studentKey || sidKey(user.sid);
export function scopedKey(base: string, user: User | null = getCurrentUser()): string {
  return user ? `${base}:${ownerKey(user)}` : `${base}:anonymous`;
}

// ---------- safe storage helpers (a damaged or full browser store must never crash a page) ----------
const parse = (raw: string | null): unknown => { try { return raw ? JSON.parse(raw) : null; } catch { return null; } };
export function loadScoped<T>(base: string, fallback: T): T {
  try { const v = parse(localStorage.getItem(scopedKey(base))); return v === null ? fallback : (v as T); } catch { return fallback; }
}
export function saveScoped(base: string, value: unknown): boolean {
  try { localStorage.setItem(scopedKey(base), JSON.stringify(value)); return true; } catch { return false; }
}
const STORAGE_FULL = "Could not save – browser storage is full or blocked.";

// ---------- queries (My Doubts) ----------
export type QueryRecord = { id: string; title: string; subject: string; description: string; status: "Pending" | "Answered"; date: string; response?: string; respondedOn?: string };

/** Demo content for the demo student only. */
export const SAMPLE_QUERIES: QueryRecord[] = [
  // These demo records intentionally remain Pending until an actual response is stored.
  { id: "QRY-1024", title: "Doubt regarding Arrays", subject: "Data Structures", description: "I am confused about the two pointer approach.", status: "Pending", date: "28 Sep 2026" },
  { id: "QRY-1025", title: "SQL JOIN confusion", subject: "Database Management", description: "I am confused about the difference between INNER JOIN and LEFT JOIN.", status: "Pending", date: "30 Sep 2026" },
  { id: "QRY-1026", title: "Java Exception Handling", subject: "Java Programming", description: "I need help understanding checked and unchecked exceptions.", status: "Pending", date: "29 Sep 2026" },
];

const isQuery = (q: unknown): q is QueryRecord =>
  !!q && typeof q === "object" && typeof (q as QueryRecord).id === "string" && typeof (q as QueryRecord).title === "string";

/** Only the logged-in student's own queries (newest last). */
export function myQueries(user: User | null = getCurrentUser()): QueryRecord[] {
  if (!user) return [];
  try {
    const saved = parse(localStorage.getItem(scopedKey("vvm_queries", user)));
    if (Array.isArray(saved)) return saved.filter(isQuery).map((q) => {
      // Status is derived from persisted evidence: an unanswered query must never appear answered.
      const hasResponse = typeof q.response === "string" && q.response.trim().length > 0;
      return { ...q, status: hasResponse ? "Answered" : "Pending" };
    });
  } catch { /* fall through */ }
  return isSampleStudent(user) ? SAMPLE_QUERIES : [];
}
export const myQuery = (id?: string) => myQueries().find((q) => q.id === id) ?? null;

export function addQuery(q: { title: string; subject: string; description: string }): string | null {
  const user = getCurrentUser();
  if (!user || user.role && user.role !== "student") return "Please log in with a student account.";
  const title = q.title.trim(), subject = q.subject.trim(), description = q.description.trim();
  if (!title || !subject || !description) return "Enter a title, subject and description before submitting.";
  if (title.length > 120 || subject.length > 80 || description.length > 5000) return "Query title, subject or description exceeds the allowed length.";
  const mine = myQueries(user);
  // next number = highest existing number + 1 (counting the list length can repeat an ID)
  // Include time plus a random suffix so IDs do not collide between different student accounts.
  const id = `QRY-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
  const rec: QueryRecord = {
    id, title, subject, description, status: "Pending",
    date: new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }),
  };
  if (!saveScoped("vvm_queries", [...mine, rec])) return STORAGE_FULL;
  const assigned = getUsers().filter((m) => roleOf(m) === "mentor" && m.status !== "Inactive" && mentorsOf(user).includes(m.sid)).map((m) => m.sid);
  notify(assigned, { title: "New student query", message: `${fullName(user)} (${user.sid}) asked: ${title} (${subject}).`, type: "Query", link: `/mentor?tab=queries&query=${encodeURIComponent(id)}` });
  return null;
}


/** Store a mentor's real reply against a student's query. Browser-local only; not an authorization boundary. */
/** Mentor inbox: reads queries for registered students using their stable key, with a legacy SID fallback. */
export type MentorQueryRecord = QueryRecord & { studentKey: string; studentSid: string; studentName: string; studentEmail: string };
export function queriesForMentor(): MentorQueryRecord[] {
  try {
    const mentor = getCurrentUser();
    if (!mentor || roleOf(mentor) !== "mentor") return [];
    return getUsers().filter((u) => roleOf(u) === "student" && mentorsOf(u).includes(mentor.sid)).flatMap((u) => {
      const stable = u.studentKey || sidKey(u.sid);
      const primary = parse(localStorage.getItem(`vvm_queries:${stable}`));
      const legacy = parse(localStorage.getItem(`vvm_queries:${sidKey(u.sid)}`));
      const records = Array.isArray(primary) ? primary : Array.isArray(legacy) ? legacy : [];
      return records.filter(isQuery).map((q) => ({
        ...q,
        status: typeof q.response === "string" && q.response.trim() ? "Answered" as const : "Pending" as const,
        studentKey: stable,
        studentSid: u.sid,
        studentName: `${u.first} ${u.last}`.trim(),
        studentEmail: u.email,
      }));
    }).sort((a, b) => b.date.localeCompare(a.date));
  } catch { return []; }
}

export function respondToStudentQuery(studentKey: string, queryId: string, response: string): string | null {
  const answer = response.trim();
  const mentor = getCurrentUser();
  const student = getUsers().find((u) => roleOf(u) === "student" && ownerKey(u) === studentKey);
  if (!mentor || roleOf(mentor) !== "mentor" || !student || !mentorsOf(student).includes(mentor.sid)) return "This query is not assigned to your mentor account.";
  if (!studentKey.trim() || !queryId.trim() || !answer) return "A student and non-empty response are required.";
  if (answer.length > 5000) return "Response exceeds the 5000 character limit.";
  try {
    const key = `vvm_queries:${studentKey}`;
    const saved = parse(localStorage.getItem(key));
    if (!Array.isArray(saved)) return "Student query record not found.";
    const index = saved.findIndex((q) => isQuery(q) && q.id === queryId);
    if (index < 0) return "Query not found for this student.";
    const next = [...saved];
    next[index] = { ...next[index], response: answer, respondedOn: new Date().toISOString(), status: "Answered" };
    localStorage.setItem(key, JSON.stringify(next));
    notify([student.sid], { title: "Mentor replied to your query", message: `Your mentor responded to “${next[index].title}”.`, type: "Query", link: `/student/query-details/${encodeURIComponent(queryId)}` });
    return null;
  } catch { return STORAGE_FULL; }
}

// ---------- scholarship applications ----------
/** There is no review / approval step in the project, so "Applied" is the only status. */
export type Application = { title: string; appliedOn: string; status: string };
export function myApplications(): Application[] {
  const saved = loadScoped<unknown>("vvm_scholarships", []);
  if (!Array.isArray(saved)) return [];
  return saved.flatMap((a): Application[] => {
    if (typeof a === "string") return [{ title: a, appliedOn: "", status: "Applied" }]; // older format: just the title
    if (a && typeof a === "object" && typeof (a as Application).title === "string") {
      const item = a as Partial<Application>;
      // Preserve a real status if a compatible reviewer workflow has written one; never invent a decision.
      const status = typeof item.status === "string" && item.status.trim() ? item.status : "Applied";
      return [{ title: (a as Application).title, appliedOn: typeof item.appliedOn === "string" ? item.appliedOn : "", status }];
    }
    return [];
  });
}
/** Admin review integration for the existing scholarship applications. Decisions are stored on the student's own record. */
export type ReviewableApplication = Application & { studentKey: string; studentSid: string; studentName: string; studentEmail: string };
export function applicationsForAdmin(): ReviewableApplication[] {
  try {
    const mentor = getCurrentUser();
    if (!mentor || roleOf(mentor) !== "mentor") return [];
    return getUsers().filter((u) => roleOf(u) === "student" && mentorsOf(u).includes(mentor.sid)).flatMap((u) => {
      const key = ownerKey(u);
      const raw = parse(localStorage.getItem(`vvm_scholarships:${key}`));
      if (!Array.isArray(raw)) return [];
      return raw.flatMap((item): ReviewableApplication[] => {
        const title = typeof item === "string" ? item : item && typeof item.title === "string" ? item.title : "";
        if (!title) return [];
        const rec = typeof item === "object" && item ? item as Partial<Application> : {};
        return [{ title, appliedOn: typeof rec.appliedOn === "string" ? rec.appliedOn : "", status: typeof rec.status === "string" && rec.status.trim() ? rec.status : "Applied", studentKey: key, studentSid: u.sid, studentName: `${u.first} ${u.last}`.trim(), studentEmail: u.email }];
      });
    });
  } catch { return []; }
}
export function reviewScholarshipApplication(studentKey: string, title: string, status: "Approved" | "Rejected"): string | null {
  if (!studentKey.trim() || !title.trim()) return "Student and scholarship are required.";
  try {
    const key = `vvm_scholarships:${studentKey}`;
    const saved = parse(localStorage.getItem(key));
    if (!Array.isArray(saved)) return "Application not found.";
    let found = false;
    const next = saved.map((item) => {
      if ((typeof item === "string" ? item : item && typeof item.title === "string" ? item.title : "") !== title) return item;
      found = true;
      return typeof item === "string" ? { title: item, appliedOn: "", status } : { ...item, status };
    });
    if (!found) return "Application not found.";
    localStorage.setItem(key, JSON.stringify(next));
    return null;
  } catch { return STORAGE_FULL; }
}

export function applyScholarship(title: string): string | null {
  const user = getCurrentUser();
  if (!user || user.role && user.role !== "student") return "Please log in with a student account.";
  title = title.trim();
  if (!title || title.length > 160) return "Select a valid scholarship.";
  const mine = myApplications();
  if (mine.some((a) => a.title === title)) return null; // already applied
  const rec: Application = { title, appliedOn: new Date().toISOString().slice(0, 10), status: "Applied" };
  return saveScoped("vvm_scholarships", [...mine, rec]) ? null : STORAGE_FULL;
}

// ---------- one-time, non-destructive migration of data saved by older versions ----------
// * Shared "vvm_queries" (original project)      -> records WITHOUT an owner go to the demo student (they were demo data);
//                                                   records WITH a studentSid (earlier build) go to that student.
// * "vvm_scholarship_applications_v2" (earlier build) -> each student's own list.
// * Shared "vvm_scholarships" (original project) -> demo student.
// Nothing is deleted: the old keys stay exactly as they were. Records already present for a student are never duplicated.
const MIGRATED = "vb_student_data_migrated_v5";
function migrateStudentData() {
  try {
    if (localStorage.getItem(MIGRATED)) return;
    const ownKey = (base: string, sid: string) => {
      const user = (JSON.parse(localStorage.getItem("sm_users") || "[]") as User[]).find((u) => sidKey(u.sid) === sidKey(sid) || u.studentKey === sid);
      return `${base}:${user?.studentKey || sidKey(sid)}`;
    };
    const put = (base: string, sid: string, items: unknown[], same: (a: unknown, b: unknown) => boolean) => {
      const existing = parse(localStorage.getItem(ownKey(base, sid)));
      const have = Array.isArray(existing) ? existing : [];
      const add = items.filter((it) => !have.some((h) => same(h, it)));
      if (add.length || !Array.isArray(existing)) localStorage.setItem(ownKey(base, sid), JSON.stringify([...have, ...add]));
    };
    // Upgrade previously SID-scoped records to the immutable internal key. Keep legacy keys untouched.
    for (const user of (JSON.parse(localStorage.getItem("sm_users") || "[]") as User[])) {
      if (user && user.role !== "mentor" && user.role !== "admin" && user.sid && user.studentKey) {
        for (const base of ["vvm_queries", "vvm_scholarships"]) {
          const legacy = parse(localStorage.getItem(`${base}:${sidKey(user.sid)}`));
          if (Array.isArray(legacy)) {
            const target = `${base}:${ownerKey(user)}`;
            const existing = parse(localStorage.getItem(target));
            const have = Array.isArray(existing) ? existing : [];
            const add = legacy.filter((it) => !have.some((h) => JSON.stringify(h) === JSON.stringify(it)));
            if (add.length || !Array.isArray(existing)) localStorage.setItem(target, JSON.stringify([...have, ...add]));
          }
        }
      }
    }
    const sameQuery = (a: unknown, b: unknown) => (a as QueryRecord).id === (b as QueryRecord).id;
    const titleOf = (x: unknown) => (typeof x === "string" ? x : (x as Application)?.title);
    const sameApp = (a: unknown, b: unknown) => titleOf(a) === titleOf(b);

    const shared = parse(localStorage.getItem("vvm_queries"));
    if (Array.isArray(shared)) {
      const byOwner = new Map<string, QueryRecord[]>();
      for (const r of shared.filter(isQuery)) {
        const { studentSid, ...rec } = r as QueryRecord & { studentSid?: string };
        const owner = typeof studentSid === "string" && studentSid ? studentSid : SAMPLE_SID;
        byOwner.set(sidKey(owner), [...(byOwner.get(sidKey(owner)) ?? []), rec]);
      }
      byOwner.forEach((list, sid) => put("vvm_queries", sid, list, sameQuery));
    }
    const apps = parse(localStorage.getItem("vvm_scholarship_applications_v2"));
    if (apps && typeof apps === "object" && !Array.isArray(apps))
      Object.entries(apps as Record<string, unknown>).forEach(([sid, list]) => Array.isArray(list) && put("vvm_scholarships", sid, list, sameApp));
    const oldApps = parse(localStorage.getItem("vvm_scholarships"));
    if (Array.isArray(oldApps)) put("vvm_scholarships", SAMPLE_SID, oldApps, sameApp);
    localStorage.setItem(MIGRATED, "1");
  } catch { /* storage blocked or full – nothing is changed, the pages simply start empty */ }
}
migrateStudentData();
