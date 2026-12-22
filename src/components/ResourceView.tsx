import { lazy, Suspense, useMemo } from "react";
import { useStudentT } from "../lib/useStudentT";
import { decodeResourceAttachment } from "../lib/adminResources";
import { safeImage } from "../lib/resourceFiles";
// Shared by the student pages and the mentor preview: plays a video lecture / shows a notes document.
import { FileText, PlayCircle } from "lucide-react";
import { videoSource, type Lecture } from "../lib/classroom";
import { fmtSize } from "../pages/Mentor/parts";

const wrap = "aspect-video w-full";
const PdfPreview = lazy(() => import("./PdfPreview"));

export function VideoPlayer({ lec }: { lec: Lecture }) {
  const { t } = useStudentT();
  if (lec.file?.data) return <video src={lec.file.data} controls className={`${wrap} bg-black`} />;
  const v = lec.videoUrl ? videoSource(lec.videoUrl) : null;
  if (v?.kind === "embed") return <iframe src={v.src} title={lec.title} allow="accelerometer; encrypted-media; picture-in-picture; fullscreen" allowFullScreen className={`${wrap} bg-black`} />;
  if (v?.kind === "file") return <video src={v.src} controls className={`${wrap} bg-black`} />;
  return (
    <div role="img" aria-label={t("Video player placeholder")} className={`${wrap} flex flex-col items-center justify-center bg-[#23405F] text-center text-white`}>
      <PlayCircle size={64} className="text-white/70" />
      {v ? (
        <>
          <p className="mt-4 text-xl font-semibold">{t("This video opens on its own website")}</p>
          <a href={v.src} target="_blank" rel="noreferrer" className="mt-4 rounded-xl bg-white px-5 py-2.5 text-sm font-semibold text-[#23405F]">{t("Open video")}</a>
        </>
      ) : (
        <>
          <p className="mt-4 text-xl font-semibold">{t("Content will be available soon")}</p>
          <p className="mt-1 max-w-md px-6 text-sm text-blue-100">{t("This lecture has not been uploaded yet.")}</p>
        </>
      )}
    </div>
  );
}

export function NotesDocument({ doc }: { doc: Lecture }) {
  const { t } = useStudentT();
  const f = doc.file;
  const isPdf = !!f && (f.type === "application/pdf" || /\.pdf$/i.test(f.name));
  const pdf = useMemo(() => isPdf ? decodeResourceAttachment(f?.data, "application/pdf") : undefined, [isPdf, f?.data]);
  return (
    <>
      {doc.content && <div className="space-y-4 leading-8 text-[#23405F]">{doc.content.split(/\n{2,}/).map((p, i) => <p key={i} className="whitespace-pre-line">{p}</p>)}</div>}
      {f?.data && (
        <div className={doc.content ? "mt-8" : ""}>
          {isPdf && pdf && <Suspense fallback={<p className="text-sm text-[#6B7F95]">{t("Loading PDF preview...")}</p>}><PdfPreview file={pdf} /></Suspense>}
          {!isPdf && safeImage(f.name) && <img src={f.data} alt={f.name} className="mx-auto max-h-[55vh] max-w-full rounded-xl object-contain" />}
          <a href={f.data} download={f.name} className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[#4A90E2] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#3B7FCB]"><FileText size={16} />{t("Download")} {f.name} <span className="font-normal opacity-80">({fmtSize(f.size)})</span></a>
        </div>
      )}
      {!doc.content && !f?.data && (
        <div className="flex flex-col items-center rounded-xl border border-dashed border-[#D8E8F7] bg-[#F8FBFF] py-16 text-center">
          <FileText size={44} className="text-[#8CA0B5]" />
          <p className="mt-4 text-lg font-semibold text-[#23405F]">{t("Content will be available soon")}</p>
          <p className="mt-1 max-w-sm px-4 text-sm text-[#6B7F95]">{t("These notes have not been uploaded yet.")}</p>
        </div>
      )}
    </>
  );
}
