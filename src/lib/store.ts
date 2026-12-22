// Single source of truth for accounts, login and profile data (saved in the browser's localStorage).
// Replace the functions below with real API calls when the backend is ready – the pages only use these.
import { useSyncExternalStore } from "react";
import { notifyAdmin } from "./adminNotes";
import { notify } from "./portalNotifications";
import { checkLegacyPassword, checkPassword, isLegacyRecord, makePasswordRecord } from "./password";
import { STATES } from "./regions";

export type Role = "student" | "mentor" | "admin";
export type Status = "Active" | "Inactive";

export type User = {
  role?: Role; // old accounts have no role, they are students
  first: string; last: string; email: string; sid: string;
  /** Immutable internal key; displayed Student/Staff IDs may change without orphaning student data. */
  studentKey?: string;
  school: string; cls: string; sec: string;
  /** Plain password – only ever passed IN (register / admin forms). It is never saved: it is turned into pwHash/pwSalt first. */
  pw?: string;
  pwHash?: string; pwSalt?: string; pwIter?: number;
  // set by the admin
  status?: Status;     // Inactive accounts cannot log in
  mentorSids?: string[]; // students: IDs of ALL their mentors (many students <-> many mentors)
  mentorSid?: string;  // old single-mentor field, still read for accounts saved by older versions
  progress?: number;   // old field, no longer used: progress now comes from the marks mentors award
  expertise?: string;  // mentors: subject / area
  education?: string;  // mentors: highest education / degree, e.g. "M.Sc. Mathematics"
  institute?: string;  // mentors: university / college of that degree
  // profile details the user can edit themselves
  photo?: string;      // profile picture (small image saved as a data URL)
  phone?: string; dob?: string; gender?: string;
  address?: string; city?: string; district?: string; state?: string;
  guardian?: string; guardianPhone?: string; bio?: string;
  // leaderboard (students): region + points earned in each category
  region?: string;        // students: Prant (region) inside the state
  frontRegion?: string;   // students: Front Region, where applicable
  studentCategory?: string; // students: Zonal Winner / National Participant / National Winner (self-reported)
  pts?: Points;
};

export type Points = { assignments: number; achievements: number; participation: number; academics: number; mentor: number };

const USERS = "sm_users";
const SESSION = "sm_session";
const SEEDED = "vb_seeded_v2";
const MIGRATED = "vb_student_migrated_v5"; // set once the student-record upgrade below has run
const BACKUP = "sm_users_backup_before_v4"; // untouched copy of the old accounts (without passwords)

// ---------- low level storage ----------
function read<T>(key: string, fallback: T): T {
  try {
    const v = localStorage.getItem(key);
    return v ? (JSON.parse(v) as T) : fallback;
  } catch {
    return fallback;
  }
}
function write(key: string, value: unknown): boolean {
  try { localStorage.setItem(key, JSON.stringify(value)); return true; } catch { return false; }
}

// ---------- tiny change notifier so every component re-renders after an update ----------
const listeners = new Set<() => void>();
let version = 0;
const emit = () => { version++; listeners.forEach((l) => l()); };
const subscribe = (cb: () => void) => {
  listeners.add(cb);
  window.addEventListener("storage", emit); // changes made in other browser tabs
  return () => { listeners.delete(cb); window.removeEventListener("storage", emit); };
};
/** Call once at the top of a component that shows user data; it re-renders whenever the data changes. */
export const useStore = () => useSyncExternalStore(subscribe, () => version);

// ---------- helpers ----------
export const roleOf = (u: User): Role => u.role ?? "student";
export const fullName = (u: Pick<User, "first" | "last">) => `${u.first} ${u.last}`.trim();
export const initials = (u: Pick<User, "first" | "last">) =>
  `${u.first.replace(/^Dr\.?\s*/i, "").charAt(0)}${u.last.charAt(0)}`.toUpperCase();
export const homePathFor = (role: Role) => (role === "admin" ? "/admin" : role === "mentor" ? "/mentor" : "/student");
const same = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();

/** Replaces a plain `pw` with a salted hash so no password is ever written to storage. */
function hashed(u: User): User {
  if (u.pw === undefined) return u;
  const { pw, ...rest } = u;
  return { ...rest, ...makePasswordRecord(pw) };
}

