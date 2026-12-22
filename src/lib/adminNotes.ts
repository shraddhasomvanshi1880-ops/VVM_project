// Notifications for the administrator's bell (for example "a new student registered").
// Stored in the browser for now; replace these functions with API calls when the backend is ready.
import { useSyncExternalStore } from "react";

const KEY = "vvm_admin_notes";
export type AdminNote = { id: number; title: string; message: string; time: string; read: boolean; link: string };

const load = (): AdminNote[] => {
  try { const v = JSON.parse(localStorage.getItem(KEY) ?? "[]"); return Array.isArray(v) ? v : []; } catch { return []; }
};
let notes = load();
const listeners = new Set<() => void>();
const subscribe = (cb: () => void) => {
  listeners.add(cb);
  const onStorage = (e: StorageEvent) => { if (e.key === KEY) { notes = load(); listeners.forEach((l) => l()); } }; // another browser tab
  window.addEventListener("storage", onStorage);
  return () => { listeners.delete(cb); window.removeEventListener("storage", onStorage); };
};
const commit = (next: AdminNote[]) => {
  notes = next;
  try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* storage full – kept for this visit only */ }
  listeners.forEach((l) => l());
};

export function notifyAdmin(n: { title: string; message: string; link: string }) {
  const id = Math.max(0, ...notes.map((x) => x.id)) + 1;
  const time = new Date().toLocaleString("en-IN", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" });
  commit([{ ...n, id, time, read: false }, ...notes].slice(0, 100));
}
export const useAdminNotes = () => useSyncExternalStore(subscribe, () => notes);
export const markAdminNoteRead = (id: number) => commit(notes.map((n) => (n.id === id ? { ...n, read: true } : n)));
export const markAllAdminNotesRead = () => commit(notes.map((n) => ({ ...n, read: true })));
