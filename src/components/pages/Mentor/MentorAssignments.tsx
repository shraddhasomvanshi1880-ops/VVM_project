// Mentor "Assignments" tab: create / edit assignments with file attachments, grouped by standard.
import { useRef, useState, type FormEvent } from "react";
import { addAssignment, deleteAssignment, MAX_FILE, readFile, standardLabel, STANDARDS, updateAssignment, type Assignment, type Attachment } from "../../lib/classroom";
import { Back, Card, Empty, Field, PageHead, Row, btn, btnLight, fmtDate, fmtSize, input, pill, pillGreen } from "./parts";
import { StandardSelect } from "./MentorPages";
import FileLinks from "../../components/FileLinks";
import { useMentor } from "./hooks";

function AssignmentForm({ initial, onDone }: { initial?: Assignment; onDone: () => void }) {
  const { sid } = useMentor();
  const [title, setTitle] = useState(initial?.title ?? ""); const [subject, setSubject] = useState(initial?.subject ?? "");
  const [standard, setStandard] = useState(String(initial?.standard ?? 10)); const [due, setDue] = useState(initial?.due ?? "");
  const [marks, setMarks] = useState(String(initial?.marks ?? 10)); const [desc, setDesc] = useState(initial?.desc ?? "");
  const [files, setFiles] = useState<Attachment[]>(initial?.files ?? []); const [error, setError] = useState("");
  const pick = useRef<HTMLInputElement>(null);

  const addFiles = async (list: FileList | null) => {
    if (!list) return;
    try { const got = await Promise.all([...list].map((file) => readFile(file))); setFiles((f) => [...f, ...got]); setError(""); }
    catch (e) { setError(e instanceof Error ? e.message : "Could not attach the file."); }
    if (pick.current) pick.current.value = "";
  };
  const submit = (e: FormEvent) => {
    e.preventDefault();
    const m = Number(marks);
    if (!title.trim() || !subject.trim()) return setError("Title and subject are required.");
    if (!Number.isFinite(m) || m <= 0) return setError("Maximum marks must be more than 0.");
    const data = { title: title.trim(), subject: subject.trim(), standard: Number(standard), due, marks: m, desc: desc.trim(), files };
    const err = initial ? updateAssignment(initial.id, data) : addAssignment({ ...data, mentorSid: sid, status: "Active" });
    if (err) return setError(err);
    onDone();
  };
  return (
    <form onSubmit={submit} className="mb-6 grid gap-4 rounded-2xl border border-[#D8E8F7] bg-[#F8FBFF] p-5 sm:grid-cols-2">
      <Field label="Assignment title"><input required value={title} onChange={(e) => setTitle(e.target.value)} className={input} /></Field>
      <Field label="Subject"><input required value={subject} onChange={(e) => setSubject(e.target.value)} className={input} placeholder="e.g. Maths" /></Field>
      <Field label="Standard"><select value={standard} onChange={(e) => setStandard(e.target.value)} className={input}>{STANDARDS.map((g) => <option key={g} value={g}>{standardLabel(g)}</option>)}</select></Field>
      <div className="grid grid-cols-2 gap-4">
        <Field label="Due date"><input type="date" value={due} onChange={(e) => setDue(e.target.value)} className={input} /></Field>
        <Field label="Maximum marks"><input type="number" min={1} value={marks} onChange={(e) => setMarks(e.target.value)} className={input} /></Field>
      </div>
      <Field label="Instructions" className="sm:col-span-2"><textarea rows={3} value={desc} onChange={(e) => setDesc(e.target.value)} className={input} /></Field>
      <div className="sm:col-span-2">
        <div className="mb-1 text-sm font-semibold text-[#23405F]">Attach files <span className="font-normal text-[#8CA0B5]">(worksheets, PDFs, images – up to {MAX_FILE / 1e6} MB each)</span></div>
        <input ref={pick} type="file" multiple onChange={(e) => addFiles(e.target.files)} className="block w-full text-sm text-[#46627F] file:mr-3 file:rounded-xl file:border-0 file:bg-[#DCEEFF] file:px-4 file:py-2 file:font-semibold file:text-[#2F6DB5]" />
        {files.length > 0 && (
          <ul className="mt-3 space-y-1.5">{files.map((f, i) => (
            <li key={i} className="flex items-center justify-between gap-2 rounded-lg border border-[#D8E8F7] bg-white px-3 py-1.5 text-sm"><span>{f.name} <span className="text-xs text-[#8CA0B5]">{fmtSize(f.size)}</span></span><button type="button" onClick={() => setFiles(files.filter((_, j) => j !== i))} className="text-xs font-semibold text-red-500">Remove</button></li>
          ))}</ul>
        )}
      </div>
      {error && <p className="rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-600 sm:col-span-2">{error}</p>}
      <div className="flex gap-2 sm:col-span-2"><button type="submit" className={btn}>{initial ? "Save changes" : `Assign to ${standardLabel(standard)}`}</button><button type="button" onClick={onDone} className={btnLight}>Cancel</button></div>
    </form>
  );
}