/** True when `pw` is this account's password (current PBKDF2 format, or the older SHA-256 format from the earlier build). */
const passwordMatches = (u: User, pw: string) => (isLegacyRecord(u) ? checkLegacyPassword(pw, u) : checkPassword(pw, u));

export const getUsers = () => read<User[]>(USERS, []);
export const getSession = () => read<string | null>(SESSION, null);
export const getCurrentUser = () => { const s = getSession(); return s ? getUsers().find((u) => same(u.email, s)) ?? null : null; };
/** Every mentor ID a student is linked to (also reads the old single `mentorSid`). */
export const mentorsOf = (u: Pick<User, "mentorSid" | "mentorSids"> | null | undefined): string[] => (u ? u.mentorSids ?? (u.mentorSid ? [u.mentorSid] : []) : []);
export const studentsOf = (mentorSid: string) => getUsers().filter((u) => roleOf(u) === "student" && mentorsOf(u).includes(mentorSid));
export const findBySid = (sid?: string) => (sid ? getUsers().find((u) => same(u.sid, sid)) ?? null : null);
/** Names of all mentors of a student, e.g. "Priya Deshmukh, Dr. Rahul Sharma". */
export const mentorNames = (u: Pick<User, "mentorSid" | "mentorSids"> | null | undefined) => mentorsOf(u).map((sid) => findBySid(sid)).filter((m): m is User => !!m).map(fullName);

