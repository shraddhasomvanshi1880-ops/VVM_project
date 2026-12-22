import { useEffect } from "react";
import { ArrowLeft, ArrowRight, Bell, CalendarClock, CheckCircle2, ClipboardList, FileText, Megaphone, BookOpen, UserPlus } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { markNoteRead, useNotesFor } from "../../lib/classroom";
import { markAdminNoteRead, useAdminNotes } from "../../lib/adminNotes";
import { getCurrentUser, useStore } from "../../lib/store";
import { useStudentT } from "../../lib/useStudentT";

/** Opens one notification in full: what it says, when it came, and a button to the thing it is about. */
function View({ title, message, time, type, icon: Icon, backTo, backLabel, actionTo, actionLabel }: {
  title: string; message: string; time: string; type?: string; icon: typeof Bell;
  backTo: string; backLabel: string; actionTo?: string; actionLabel?: string;
}) {
  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <Link to={backTo} className="inline-flex items-center gap-2 text-sm font-semibold text-[#4A90E2] hover:underline"><ArrowLeft size={16} /> {backLabel}</Link>
      <article className="rounded-2xl border border-[#D8E8F7] bg-white p-6 shadow-sm sm:p-8">
        <div className="flex items-start gap-4">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#DCEEFF] text-[#4A90E2]"><Icon size={24} /></span>
          <div className="min-w-0">
            {type && <span className="rounded-full bg-[#EAF4FF] px-3 py-1 text-xs font-semibold text-[#4A90E2]">{type}</span>}
            <h1 className="mt-2 break-words text-2xl font-bold text-[#23405F]">{title}</h1>
            <p className="mt-1 text-sm text-[#6B7F95]">{time}</p>
          </div>
        </div>
        <p className="mt-6 whitespace-pre-line break-words text-base leading-relaxed text-[#46627F]">{message}</p>
        {actionTo && actionLabel && (
          <Link to={actionTo} className="mt-7 inline-flex items-center gap-2 rounded-xl bg-[#4A90E2] px-5 py-3 text-sm font-semibold text-white hover:bg-[#3B7FCB]">
            {actionLabel} <ArrowRight size={16} />
          </Link>
        )}
      </article>
    </div>
  );
}

function Missing({ backTo, backLabel, text }: { backTo: string; backLabel: string; text: string }) {
  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <Link to={backTo} className="inline-flex items-center gap-2 text-sm font-semibold text-[#4A90E2] hover:underline"><ArrowLeft size={16} /> {backLabel}</Link>
      <p className="rounded-2xl border border-[#D8E8F7] bg-white p-8 text-center text-[#6B7F95]">{text}</p>
    </div>
  );
}

const STUDENT_ICON: Record<string, typeof Bell> = { Assignment: FileText, Submission: CheckCircle2, Quiz: ClipboardList, Resource: BookOpen, Session: CalendarClock, Query: Megaphone };
const STUDENT_ACTION: Record<string, string> = { Assignment: "Open assignment", Submission: "View marked work", Quiz: "Open quizzes", Resource: "Open lectures & notes", Query: "Open my doubts" };

export function StudentNotificationDetail() {
  const { t } = useStudentT();
  const { id } = useParams();
  useStore();
  const me = getCurrentUser();
  const note = useNotesFor(me?.sid).find((n) => String(n.id) === id);

  useEffect(() => { if (me && note && !note.read) markNoteRead(me.sid, note.id); }, [me, note]);

  const back = "/student/notifications", backLabel = t("All notifications");
  if (!note) return <Missing backTo={back} backLabel={backLabel} text={t("This notification is no longer available.")} />;
  // A link to the dashboard only means "somewhere in the portal", so no button is shown for it.
  const target = note.link && note.link !== "/student" ? note.link : undefined;
  return <View title={note.title} message={note.message} time={note.time} type={t(note.type)} icon={STUDENT_ICON[note.type] ?? Bell}
    backTo={back} backLabel={backLabel} actionTo={target} actionLabel={t(STUDENT_ACTION[note.type] ?? "Open")} />;
}

export function AdminNotificationDetail() {
  const { id } = useParams();
  const note = useAdminNotes().find((n) => String(n.id) === id);

  useEffect(() => { if (note && !note.read) markAdminNoteRead(note.id); }, [note]);

  const back = "/admin/notifications", backLabel = "All notifications";
  if (!note) return <Missing backTo={back} backLabel={backLabel} text="This notification is no longer available." />;
  const label = note.link === "/admin/mentors" ? "Open mentors" : note.link === "/admin/students" ? "Open students" : "Open";
  return <View title={note.title} message={note.message} time={note.time} icon={/mentor|student/i.test(note.title) ? UserPlus : Bell}
    backTo={back} backLabel={backLabel} actionTo={note.link || undefined} actionLabel={label} />;
}
