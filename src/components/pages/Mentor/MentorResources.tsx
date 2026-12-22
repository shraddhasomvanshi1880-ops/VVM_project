// Mentor "Resources" tab: upload video lectures (link or file) and notes / study material, choose the class,
// publish them for the students of that standard, and edit or delete them later.
import { useRef, useState, type FormEvent } from "react";
import { MAX_RESOURCE_FILE, addLecture, deleteLecture, groupBySubject, readFile, setLectureStatus, standardLabel, STANDARDS, subjectKey, subjectsOf, updateLecture, type Attachment, type Lecture } from "../../lib/classroom";
import { NotesDocument, VideoPlayer } from "../../components/ResourceView";
import { Back, Card, Empty, Field, PageHead, Row, btn, btnLight, fmtDate, fmtSize, input, pill, pillAmber, pillGreen } from "./parts";
import { StandardSelect } from "./MentorPages";
import { useMentor } from "./hooks";
import { isSharedResource, useAdminResources } from "../../lib/adminResources";
import SharedAdminResources from "../../components/SharedAdminResources";

const NOTE_TYPES = ".pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.txt,.png,.jpg,.jpeg";
const COMMON_SUBJECTS = ["Maths", "Science", "Physics", "Chemistry", "Biology", "English", "Social Science", "Computer Science"];

function ResourceForm({ initial, onDone }: { initial?: Lecture; onDone: () => void }) {
  const { sid, resources } = useMentor();
  // suggest the subjects already used, so one subject is not typed in two different ways
  const subjectOptions = [...new Set([...subjectsOf(resources), ...COMMON_SUBJECTS])];
  const [type, setType] = useState<Lecture["type"]>(initial?.type ?? "video");
  const [title, setTitle] = useState(initial?.title ?? ""); const [subject, setSubject] = useState(initial?.subject ?? "");
  const [standard, setStandard] = useState(String(initial?.standard ?? 10)); const [description, setDescription] = useState(initial?.description ?? "");
  const [duration, setDuration] = useState(initial?.duration ?? "");
  const [source, setSource] = useState<"url" | "file">(initial?.type === "video" && initial.file ? "file" : "url");
  const [videoUrl, setVideoUrl] = useState(initial?.videoUrl ?? ""); const [file, setFile] = useState<Attachment | undefined>(initial?.file);
  const [error, setError] = useState(""); const pick = useRef<HTMLInputElement>(null);

  const chooseFile = async (f?: File) => {
    if (!f) return;
    try { setFile(await readFile(f, MAX_RESOURCE_FILE)); setError(""); } catch (e) { setError(e instanceof Error ? e.message : "Could not read the file."); }
    if (pick.current) pick.current.value = "";
  };
  const save = (status: Lecture["status"]) => (e?: FormEvent) => {
    e?.preventDefault();
    const useFile = type === "notes" || source === "file";
    const data = { mentorSid: sid, type, title: title.trim(), subject: subject.trim(), standard: Number(standard), description: description.trim(), duration: duration.trim(), status,
      videoUrl: type === "video" && !useFile ? videoUrl.trim() : undefined, file: useFile ? file : undefined, content: initial?.content };
    const err = initial ? updateLecture(initial.id, data) : addLecture(data);
    if (err) return setError(err);
    onDone();
  };
  const seg = (active: boolean) => `rounded-xl px-4 py-2 text-sm font-semibold ${active ? "bg-[#4A90E2] text-white" : "border border-[#D8E8F7] bg-white text-[#46627F] hover:bg-[#DCEEFF]"}`;
  return (
    <form onSubmit={save(initial?.status ?? "Published")} className="mb-6 space-y-4 rounded-2xl border border-[#D8E8F7] bg-[#F8FBFF] p-5">
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => { setType("video"); setFile(undefined); }} className={seg(type === "video")}>Video lecture</button>
        <button type="button" onClick={() => { setType("notes"); setFile(undefined); }} className={seg(type === "notes")}>PDF notes / study material</button>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Field label="Title" className="lg:col-span-2"><input required value={title} onChange={(e) => setTitle(e.target.value)} className={input} /></Field>
        <Field label="Subject">
          <input required list="resource-subjects" value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="e.g. Maths" className={input} />
          <datalist id="resource-subjects">{subjectOptions.map((s) => <option key={s} value={s} />)}</datalist>
        </Field>
        <Field label="Class"><select value={standard} onChange={(e) => setStandard(e.target.value)} className={input}>{STANDARDS.map((g) => <option key={g} value={g}>{standardLabel(g)}</option>)}</select></Field>
        <Field label="Description" className="sm:col-span-2 lg:col-span-3"><textarea required rows={3} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="What will students learn from this?" className={input} /></Field>
        <Field label={type === "video" ? "Duration (optional)" : "Length (optional)"}><input value={duration} onChange={(e) => setDuration(e.target.value)} placeholder={type === "video" ? "e.g. 42 min" : "e.g. 18 pages"} className={input} /></Field>
      </div>

      {type === "video" ? (
        <div>
          <div className="mb-2 flex gap-2"><button type="button" onClick={() => setSource("url")} className={seg(source === "url")}>Video link</button><button type="button" onClick={() => setSource("file")} className={seg(source === "file")}>Upload video file</button></div>
          {source === "url"
            ? <><input type="url" value={videoUrl} onChange={(e) => setVideoUrl(e.target.value)} placeholder="https://www.youtube.com/watch?v=…  or a Vimeo / .mp4 link" className={input} /><p className="mt-1 text-xs text-[#8CA0B5]">YouTube and Vimeo links play inside the portal. Use a link for long videos.</p></>
            : <><input ref={pick} type="file" accept="video/*" onChange={(e) => chooseFile(e.target.files?.[0])} className="block w-full text-sm text-[#46627F] file:mr-3 file:rounded-xl file:border-0 file:bg-[#DCEEFF] file:px-4 file:py-2 file:font-semibold file:text-[#2F6DB5]" /><p className="mt-1 text-xs text-[#8CA0B5]">Uploaded files are limited to {MAX_RESOURCE_FILE / 1e6} MB while data is kept in the browser.</p></>}
        </div>
      ) : (
        <div>
          <input ref={pick} type="file" accept={NOTE_TYPES} onChange={(e) => chooseFile(e.target.files?.[0])} className="block w-full text-sm text-[#46627F] file:mr-3 file:rounded-xl file:border-0 file:bg-[#DCEEFF] file:px-4 file:py-2 file:font-semibold file:text-[#2F6DB5]" />
          <p className="mt-1 text-xs text-[#8CA0B5]">PDF works best (students read it in the portal). Other documents can be downloaded. Up to {MAX_RESOURCE_FILE / 1e6} MB.</p>
        </div>
      )}
      {file && (type === "notes" || source === "file") && (
        <div className="flex items-center justify-between rounded-lg border border-[#D8E8F7] bg-white px-3 py-1.5 text-sm"><span>{file.name} <span className="text-xs text-[#8CA0B5]">{fmtSize(file.size)}</span></span><button type="button" onClick={() => setFile(undefined)} className="text-xs font-semibold text-red-500">Remove</button></div>
      )}
      {error && <p className="rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-600">{error}</p>}
      <div className="flex flex-wrap gap-2">
        {initial ? <button type="submit" className={btn}>Save changes</button> : <>
          <button type="submit" className={btn}>Publish to {standardLabel(standard)}</button>
          <button type="button" onClick={() => save("Draft")()} className={btnLight}>Save as draft</button></>}
        <button type="button" onClick={onDone} className={btnLight}>Cancel</button>
      </div>
    </form>
  );
}

