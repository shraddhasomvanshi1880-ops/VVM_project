import { useEffect } from "react";
import { ArrowLeft, ArrowRight, Bell, CheckCheck, ClipboardCheck, Megaphone, MessageSquare, Users } from "lucide-react";
import { Link } from "react-router-dom";
import { getCurrentUser, useStore } from "../../lib/store";
import { useNotesFor, markAllNotesRead, markNoteRead } from "../../lib/portalNotifications";
import { PageHead, Card, Empty, btn, btnLight } from "./parts";

const base = "/mentor?tab=notifications";
const ICONS: Record<string, typeof Bell> = { Submission: ClipboardCheck, Query: MessageSquare, Announcement: Megaphone, Allocation: Users };
const actionFor = (type: string) => type === "Submission" ? "Review submission" : type === "Query" ? "Open student query" : type === "Allocation" ? "View assigned students" : "Open";

export function MentorNotificationsTab({ noteId }: { noteId?: string }) {
  useStore();
  const me = getCurrentUser();
  const notes = useNotesFor(me?.sid, false);
  const selected = notes.find((n) => String(n.id) === noteId);
  const unread = notes.filter((n) => !n.read).length;
  useEffect(() => {
    if (me && selected && !selected.read) markNoteRead(me.sid, selected.id, false);
  }, [me, selected]);

  if (noteId) {
    const Icon = ICONS[selected?.type ?? ""] ?? Bell;
    const action = selected?.link.startsWith("/mentor?tab=") && selected.link !== base ? selected.link : "";
    return <div className="mx-auto max-w-3xl space-y-5">
      <Link to={base} className="inline-flex items-center gap-2 text-sm font-semibold text-[#4A90E2] hover:underline"><ArrowLeft size={16} />All notifications</Link>
      {selected ? <article className="rounded-2xl border border-[#D8E8F7] bg-white p-6 shadow-sm sm:p-8">
        <div className="flex items-start gap-4"><span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#DCEEFF] text-[#4A90E2]"><Icon size={24} /></span><div className="min-w-0">
          <span className="rounded-full bg-[#EAF4FF] px-3 py-1 text-xs font-semibold text-[#4A90E2]">{selected.type}</span>
          <h1 className="mt-2 break-words text-2xl font-bold text-[#23405F]">{selected.title}</h1>
          <p className="mt-1 text-sm text-[#6B7F95]">{selected.time}</p>
        </div></div>
        <p className="mt-6 whitespace-pre-wrap break-words leading-relaxed text-[#46627F]">{selected.message}</p>
        {action && <Link to={action} className={`mt-6 inline-flex items-center gap-2 ${btn}`}>{actionFor(selected.type)} <ArrowRight size={16} /></Link>}
      </article> : <Card><Empty>This notification is not available for your account.</Empty></Card>}
    </div>;
  }

  return <div className="space-y-5">
    <div className="flex flex-wrap items-start justify-between gap-3">
      <PageHead eyebrow="Mentor portal" title="Notifications" sub="Assignment submissions, student queries and announcements for your account." />
      <button className={`inline-flex items-center gap-2 ${btnLight}`} disabled={!unread} onClick={() => { if (me) markAllNotesRead(me.sid, false); }}><CheckCheck size={16} />Mark all as read</button>
    </div>
    <div className="grid grid-cols-3 gap-3">
      {[["Total", notes.length], ["Unread", unread], ["Read", notes.length - unread]].map(([label, count]) => <div key={label} className="rounded-2xl border border-[#D8E8F7] bg-white p-4 shadow-sm"><p className="text-sm text-[#6B7F95]">{label}</p><p className="mt-1 text-2xl font-bold text-[#23405F]">{count}</p></div>)}
    </div>
    {notes.length ? <div className="space-y-3">{notes.map((n) => {
      const Icon = ICONS[n.type] ?? Bell;
      return <Link key={n.id} to={`${base}&note=${n.id}`} className={`flex items-start gap-3 rounded-2xl border p-4 shadow-sm hover:bg-[#F8FBFF] ${n.read ? "border-[#D8E8F7] bg-white" : "border-[#B9D9F5] bg-[#F4F9FF]"}`}>
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#DCEEFF] text-[#4A90E2]"><Icon size={20} /></span>
        <div className="min-w-0 flex-1"><div className="flex items-center gap-2"><h2 className="break-words font-semibold text-[#23405F]">{n.title}</h2>{!n.read && <span className="h-2 w-2 shrink-0 rounded-full bg-[#4A90E2]" aria-label="Unread" />}</div><p className="mt-1 whitespace-pre-wrap break-words text-sm text-[#46627F]">{n.message}</p><p className="mt-2 text-xs text-[#6B7F95]">{n.type} · {n.time}</p></div>
        <ArrowRight className="mt-1 shrink-0 text-[#4A90E2]" size={17} />
      </Link>;
    })}</div> : <Card><Empty>No notifications yet.</Empty></Card>}
  </div>;
}