// ---------- sample data (first run only) ----------
const P = (assignments: number, achievements: number, participation: number, academics: number, mentor: number): Points => ({ assignments, achievements, participation, academics, mentor });
const base = { pw: "demo1234", status: "Active" as Status };
const SEED: User[] = [
  { ...base, role: "admin", first: "Admin", last: "User", email: "admin@school.edu", sid: "ADM-0001", school: "—", cls: "—", sec: "—" },
  { ...base, role: "mentor", first: "Priya", last: "Deshmukh", email: "mentor@school.edu", sid: "MEN-0001", school: "—", cls: "—", sec: "—", expertise: "Mathematics", city: "Nagpur", state: "Maharashtra", region: "Vidarbha", education: "M.Sc. Mathematics", institute: "RTM Nagpur University" },
  { ...base, role: "mentor", first: "Dr. Rahul", last: "Sharma", email: "rahul.mentor@vvm.org", sid: "MEN-2001", school: "—", cls: "—", sec: "—", expertise: "Data Structures & Java" },
  { ...base, role: "mentor", first: "Dr. Neha", last: "Joshi", email: "neha.mentor@vvm.org", sid: "MEN-2002", school: "—", cls: "—", sec: "—", expertise: "Database Management" },
  { ...base, role: "mentor", first: "Dr. Amit", last: "Patel", email: "amit.mentor@vvm.org", sid: "MEN-2003", school: "—", cls: "—", sec: "—", expertise: "Operating Systems" },
  { ...base, role: "mentor", first: "Dr. Priya", last: "Mehta", email: "priya.mentor@vvm.org", sid: "MEN-2004", school: "—", cls: "—", sec: "—", expertise: "Computer Networks", status: "Inactive" },
  { ...base, role: "student", first: "Aarav", last: "Sharma", email: "demo@school.edu", sid: "STU-0001", school: "Nagpur Public School", cls: "10", sec: "A", mentorSids: ["MEN-0001", "MEN-2001"], progress: 72, region: "Maharashtra", pts: P(210, 90, 70, 150, 120) },
  { ...base, role: "student", first: "Amisha", last: "Agarwal", email: "amisha@student.edu", sid: "STU-1001", school: "Nagpur Public School", cls: "10", sec: "B", mentorSids: ["MEN-2001"], progress: 82, region: "Maharashtra", pts: P(240, 110, 80, 170, 140) },
  { ...base, role: "student", first: "Priya", last: "Sharma", email: "priya@student.edu", sid: "STU-1002", school: "Delhi Model School", cls: "9", sec: "A", mentorSids: ["MEN-2002"], progress: 76, region: "Delhi", pts: P(220, 70, 75, 160, 130) },
  { ...base, role: "student", first: "Ananya", last: "Verma", email: "ananya@student.edu", sid: "STU-1003", school: "St. Xavier's High School", cls: "9", sec: "B", mentorSids: ["MEN-2003"], progress: 54, status: "Inactive", region: "Delhi", pts: P(120, 30, 40, 90, 60) },
  { ...base, role: "student", first: "Riya", last: "Patil", email: "riya@school.edu", sid: "STU-1004", school: "Nagpur Public School", cls: "10", sec: "B", mentorSids: ["MEN-0001"], progress: 85, region: "Maharashtra", pts: P(250, 120, 85, 175, 150) },
  { ...base, role: "student", first: "Kabir", last: "Singh", email: "kabir@school.edu", sid: "STU-1005", school: "Delhi Model School", cls: "9", sec: "A", mentorSids: ["MEN-0001"], progress: 54, region: "Delhi", pts: P(140, 40, 55, 100, 70) },
  { ...base, role: "student", first: "Meera", last: "Joshi", email: "meera@school.edu", sid: "STU-1006", school: "Nagpur Public School", cls: "10", sec: "A", mentorSids: ["MEN-0001", "MEN-2002"], progress: 91, region: "Maharashtra", pts: P(270, 130, 90, 190, 160) },
  { ...base, role: "student", first: "Ishaan", last: "Mehta", email: "ishaan@school.edu", sid: "STU-1007", school: "Sardar Patel Vidyalaya", cls: "10", sec: "A", mentorSids: ["MEN-2001", "MEN-0001"], progress: 88, region: "Gujarat", pts: P(260, 100, 80, 185, 145) },
  { ...base, role: "student", first: "Diya", last: "Nair", email: "diya@school.edu", sid: "STU-1008", school: "Bangalore Science Academy", cls: "9", sec: "B", mentorSids: ["MEN-2002"], progress: 79, region: "Karnataka", pts: P(225, 95, 70, 165, 125) },
  { ...base, role: "student", first: "Vihaan", last: "Reddy", email: "vihaan@school.edu", sid: "STU-1009", school: "Bangalore Science Academy", cls: "10", sec: "A", mentorSids: ["MEN-2003"], progress: 93, region: "Karnataka", pts: P(280, 140, 95, 195, 165) },
  { ...base, role: "student", first: "Saanvi", last: "Gupta", email: "saanvi@school.edu", sid: "STU-1010", school: "Lucknow Public School", cls: "9", sec: "A", mentorSids: ["MEN-2001"], progress: 70, region: "Uttar Pradesh", pts: P(190, 60, 65, 140, 105) },
  { ...base, role: "student", first: "Arjun", last: "Kulkarni", email: "arjun@school.edu", sid: "STU-1011", school: "Pune Vidya Mandir", cls: "10", sec: "B", mentorSids: ["MEN-2002"], progress: 84, region: "Maharashtra", pts: P(235, 105, 78, 172, 138) },
  { ...base, role: "student", first: "Tara", last: "Iyer", email: "tara@school.edu", sid: "STU-1012", school: "Sardar Patel Vidyalaya", cls: "9", sec: "A", mentorSids: ["MEN-2003"], progress: 66, region: "Gujarat", pts: P(170, 55, 60, 125, 95) },
  { ...base, role: "student", first: "Rohan", last: "Yadav", email: "rohan@school.edu", sid: "STU-1013", school: "Lucknow Public School", cls: "10", sec: "B", mentorSids: ["MEN-0001"], progress: 74, region: "Uttar Pradesh", pts: P(205, 85, 72, 150, 115) },
];
function seed() {
  if (read<boolean>(SEEDED, false)) return;
  const users = getUsers();
  const missing = SEED.filter((s) => !users.some((u) => same(u.email, s.email) || same(u.sid, s.sid)));
  // accounts made earlier (e.g. the old demo logins) keep their data, just get a role / status filled in
  const merged = users.map((u) => { const s = SEED.find((x) => same(x.email, u.email)); return s ? { ...s, ...u, role: u.role ?? s.role } : u; });
  write(USERS, [...merged, ...missing]);
  write(SEEDED, true);
}
backupUsers(); // must run before seed(), which can already change accounts
seed();