function Preview({ lec, onBack }: { lec: Lecture; onBack: () => void }) {
  return (
    <div className="space-y-6">
      <Back onClick={onBack} />
      <Card>
        <div className="mb-4 flex flex-wrap items-center gap-2"><span className={lec.status === "Published" ? pillGreen : pillAmber}>{lec.status}</span><span className={pill}>{standardLabel(lec.standard)}</span><span className={pill}>{lec.type === "video" ? "Video lecture" : "Study material"}</span></div>
        <h2 className="text-2xl font-bold text-[#23405F]">{lec.title}</h2>
        <p className="mt-1 text-sm text-[#6B7F95]">{lec.subject}{lec.duration ? ` · ${lec.duration}` : ""} · updated {fmtDate(lec.updatedAt)}</p>
        <p className="mt-3 whitespace-pre-line text-[#46627F]">{lec.description}</p>
        <p className="mt-3 text-xs text-[#8CA0B5]">This is a preview of what students in {standardLabel(lec.standard)} {lec.status === "Published" ? "see" : "will see once you publish it"}.</p>
      </Card>
      <div className="overflow-hidden rounded-2xl border border-[#D8E8F7] bg-white p-5 shadow-sm">{lec.type === "video" ? <div className="-m-5"><VideoPlayer lec={lec} /></div> : <NotesDocument doc={lec} />}</div>
    </div>
  );
}

