// Student-only constants and validation shared by Registration and My Profile.
import { STATES, REGIONS } from "./regions";
import { getUsers } from "./store";

/** Classes the programme covers. Stored as "6".."11" – the classroom (assignments, quizzes, lectures) matches students by this number. */
export const CLASSES = ["6", "7", "8", "9", "10", "11"] as const;
export const ordinal = (c: string) => {
  const n = Number(c);
  if (!Number.isInteger(n)) return c;
  const s = n % 100 >= 11 && n % 100 <= 13 ? "th" : ["th", "st", "nd", "rd"][n % 10 > 3 ? 0 : n % 10] ?? "th";
  return `${n}${s}`;
};
export const classLabel = (c: string) => ((CLASSES as readonly string[]).includes(c) ? `${ordinal(c)} Standard` : c || "—");

/** State list for a drop-down (same list the mentor profile uses); keeps a value the student already has. */
export const stateOptions = (current?: string) => (current && !STATES.includes(current) ? [current, ...STATES] : STATES);
/** Prant (region) suggestions for a state – same source as the mentor profile. The box still accepts any text. */
export const prantSuggestions = (state: string) => REGIONS[state] ?? [];

/** Categories named in the meeting. Self-reported for now – whether the admin must confirm them is still to be decided. */
export const STUDENT_CATEGORIES = ["Zonal Winner", "National Participant", "National Winner"] as const;
export type StudentCategory = (typeof STUDENT_CATEGORIES)[number];
export const isCategory = (v: string): v is StudentCategory => (STUDENT_CATEGORIES as readonly string[]).includes(v);

export type StudentFields = {
  first: string; last: string; school: string; cls: string; sec: string;
  state?: string; region: string; frontRegion: string; studentCategory: string;
};

/** Returns the first problem found, or null. Used by Registration and by My Profile. */
export function validateStudentFields(f: StudentFields, opts: { requireState?: boolean; requirePrant?: boolean } = {}): string | null {
  const name = /^[\p{L}][\p{L}\p{M} .'’-]*$/u;
  if (!f.first.trim()) return "Enter your first name.";
  if (!name.test(f.first.trim()) || f.first.trim().length > 40) return "First name can contain only letters, spaces, dots, apostrophes and hyphens.";
  if (!f.last.trim()) return "Enter your last name.";
  if (!name.test(f.last.trim()) || f.last.trim().length > 40) return "Last name can contain only letters, spaces, dots, apostrophes and hyphens.";
  if (!f.school.trim()) return "Enter or select your school name.";
  if (f.school.trim().length > 100) return "School name is too long (100 characters at most).";
  if (!f.cls) return "Select your class (standard).";
  if (!(CLASSES as readonly string[]).includes(f.cls)) return "Class must be between 6th and 11th.";
  if (!f.sec.trim()) return "Enter your section, for example A.";
  if (!/^[A-Za-z0-9]{1,3}$/.test(f.sec.trim())) return "Section can be 1 to 3 letters or numbers, for example A.";
  if (opts.requireState && !f.state) return "Select your state.";
  // State and Prant are collected but NOT mandatory: nothing in the meeting notes confirms they must be (see docs/STUDENT_CHANGES.md)
  if (opts.requirePrant && !f.region.trim()) return "Enter your Prant / Region.";
  if (f.region.trim().length > 60) return "Prant / Region is too long (60 characters at most).";
  if (f.frontRegion.trim().length > 60) return "Front Region is too long (60 characters at most).";
  if (f.studentCategory && !isCategory(f.studentCategory)) return "Choose a valid student category.";
  return null;
}

export function validateStudentId(sid: string): string | null {
  const s = sid.trim();
  if (!s) return null; // optional: an ID is generated when the box is left empty (see nextStudentId)
  if (!/^[A-Za-z0-9][A-Za-z0-9-]{2,19}$/.test(s)) return "Student ID must be 3 to 20 letters, numbers or hyphens, with no spaces.";
  return null;
}

/** Normalise an ID typed by a student, e.g. " stu-0007 " -> "STU-0007". */
export const cleanSid = (s: string) => s.trim().toUpperCase();

/** Phone numbers are optional; when given they must be 10 digits (the profile form already asks for a "10-digit mobile number"). */
export const validatePhone = (label: string, v: string) => (v.trim() && !/^\d{10}$/.test(v.trim()) ? `${label} must be a 10-digit number.` : null);

/** Next unused ID in the project's STU-0000 style. Used when a student leaves the Student ID box empty. */
export function nextStudentId(): string {
  const users = getUsers();
  const used = new Set(users.map((u) => u.sid.toUpperCase()));
  let n = Math.max(1000, ...users.map((u) => Number(/^STU-(\d+)$/i.exec(u.sid)?.[1] ?? 0))) + 1;
  while (used.has(`STU-${String(n).padStart(4, "0")}`)) n++;
  return `STU-${String(n).padStart(4, "0")}`;
}