// Accounts saved by an older version may have no "role". If one of them is a sample mentor / admin account,
// give it that role, so it opens the right portal (this also fixes normal password login for those accounts).
(function healSampleRoles() {
  const users = getUsers();
  let changed = false;
  const fixed = users.map((u) => {
    if (u.role !== undefined) return u;
    const s = SEED.find((x) => x.role !== "student" && same(x.email, u.email));
    if (!s) return u;
    changed = true;
    return { ...s, ...u, role: s.role };
  });
  if (changed) write(USERS, fixed);
})();

/** Turns passwords saved as plain text by older versions of this project into salted hashes (runs once per old account). */
function migratePasswords() {
  const users = getUsers();
  if (!users.some((u) => u.pw !== undefined)) return;
  // an account that already has a hash only needs the stray plain value removed, never re-hashed
  write(USERS, users.map((u) => (u.pwHash ? (({ pw: _pw, ...rest }) => rest)(u) : hashed(u))));
}
migratePasswords();

// ---------- one-time safe upgrade of student records saved by older versions ----------
/** Copy of the old accounts (WITHOUT passwords) taken before anything is changed, so nothing can be lost. */
function backupUsers() {
  try {
    if (localStorage.getItem(MIGRATED) || localStorage.getItem(BACKUP)) return;
    const users = getUsers();
    if (users.length) write(BACKUP, users.map(({ pw: _pw, pwHash: _h, pwSalt: _s, pwIter: _i, ...rest }) => { void _pw; void _h; void _s; void _i; return rest; }));
  } catch { /* storage blocked */ }
}
function migrateStudentFields() {
  if (read<boolean>(MIGRATED, false)) return;
  const next = getUsers().map((u) => {
    if (roleOf(u) !== "student") return u;
    let v = { ...u, studentKey: u.studentKey || createStableStudentKey() } as User & { category?: string };
    // 1. an earlier build called the category field `category`; this project calls it `studentCategory`
    if (v.category !== undefined) { const { category, ...rest } = v; v = { ...rest, studentCategory: rest.studentCategory ?? category }; }
    // 2. students used to keep a STATE name (e.g. "Maharashtra") in `region`. Region means Prant, so move it to `state`.
    if (v.region && !v.state && STATES.includes(v.region)) v = { ...v, state: v.region, region: undefined };
    return v;
  });
  if (write(USERS, next)) write(MIGRATED, true);
}
migrateStudentFields();

// ---------- login / logout ----------
/** `id` is the email or the student/staff ID. If `role` is given, an account of another role is refused before anyone is logged in. */
export function login(id: string, pw: string, role?: Role): string | null {
  const q = id.trim().toLowerCase();
  if (!q || !pw) return "Enter your email / Student ID and your password.";
  const u = getUsers().find((x) => (x.email.toLowerCase() === q || x.sid.toLowerCase() === q));
  // same message for "no such account" and "wrong password", so the form does not reveal which IDs exist
  if (!u || !passwordMatches(u, pw)) return "Incorrect email / Student ID or password. Please check and try again.";
  if (u.status === "Inactive") return "This account is inactive. Please contact the administrator.";
  if (role && roleOf(u) !== role) { const r = roleOf(u); return `This is a ${r} account. Select "${r[0].toUpperCase() + r.slice(1)}" above and log in again.`; }
  // accounts hashed by the earlier build are upgraded to PBKDF2 now that the password is known to be right
  if (isLegacyRecord(u)) write(USERS, getUsers().map((x) => (x.sid === u.sid ? { ...x, ...makePasswordRecord(pw) } : x)));
  write(SESSION, u.email);
  emit();
  return null;
}
const DEMO_EMAIL: Record<Role, string> = { admin: "admin@school.edu", mentor: "mentor@school.edu", student: "demo@school.edu" };

/** Logs in as the demo account of a role. If the admin edited, deactivated or deleted that demo account, it is
 *  found again (by its ID) or restored, so the demo button always opens the right portal. Returns an error text or null. */
