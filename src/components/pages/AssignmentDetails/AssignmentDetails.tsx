import { useStudentT } from "../../lib/useStudentT";
import { useRef, useState } from "react";
import { ArrowLeft, CalendarDays, CheckCircle2, Clock3, FileText, Upload } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import FileLinks from "../../components/FileLinks";
import { MAX_FILE, readFile, submitWork, type Attachment } from "../../lib/classroom";
import { useStudentWork } from "../../lib/studentWork";

const card = "rounded-2xl border border-[#D8E8F7] bg-white p-6 shadow-sm";

function timeLeft(iso: string) {
  if (!iso) return "No deadline";
  const days = Math.round((new Date(iso).getTime() - new Date(new Date().toDateString()).getTime()) / 86_400_000);
  return days < 0 ? `${-days} day${days === -1 ? "" : "s"} overdue` : days === 0 ? "Due today" : `${days} day${days === 1 ? "" : "s"}`;
}

function AssignmentDetails() {
  const { t } = useStudentT();
  const { id } = useParams();
  const { me, assignments } = useStudentWork();
  const a = assignments.find((x) => x.id === id);
  const sub = a?.submission;
  const [answer, setAnswer] = useState(sub?.answer ?? "");
  const [files, setFiles] = useState<Attachment[]>(sub?.files ?? []);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const [drag, setDrag] = useState(false);
  const [reading, setReading] = useState(0);
  const pick = useRef<HTMLInputElement>(null);

  if (!a) {
    return (
      <div className="space-y-5">
        <Link to="/student/assignments" className="inline-flex items-center gap-2 text-sm font-semibold text-[#4A90E2] hover:underline"><ArrowLeft size={17} />{t("Back to Assignments")}</Link>
        <div className={card}>{t("This assignment was not found. It may have been removed by your mentor.")}</div>
      </div>
    );
  }
  const marked = a.status === "Marked";
  const locked = marked || a.closed;

  const addFiles = async (list: FileList | null) => {
    if (!list || !list.length) return;
    setReading((n) => n + 1);
    try { const got = await Promise.all([...list].map((file) => readFile(file))); setFiles((f) => [...f, ...got]); setError(""); setDone(false); }
    catch (e) { setError(e instanceof Error ? e.message : "Could not attach the file."); }
    finally { setReading((n) => Math.max(0, n - 1)); }
    if (pick.current) pick.current.value = "";
  };
  const size = (n: number) => (n >= 1e6 ? `${(n / 1e6).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1e3))} KB`);
  const empty = !answer.trim() && files.length === 0;
  const submit = () => {
    if (reading) return;
    const err = submitWork(Number(a.id), me.sid, answer, files);
    if (err) { setError(err); setDone(false); return; }
    setError(""); setDone(true);
  };

  return (
    <div className="space-y-7">
      <Link to="/student/assignments" className="inline-flex items-center gap-2 text-sm font-semibold text-[#4A90E2] hover:underline"><ArrowLeft size={17} />{t("Back to Assignments")}</Link>

      <div className="rounded-2xl border border-[#D8E8F7] bg-white p-7 shadow-sm">
        <div className="flex flex-col gap-5 md:flex-row md:items-start md:justify-between">
          <div className="flex items-start gap-4">
            <div className="rounded-xl bg-[#DCEEFF] p-4"><FileText size={25} className="text-[#4A90E2]" /></div>
            <div>
              <h1 className="text-2xl font-bold text-[#23405F]">{a.title}</h1>
              <p className="mt-2 text-sm text-[#6B7F95]">{a.subject} {t("• Assignment • set by")} {a.mentor}</p>
            </div>
          </div>
          <span className={`w-fit rounded-full px-4 py-2 text-xs font-semibold ${marked ? "bg-emerald-50 text-emerald-600" : a.status === "Submitted" ? "bg-blue-50 text-blue-600" : a.status === "Overdue" ? "bg-red-50 text-red-500" : "bg-[#DCEEFF] text-[#4A90E2]"}`}>
            {marked ? t("Marked") : t(a.status)}{a.closed ? t(" · Closed") : ""}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <div className={card}>
            <h2 className="text-lg font-bold text-[#23405F]">{t("Assignment Description")}</h2>
            <p className="mt-4 whitespace-pre-line leading-7 text-[#46627F]">{a.description}</p>
            <h3 className="mb-2 mt-6 font-semibold text-[#23405F]">{t("Files from your mentor")}</h3>
            <FileLinks files={a.files} empty={t("Your mentor did not attach any files.")} />
          </div>

          {marked && (
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-6">
              <h2 className="text-lg font-bold text-emerald-700">{t("Your marks:")} {a.earned} / {a.marks}</h2>
              <p className="mt-2 text-sm text-emerald-700">{a.feedback || t("Marked by your mentor.")}</p>
            </div>
          )}

          <div className={card}>
            <h2 className="text-lg font-bold text-[#23405F]">{sub ? t("Your submission") : t("Submit Assignment")}</h2>
            {locked ? (
              <div className="mt-4 space-y-3 text-sm text-[#46627F]">
                <p className="rounded-xl bg-[#F8FBFF] p-4">{sub?.answer || t("No written answer.")}</p>
                <FileLinks files={sub?.files ?? []} empty={t("No files were attached.")} />
                {!sub && <p className="text-[#8CA0B5]">{t("This assignment is closed and nothing was submitted.")}</p>}
              </div>
            ) : (
              <>
                <textarea value={answer} onChange={(e) => { setAnswer(e.target.value); setDone(false); }} rows={4} placeholder={t("Type your answer here (optional if you attach a file)")}
                  className="mt-4 w-full rounded-xl border border-[#D8E8F7] bg-[#F8FBFF] p-4 text-sm text-[#23405F] outline-none focus:border-[#4A90E2]" />
                <label
                  onDragOver={(e) => { e.preventDefault(); setDrag(true); }} onDragLeave={() => setDrag(false)}
                  onDrop={(e) => { e.preventDefault(); setDrag(false); addFiles(e.dataTransfer.files); }}
                  className={`mt-4 block cursor-pointer rounded-xl border-2 border-dashed p-8 text-center transition hover:bg-[#DCEEFF] ${drag ? "border-[#4A90E2] bg-[#DCEEFF]" : "border-[#D8E8F7] bg-[#F8FBFF]"}`}>
                  <Upload size={30} className="mx-auto text-[#4A90E2]" />
                  <p className="mt-3 font-semibold text-[#23405F]">{t("Attach your files")}</p>
                  <p className="mt-1 text-sm text-[#6B7F95]">{t("Drag and drop here, or choose files. PDF, images, documents or code – up to")} {MAX_FILE / 1e6} {t("MB each")}</p>
                  <input ref={pick} type="file" multiple className="hidden" onChange={(e) => addFiles(e.target.files)} />
                  <span className="mt-4 inline-block rounded-xl bg-[#4A90E2] px-6 py-3 text-sm font-semibold text-white">{t("Choose Files")}</span>
                </label>
                {files.length > 0 && (
                  <ul className="mt-3 space-y-1.5">{files.map((f, i) => (
                    <li key={i} className="flex items-center justify-between rounded-lg border border-[#D8E8F7] px-3 py-1.5 text-sm text-[#46627F]">
                      <span className="min-w-0 truncate">{f.name} {f.size > 0 && <span className="text-xs text-[#8CA0B5]">· {size(f.size)}</span>}</span>
                      <button type="button" onClick={() => { setFiles(files.filter((_, j) => j !== i)); setDone(false); }} className="ml-3 shrink-0 text-xs font-semibold text-red-500">{t("Remove")}</button>
                    </li>
                  ))}</ul>
                )}
                {reading > 0 && <p role="status" className="mt-3 text-sm text-[#6B7F95]">{t("Reading selected files...")}</p>}
                <button type="button" onClick={submit} disabled={empty || reading > 0}
                  className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-[#4A90E2] px-4 py-3 font-semibold text-white hover:bg-[#3B7FCB] disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto sm:px-8">
                  <Upload size={17} />{sub ? t("Update submission") : t("Submit Assignment")}
                </button>
                {error && <div className="mt-4 rounded-xl bg-red-50 p-4 text-sm font-medium text-red-600">{t(error)}</div>}
                {done && <div className="mt-4 flex items-center gap-2 rounded-xl bg-emerald-50 p-4 text-sm font-medium text-emerald-600"><CheckCircle2 size={18} />{t("Assignment submitted successfully. Your mentor can now mark it.")}</div>}
              </>
            )}
          </div>
        </div>

        <div className="h-fit rounded-2xl border border-[#D8E8F7] bg-white p-6 shadow-sm">
          <h2 className="text-lg font-bold text-[#23405F]">{t("Assignment Info")}</h2>
          <div className="mt-5 space-y-5">
            <div className="flex items-center gap-3"><CalendarDays size={20} className="text-[#4A90E2]" /><div><p className="text-xs text-[#8CA0B5]">{t("Due Date")}</p><p className="text-sm font-semibold text-[#23405F]">{a.dueDate}</p></div></div>
            <div className="flex items-center gap-3"><Clock3 size={20} className="text-[#4A90E2]" /><div><p className="text-xs text-[#8CA0B5]">{t("Time Remaining")}</p><p className="text-sm font-semibold text-[#23405F]">{sub ? t("Submitted") : t(timeLeft(a.dueISO))}</p></div></div>
            <div className="flex items-center gap-3"><FileText size={20} className="text-[#4A90E2]" /><div><p className="text-xs text-[#8CA0B5]">{t("Maximum marks")}</p><p className="text-sm font-semibold text-[#23405F]">{a.marks}</p></div></div>
          </div>
          {sub && !marked && <p className="mt-3 text-xs text-[#8CA0B5]">{t("You can update your work until your mentor marks it.")}</p>}
        </div>
      </div>
    </div>
  );
}

export default AssignmentDetails;