function AssignmentDetail({ a, onBack, onEdit }: { a: Assignment; onBack: () => void; onEdit: () => void }) {
  const { students, submissions, nameOf } = useMentor();
  const inStd = students.filter((s) => Number(s.cls) === a.standard);
  const subs = submissions.filter((s) => s.assignmentId === a.id);
  return (
    <div className="space-y-6">
      <Back onClick={onBack} />
      <Card title={a.title} action={<div className="flex gap-2"><button onClick={onEdit} className={btnLight}>Edit</button></div>}>
        <p className="text-sm text-[#6B7F95]">{standardLabel(a.standard)} · {a.subject} · Due {fmtDate(a.due)} · {a.marks} marks · {a.status}</p>
        {a.desc && <p className="mt-3 text-sm text-[#23405F]">{a.desc}</p>}
        <h3 className="mb-2 mt-5 text-sm font-bold text-[#23405F]">Attached files</h3>
        <FileLinks files={a.files} />
      </Card>
      <Card title={`Students in ${standardLabel(a.standard)}`}>
        {inStd.length === 0 && <Empty>None of your students are in this standard.</Empty>}
        {inStd.map((s) => {
          const sub = subs.find((x) => x.studentSid === s.sid);
          return <Row key={s.sid} title={nameOf(s.sid)} sub={sub ? `Submitted ${fmtDate(sub.date)}` : "Not submitted yet"}>
            {!sub ? <span className={pill}>Pending</span> : sub.marks === undefined ? <span className={pill}>Awaiting marks</span> : <span className={pillGreen}>{sub.marks} / {a.marks}</span>}
          </Row>;
        })}
      </Card>
    </div>
  );
}

export function ActivitiesTab() {
  const { assignments, students } = useMentor();
  const [std, setStd] = useState("all"); const [status, setStatus] = useState("all"); const [query, setQuery] = useState("");
  const [openId, setOpenId] = useState<number | null>(null); const [form, setForm] = useState<"none" | "new" | "edit">("none");
  const open = assignments.find((x) => x.id === openId);

  if (open && form === "edit") return <><PageHead eyebrow="Assignments" title="Edit assignment" /><AssignmentForm initial={open} onDone={() => setForm("none")} /></>;
  if (open) return <AssignmentDetail a={open} onBack={() => setOpenId(null)} onEdit={() => setForm("edit")} />;

  const list = assignments.filter((x) => (std === "all" || x.standard === Number(std)) && (status === "all" || x.status === status) && `${x.title} ${x.subject}`.toLowerCase().includes(query.toLowerCase()));
  const groups = STANDARDS.map((g) => ({ g, items: list.filter((x) => x.standard === g).sort((a, b) => a.due.localeCompare(b.due)) })).filter((x) => x.items.length);
  return (
    <>
      <PageHead eyebrow="Assignments" title="Assignments & worksheets" sub="Organised by standard. Attach worksheets or reference files for your students." />
      <div className="mb-5 flex flex-wrap gap-2">
        <StandardSelect value={std} onChange={setStd} />
        <select aria-label="Status" className={`${input} !w-auto`} value={status} onChange={(e) => setStatus(e.target.value)}><option value="all">All statuses</option><option value="Active">Active</option><option value="Closed">Closed</option></select>
        <input className={`${input} min-w-[180px] flex-1`} placeholder="Search title or subject…" value={query} onChange={(e) => setQuery(e.target.value)} />
        <button className={btn} onClick={() => setForm(form === "new" ? "none" : "new")}>{form === "new" ? "Cancel" : "+ Create assignment"}</button>
      </div>
      {form === "new" && <AssignmentForm onDone={() => setForm("none")} />}
      {groups.length === 0 && <Card><Empty>No assignments for this filter.</Empty></Card>}
      <div className="space-y-6">
        {groups.map(({ g, items }) => (
          <section key={g}>
            <div className="mb-2 flex items-center gap-3"><h2 className="text-lg font-bold text-[#23405F]">{standardLabel(g)}</h2><span className={pill}>{items.length} assignment{items.length === 1 ? "" : "s"}</span><span className="text-sm text-[#8CA0B5]">{students.filter((s) => Number(s.cls) === g).length} of your students</span></div>
            <Card>
              {items.map((x) => (
                  <Row key={x.id} title={<>{x.title} {x.status === "Closed" && <span className={pill}>Closed</span>}</>}
                    sub={`${x.subject} · Due ${fmtDate(x.due)} · ${x.marks} marks`}>
                    <div className="flex flex-wrap gap-2">
                      <button onClick={() => setOpenId(x.id)} className={btn}>Details</button>
                      <button onClick={() => updateAssignment(x.id, { status: x.status === "Active" ? "Closed" : "Active" })} className={btnLight}>{x.status === "Active" ? "Close" : "Reopen"}</button>
                      <button onClick={() => { if (confirm(`Delete “${x.title}” and its submissions?`)) deleteAssignment(x.id); }} className={`${btnLight} !text-red-500`}>Delete</button>
                    </div>
                  </Row>
              ))}
            </Card>
          </section>
        ))}
      </div>
    </>
  );
}