export function loginDemo(role: Role = "student"): string | null {
  const proto = SEED.find((s) => same(s.email, DEMO_EMAIL[role]));
  if (!proto) return "Demo account is not available.";
  let users = getUsers();
  // A demo account saved by an older version has no "role" field, so it was read as a student and the demo button
  // refused to open the mentor / admin portal. Give it back its role (this only touches role-less demo accounts).
  if (role !== "student" && users.some((x) => x.role === undefined && same(x.email, proto.email))) {
    users = users.map((x) => (x.role === undefined && same(x.email, proto.email) ? hashed({ ...proto, ...x, role: proto.role }) : x));
    write(USERS, users);
  }
  let demo = users.find((x) => roleOf(x) === role && (same(x.email, proto.email) || same(x.sid, proto.sid)));
  if (!demo) {
    if (users.some((x) => same(x.email, proto.email) || same(x.sid, proto.sid))) return "Demo account is not available. Please log in with your own account.";
    demo = proto;
    if (!write(USERS, [...users, hashed(proto)])) return "Could not save – browser storage is full or blocked.";
  } else if (demo.status === "Inactive") {
    write(USERS, users.map((x) => (x === demo ? { ...x, status: "Active" as Status } : x)));
  }
  write(SESSION, demo.email);
  emit();
  return null;
}
export const logout = () => { write(SESSION, null); emit(); };

// ---------- accounts ----------
export function register(u: User): string | null {
  if (roleOf(u) === "admin") return "Admin accounts can only be created by an administrator.";
  const err = addUser({ ...u, email: u.email.trim().toLowerCase(), sid: u.sid.trim(), status: "Active", progress: roleOf(u) === "student" ? 0 : undefined });
  if (!err) notifyAdmin({ title: roleOf(u) === "mentor" ? "New mentor registered" : "New student registered", message: `${fullName(u)} (${u.sid.trim()}) has created an account.`, link: roleOf(u) === "mentor" ? "/admin/mentors" : "/admin/students" });
  return err;
}

