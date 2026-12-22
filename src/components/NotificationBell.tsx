import { useEffect, useRef, useState } from "react";
import { Bell, CheckCheck } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { markAllNotesRead, markNoteRead, useNotesFor } from "../lib/classroom";
import { markAdminNoteRead, markAllAdminNotesRead, useAdminNotes } from "../lib/adminNotes";
import { getCurrentUser, useStore } from "../lib/store";
import { useStudentT } from "../lib/useStudentT";

type Item = { id: number; title: string; message: string; time: string; read: boolean; link: string };

/** The bell button + dropdown. The blue dot is drawn only while at least one item is unread. */
function BellMenu({ items, onOpenItem, onMarkAll, allLink, detailPath }: {
  items: Item[]; onOpenItem: (n: Item) => void; onMarkAll: () => void; allLink: string; detailPath: (n: Item) => string;
}) {
  const { t } = useStudentT();
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const unread = items.filter((n) => !n.read).length;

  useEffect(() => {
    if (!open) return;
    const away = (e: MouseEvent | TouchEvent) => { if (box.current && !box.current.contains(e.target as Node)) setOpen(false); };
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("mousedown", away); document.addEventListener("touchstart", away); document.addEventListener("keydown", esc);
    return () => { document.removeEventListener("mousedown", away); document.removeEventListener("touchstart", away); document.removeEventListener("keydown", esc); };
  }, [open]);

  // Opens that exact notification (its own page), not the page it refers to.
  const openItem = (n: Item) => { onOpenItem(n); setOpen(false); navigate(detailPath(n)); };

  return (
    <div ref={box} className="relative">
      <button type="button" onClick={() => setOpen((o) => !o)} aria-haspopup="menu" aria-expanded={open}
        aria-label={unread ? `${t("Notifications")}, ${unread} ${t("unread")}` : t("Notifications")}
        className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-[#D8E8F7] bg-white text-[#46627F] transition hover:bg-[#DCEEFF] hover:text-[#4A90E2]">
        <Bell size={19} />
        {unread > 0 && <span data-testid="bell-dot" className="absolute right-2 top-2 h-2 w-2 rounded-full bg-[#4A90E2]" />}
      </button>

      {open && (
        <div role="menu" className="vvm-bell-panel fixed left-4 right-4 top-[4.5rem] z-50 overflow-hidden rounded-2xl border border-[#D8E8F7] bg-white shadow-xl sm:absolute sm:left-auto sm:right-0 sm:top-12 sm:w-[22rem]">
          <div className="flex items-center justify-between border-b border-[#D8E8F7] px-4 py-3">
            <p className="text-sm font-bold text-[#23405F]">{t("Notifications")}{unread > 0 && <span className="ml-2 rounded-full bg-[#4A90E2] px-2 py-0.5 text-xs text-white">{unread}</span>}</p>
            <button type="button" onClick={onMarkAll} disabled={!unread}
              className="flex items-center gap-1 text-xs font-semibold text-[#4A90E2] disabled:cursor-not-allowed disabled:opacity-40">
              <CheckCheck size={14} /> {t("Mark all read")}
            </button>
          </div>
          <div className="max-h-80 overflow-y-auto">
            {items.length === 0 && <p className="px-4 py-8 text-center text-sm text-[#6B7F95]">{t("No notifications yet.")}</p>}
            {items.slice(0, 6).map((n) => (
              <button key={n.id} type="button" role="menuitem" onClick={() => openItem(n)}
                className={`flex w-full items-start gap-3 border-b border-[#EAF4FF] px-4 py-3 text-left transition hover:bg-[#F1F7FD] ${n.read ? "" : "bg-[#F4F9FF]"}`}>
                <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${n.read ? "bg-transparent" : "bg-[#4A90E2]"}`} />
                <span className="min-w-0 flex-1">
                  <span className={`block truncate text-sm ${n.read ? "font-medium" : "font-bold"} text-[#23405F]`}>{t(n.title)}</span>
                  <span className="mt-0.5 line-clamp-2 block text-xs text-[#6B7F95]">{t(n.message)}</span>
                  <span className="mt-1 block text-[11px] text-[#8CA0B5]">{n.time}</span>
                </span>
              </button>
            ))}
          </div>
          <Link to={allLink} onClick={() => setOpen(false)} className="block px-4 py-3 text-center text-sm font-semibold text-[#4A90E2] hover:bg-[#F1F7FD]">
            {t("View all notifications")}
          </Link>
        </div>
      )}
    </div>
  );
}

export function StudentBell() {
  useStore();
  const me = getCurrentUser();
  const notes = useNotesFor(me?.sid);
  if (!me) return null;
  return <BellMenu items={notes} allLink="/student/notifications" detailPath={(n) => `/student/notifications/${n.id}`}
    onOpenItem={(n) => markNoteRead(me.sid, n.id)} onMarkAll={() => markAllNotesRead(me.sid)} />;
}

export function AdminBell() {
  const notes = useAdminNotes();
  return <BellMenu items={notes} allLink="/admin/notifications" detailPath={(n) => `/admin/notifications/${n.id}`}
    onOpenItem={(n) => markAdminNoteRead(n.id)} onMarkAll={markAllAdminNotesRead} />;
}

/** The same bell and unread indicator as the other two portals, scoped to this mentor. */
export function MentorBell() {
  useStore();
  const me = getCurrentUser();
  const notes = useNotesFor(me?.sid, false);
  if (!me) return null;
  return <BellMenu items={notes} allLink="/mentor?tab=notifications" detailPath={(n) => `/mentor?tab=notifications&note=${n.id}`}
    onOpenItem={(n) => markNoteRead(me.sid, n.id, false)} onMarkAll={() => markAllNotesRead(me.sid, false)} />;
}
