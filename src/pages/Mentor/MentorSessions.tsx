// Mentor "Sessions" tab: upcoming mentoring sessions (date, time, meeting link) and a form to schedule new ones.
import { useState, type FormEvent } from "react";
import { addSession, deleteSession, isUpcoming, sessionStart, standardLabel, STANDARDS } from "../../lib/classroom";
import { Card, Empty, Field, PageHead, Row, btn, btnLight, fmtDate, input, pill } from "./parts";
import { useMentor } from "./hooks";

const today = () => new Date().toISOString().slice(0, 10);

function ScheduleForm({ onDone }: { onDone: () => void }) {
  const { sid } = useMentor();
  const [title, setTitle] = useState(""); const [date, setDate] = useState(""); const [time, setTime] = useState("");
  const [audience, setAudience] = useState("0"); const [link, setLink] = useState(""); const [agenda, setAgenda] = useState(""); const [error, setError] = useState("");
  const submit = (e: FormEvent) => {
    e.preventDefault();
    const err = addSession({ mentorSid: sid, title: title.trim(), date, time, audience: Number(audience), link: link.trim(), agenda: agenda.trim() });
    if (err) return setError(err);
    onDone();
  };
  return (
    <form onSubmit={submit} className="mb-6 grid gap-4 rounded-2xl border border-[#D8E8F7] bg-[#F8FBFF] p-5 sm:grid-cols-2 lg:grid-cols-4">
      <Field label="Session title" className="lg:col-span-2"><input required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Doubt clearing – Algebra" className={input} /></Field>
      <Field label="Date"><input type="date" required min={today()} value={date} onChange={(e) => setDate(e.target.value)} className={input} /></Field>
      <Field label="Time"><input type="time" required value={time} onChange={(e) => setTime(e.target.value)} className={input} /></Field>
      <Field label="For"><select value={audience} onChange={(e) => setAudience(e.target.value)} className={input}><option value="0">All my students</option>{STANDARDS.map((g) => <option key={g} value={g}>{standardLabel(g)}</option>)}</select></Field>
      <Field label="Meeting link" className="lg:col-span-3"><input type="url" value={link} onChange={(e) => setLink(e.target.value)} placeholder="https://meet.google.com/… (optional)" className={input} /></Field>
      <Field label="Agenda" className="sm:col-span-2 lg:col-span-4"><textarea rows={2} value={agenda} onChange={(e) => setAgenda(e.target.value)} className={input} /></Field>
      {error && <p className="rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-600 sm:col-span-2 lg:col-span-4">{error}</p>}
      <div className="flex gap-2 sm:col-span-2 lg:col-span-4"><button type="submit" className={btn}>Schedule session</button><button type="button" onClick={onDone} className={btnLight}>Cancel</button></div>
    </form>
  );
}

export function SessionsTab() {
  const { sessions } = useMentor();
  const [creating, setCreating] = useState(false);
  const upcoming = sessions.filter(isUpcoming); const past = sessions.filter((x) => !isUpcoming(x)).reverse();
  const row = (x: (typeof sessions)[number], isPast: boolean) => (
    <Row key={x.id} title={<>{x.title} <span className={pill}>{x.audience ? standardLabel(x.audience) : "All students"}</span></>}
      sub={<>{fmtDate(x.date)} · {sessionStart(x).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}{x.agenda && <span className="block">{x.agenda}</span>}</>}>
      <div className="flex flex-wrap items-center gap-2">
        {x.link ? <a href={x.link} target="_blank" rel="noreferrer" className={isPast ? btnLight : btn}>Join meeting</a> : <span className="text-xs text-[#8CA0B5]">No meeting link</span>}
        {x.link && <button onClick={() => navigator.clipboard?.writeText(x.link)} className={btnLight}>Copy link</button>}
        <button onClick={() => { if (confirm(`${isPast ? "Remove" : "Cancel"} “${x.title}”?`)) deleteSession(x.id); }} className={`${btnLight} !text-red-500`}>{isPast ? "Remove" : "Cancel"}</button>
      </div>
    </Row>
  );
  return (
    <>
      <PageHead eyebrow="Mentoring" title="Mentoring sessions" sub="Schedule sessions with a meeting link. Your students are notified and see them on their dashboard." />
      <div className="mb-5 flex"><button className={`${btn} ml-auto`} onClick={() => setCreating(!creating)}>{creating ? "Close form" : "+ Schedule session"}</button></div>
      {creating && <ScheduleForm onDone={() => setCreating(false)} />}
      <div className="space-y-6">
        <Card title={`Upcoming (${upcoming.length})`}>{upcoming.length === 0 ? <Empty>No upcoming sessions. Use “Schedule session” to add one.</Empty> : upcoming.map((x) => row(x, false))}</Card>
        {past.length > 0 && <Card title="Past sessions">{past.map((x) => row(x, true))}</Card>}
      </div>
    </>
  );
}
