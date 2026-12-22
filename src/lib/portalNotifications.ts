// Shared browser-local student and mentor inbox. Each new notice has one explicit recipient.
import { useSyncExternalStore } from "react";

const KEY = "vvm_notifications";
export type Note = { id: number; title: string; message: string; time: string; type: string; read: boolean; link: string; to?: string; sourceId?: string };
type Notice = Pick<Note, "title" | "message" | "type" | "link"> & { sourceId?: string };

function allNotes(): Note[] {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(KEY) || "[]");
    return Array.isArray(parsed) ? parsed.filter((n) => n && typeof n.id === "number" && typeof n.title === "string") : [];
  } catch { return []; }
}
let version = 0;
const listeners = new Set<() => void>();
function emit() { version++; listeners.forEach((fn) => fn()); }
function subscribe(fn: () => void) {
  listeners.add(fn);
  return () => { listeners.delete(fn); };
}
window.addEventListener("storage", (event) => { if (event.key === KEY || event.key === null) emit(); });

function commit(notes: Note[]): boolean {
  try { localStorage.setItem(KEY, JSON.stringify(notes)); }
  catch { return false; }
  emit();
  return true;
}

/** Explicit recipient notices, optionally deduplicated by a persistent event ID. */
export function notify(to: string[], n: Notice): boolean {
  const recipients = [...new Set(to.filter(Boolean))];
  if (!recipients.length) return true;
  const all = allNotes();
  let id = Math.max(0, ...all.map((x) => x.id));
  const time = new Date().toLocaleString("en-IN", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" });
  const fresh = recipients.filter((sid) => !n.sourceId || !all.some((x) => x.to === sid && x.sourceId === n.sourceId))
    .map((sid) => ({ ...n, id: ++id, to: sid, time, read: false }));
  return fresh.length ? commit([...fresh, ...all]) : true;
}

// Legacy unaddressed notices were part of the old student inbox. Mentors see only
// explicit notices for their own Staff ID, not another student's legacy notices.
const belongsTo = (n: Note, sid: string, includeLegacy: boolean) => n.to === sid || (includeLegacy && !n.to);
export function notesFor(sid: string, includeLegacy = true): Note[] {
  return allNotes().filter((n) => belongsTo(n, sid, includeLegacy));
}
export function useNotesFor(sid?: string, includeLegacy = true): Note[] {
  useSyncExternalStore(subscribe, () => version);
  return sid ? notesFor(sid, includeLegacy).sort((a, b) => b.id - a.id) : [];
}
export function markNoteRead(sid: string, id: number, includeLegacy = true) {
  commit(allNotes().map((n) => belongsTo(n, sid, includeLegacy) && n.id === id && !n.read ? { ...n, read: true } : n));
}
export function markAllNotesRead(sid: string, includeLegacy = true) {
  commit(allNotes().map((n) => belongsTo(n, sid, includeLegacy) && !n.read ? { ...n, read: true } : n));
}