/** Browser-local stable key. This is an identifier, not an authentication secret. */
function createStableStudentKey(): string {
  try { if (typeof crypto !== "undefined" && "randomUUID" in crypto) return `student-${crypto.randomUUID()}`; } catch { /* fallback below */ }
  return `student-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;
}

/** Creates a new administrator only after an active existing administrator authorizes it.
 * Demo only: production must perform authorization and password checks on the server. */
export function registerAdministrator(u: User, authorizerId: string, authorizerPassword: string): string | null {
  const authorizer = getUsers().find((x) => same(x.email, authorizerId) || same(x.sid, authorizerId));
  if (!authorizer || roleOf(authorizer) !== "admin" || authorizer.status === "Inactive" ||
      !authorizerPassword || !passwordMatches(authorizer, authorizerPassword)) {
    return "Valid credentials from an active administrator are required.";
  }
  if (!u.first.trim() || !u.last.trim()) return "Please fill in all fields.";
  if (!/^\S+@\S+\.\S+$/.test(u.email.trim())) return "Enter a valid email address.";
  if (!/^ADM-[A-Z0-9-]{1,16}$/.test(u.sid.trim().toUpperCase())) return "Enter a valid Administrator ID starting with ADM-.";
  if (!u.pw || u.pw.length < 8) return "Password must be at least 8 characters.";
  return insertUser({ role: "admin", first: u.first.trim(), last: u.last.trim(), email: u.email.trim().toLowerCase(),
    sid: u.sid.trim().toUpperCase(), pw: u.pw, school: "—", cls: "—", sec: "—", status: "Active" });
}

/** Used by the registration form and by the admin "Add" forms. */
export function addUser(u: User): string | null {
  if (roleOf(u) === "admin") return "Use the authorized administrator registration process.";
  return insertUser(u);
}

function insertUser(u: User): string | null {
  const users = getUsers();
  if (users.some((x) => same(x.email, u.email)))
    return "An account with this email already exists. Log in instead, or use a different email.";
  if (users.some((x) => same(x.sid, u.sid)))
    return "This Student / Staff ID is already registered. Check the ID, or leave it empty to get a new one.";
  const withStableKey = roleOf(u) === "student" && !u.studentKey ? { ...u, studentKey: createStableStudentKey() } : u;
  if (!write(USERS, [...users, hashed(withStableKey)])) return "Could not save – browser storage is full or blocked.";
  emit();
  return null;
}

/** Changes some fields of one account (found by its current email). Used for profile edits and by the admin. */
export function updateUser(email: string, patch: Partial<User>): string | null {
  const users = getUsers();
  const old = users.find((x) => same(x.email, email));
  if (!old) return "Account not found.";
  const next: User = hashed({ ...old, ...patch });
  if (!next.first.trim() || !next.last.trim()) return "First and last name are required.";
  if (!/^\S+@\S+\.\S+$/.test(next.email.trim())) return "Enter a valid email address.";
  if (!next.sid.trim()) return "ID is required.";
  if (users.some((x) => x !== old && (same(x.email, next.email) || same(x.sid, next.sid))))
    return "Another account already uses this email or ID.";
  if (patch.pw !== undefined && patch.pw.length < 8) return "Password must be at least 8 characters.";
  if (old.status !== "Inactive" && next.status === "Inactive" && roleOf(old) === "admin" && users.filter((x) => roleOf(x) === "admin" && x.status !== "Inactive").length < 2)
    return "You cannot deactivate the only active admin.";

  const list = users.map((x) => {
    if (x === old) return next;
    // keep students linked if their mentor's ID is edited
    if (roleOf(old) === "mentor" && old.sid !== next.sid && mentorsOf(x).includes(old.sid)) return { ...x, mentorSid: undefined, mentorSids: mentorsOf(x).map((m) => (m === old.sid ? next.sid : m)) };
    return x;
  });
  if (!write(USERS, list)) return "Could not save – browser storage is full or blocked. Try a smaller picture.";
  if (same(getSession() ?? "", old.email) && !same(old.email, next.email)) write(SESSION, next.email);
  emit();
  if (roleOf(next) === "student" && roleOf(old) === "student") {
    const assigned = mentorsOf(next).filter((sid) => !mentorsOf(old).includes(sid));
    if (assigned.length) notify(assigned, { title: "New student assigned", message: `${fullName(next)} (${next.sid}) has been assigned to you.`, type: "Allocation", link: "/mentor?tab=students" });
  }
  return null;
}

export function deleteUser(email: string): string | null {
  const users = getUsers();
  const u = users.find((x) => same(x.email, email));
  if (!u) return "Account not found.";
  if (same(getSession() ?? "", u.email)) return "You cannot delete the account you are logged in with.";
  if (roleOf(u) === "admin" && users.filter((x) => roleOf(x) === "admin").length < 2) return "You cannot delete the only admin.";
  const list = users.filter((x) => x !== u).map((x) => (roleOf(u) === "mentor" && mentorsOf(x).includes(u.sid) ? { ...x, mentorSid: undefined, mentorSids: mentorsOf(x).filter((m) => m !== u.sid) } : x));
  write(USERS, list);
  emit();
  return null;
}

/**
 * Insecure legacy reset API retained for compatibility with older imports, but deliberately disabled.
 * Email-only reset does not verify account ownership. Re-enable only with server-side, time-limited
 * recovery tokens. Use changePassword() when the signed-in user knows their current password.
 */
export function resetPassword(_email: string, _pw: string): string | null {
  return "Password reset is unavailable until secure account-ownership verification is implemented. Please contact the portal administrator.";
}

export function changePassword(email: string, current: string, next: string): string | null {
  const u = getUsers().find((x) => same(x.email, email));
  if (!u) return "Account not found.";
  if (!passwordMatches(u, current)) return "Current password is incorrect.";
  if (next.length < 8) return "New password must be at least 8 characters.";
  return updateUser(email, { pw: next });
}

/** Replaces the full list of mentors of one student. */
export const setMentors = (studentEmail: string, sids: string[]) => updateUser(studentEmail, { mentorSid: undefined, mentorSids: [...new Set(sids)] });
/** Adds one mentor to a student without removing the others. */
export function addMentorTo(studentEmail: string, mentorSid: string): string | null {
  const st = getUsers().find((x) => same(x.email, studentEmail));
  return st ? setMentors(studentEmail, [...mentorsOf(st), mentorSid]) : "Student not found.";
}
/** Removes one mentor from a student, keeping the others. */
export function removeMentorFrom(studentEmail: string, mentorSid: string): string | null {
  const st = getUsers().find((x) => same(x.email, studentEmail));
  return st ? setMentors(studentEmail, mentorsOf(st).filter((m) => m !== mentorSid)) : "Student not found.";
}