export function ResourcesTab() {
  const { resources, students } = useMentor();
  const { resources: adminResources, loadError } = useAdminResources();
  const [std, setStd] = useState("all"); const [type, setType] = useState("all"); const [status, setStatus] = useState("all"); const [query, setQuery] = useState(""); const [subj, setSubj] = useState("all");
  const [form, setForm] = useState<"none" | "new" | number>("none"); const [openId, setOpenId] = useState<number | null>(null);
  const editing = typeof form === "number" ? resources.find((r) => r.id === form) : undefined;
  const open = resources.find((r) => r.id === openId);
  if (open) return <Preview lec={open} onBack={() => setOpenId(null)} />;
  if (editing) return <><PageHead eyebrow="Resources" title="Edit resource" /><ResourceForm initial={editing} onDone={() => setForm("none")} /></>;

  const subjectList = subjectsOf(resources);
  const activeSubj = subjectList.includes(subj) ? subj : "all";
  const list = resources.filter((r) => (std === "all" || r.standard === Number(std)) && (activeSubj === "all" || subjectKey(r.subject) === subjectKey(activeSubj)) && (type === "all" || r.type === type) && (status === "all" || r.status === status) && `${r.title} ${r.subject}`.toLowerCase().includes(query.toLowerCase()));
  const groups = STANDARDS.map((g) => ({ g, items: list.filter((r) => r.standard === g).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt) || b.id - a.id) })).filter((x) => x.items.length);
  return (
    <>
      <PageHead eyebrow="Resources" title="Lectures & study material" sub="Upload a video or notes, pick the class and publish it. Only students of that standard assigned to you can see published items." />
      <div className="mb-5 flex flex-wrap gap-2">
        <StandardSelect value={std} onChange={setStd} />
        <select aria-label="Subject" className={`${input} !w-auto`} value={activeSubj} onChange={(e) => setSubj(e.target.value)}><option value="all">All subjects</option>{subjectList.map((s) => <option key={s} value={s}>{s}</option>)}</select>
        <select aria-label="Type" className={`${input} !w-auto`} value={type} onChange={(e) => setType(e.target.value)}><option value="all">All types</option><option value="video">Video lectures</option><option value="notes">Notes & study material</option></select>
        <select aria-label="Status" className={`${input} !w-auto`} value={status} onChange={(e) => setStatus(e.target.value)}><option value="all">All statuses</option><option value="Published">Published</option><option value="Draft">Draft</option></select>
        <input className={`${input} min-w-[180px] flex-1`} placeholder="Search title or subject…" value={query} onChange={(e) => setQuery(e.target.value)} />
        <button className={btn} onClick={() => setForm(form === "new" ? "none" : "new")}>{form === "new" ? "Cancel" : "+ Add resource"}</button>
      </div>
      {form === "new" && <ResourceForm onDone={() => setForm("none")} />}
      {loadError && <p role="alert" className="my-4 text-sm text-red-600">{loadError}</p>}
      {status !== "Draft" && <div className="mb-6"><SharedAdminResources resources={adminResources.filter((r) =>
        isSharedResource(r) && (type === "all" || (type === "video" && r.type === "Video") || (type === "notes" && (r.type === "PDF" || r.type === "Document"))) &&
        (activeSubj === "all" || subjectKey(r.subject) === subjectKey(activeSubj)) &&
        `${r.title} ${r.subject}`.toLowerCase().includes(query.toLowerCase()))} /></div>}
      {groups.length === 0 && <Card><Empty>{resources.length === 0 ? "You have not uploaded anything yet. Use “Add resource” to share a video lecture or notes with a class." : "No resources match this filter."}</Empty></Card>}
      <div className="space-y-6">
        {groups.map(({ g, items }) => (
          <section key={g}>
            <div className="mb-2 flex items-center gap-3"><h2 className="text-lg font-bold text-[#23405F]">{standardLabel(g)}</h2><span className={pill}>{items.length} item{items.length === 1 ? "" : "s"}</span><span className="text-sm text-[#8CA0B5]">{students.filter((s) => Number(s.cls) === g).length} of your students</span></div>
            <Card>
              {groupBySubject(items).map((sg) => (
                <div key={sg.subject} className="mb-4 last:mb-0">
                  <div className="mb-1 flex items-center gap-2 border-b border-[#D8E8F7] pb-1.5"><h3 className="text-sm font-bold uppercase tracking-wider text-[#4A90E2]">{sg.subject}</h3><span className="text-xs text-[#8CA0B5]">{sg.items.length} item{sg.items.length === 1 ? "" : "s"}</span></div>
              {sg.items.map((r) => (
                <Row key={r.id} title={<>{r.title} <span className={r.status === "Published" ? pillGreen : pillAmber}>{r.status}</span> <span className={pill}>{r.type === "video" ? "Video" : "Notes"}</span></>}
                  sub={`${r.subject}${r.duration ? ` · ${r.duration}` : ""} · ${r.type === "video" ? (r.file ? `file: ${r.file.name}` : "video link") : r.file ? `file: ${r.file.name} (${fmtSize(r.file.size)})` : "text notes"} · updated ${fmtDate(r.updatedAt)}`}>
                  <div className="flex flex-wrap gap-2">
                    <button onClick={() => setOpenId(r.id)} className={btnLight}>Preview</button>
                    <button onClick={() => setLectureStatus(r.id, r.status === "Published" ? "Draft" : "Published")} className={btn}>{r.status === "Published" ? "Unpublish" : "Publish"}</button>
                    <button onClick={() => setForm(r.id)} className={btnLight}>Edit</button>
                    <button onClick={() => { if (confirm(`Delete “${r.title}”? Students will lose access.`)) deleteLecture(r.id); }} className={`${btnLight} !text-red-500`}>Delete</button>
                  </div>
                </Row>
              ))}
                </div>
              ))}
            </Card>
          </section>
        ))}
      </div>
    </>
  );
}
