import { lazy, Suspense, useEffect, useState } from "react";
import { Download, ExternalLink, X, Paperclip } from "lucide-react";
import { safeResourceUrl } from "../lib/adminResources";
import { videoSource } from "../lib/classroom";
import type { ResourcePreview } from "../lib/mentorResourceReview";
import { fileSizeLabel, plainTextFile, safeImage } from "../lib/resourceFiles";
import { useStudentT } from "../lib/useStudentT";

const PdfPreview = lazy(() => import("./PdfPreview"));
const action = "flex items-center justify-center gap-2 rounded-xl bg-[#EAF4FF] px-4 py-3 text-sm font-semibold text-[#2F6DB5] hover:bg-[#DCEEFF]";

function useBlobUrl(file?: Blob, pdf = false) {
  const [url, setUrl] = useState("");
  useEffect(() => {
    if (!file) return;
    // A file identified as PDF must not be opened with a potentially active HTML MIME type.
    const objectUrl = URL.createObjectURL(pdf ? file.slice(0, file.size, "application/pdf") : file);
    let active = true;
    queueMicrotask(() => { if (active) setUrl(objectUrl); });
    return () => { active = false; URL.revokeObjectURL(objectUrl); };
  }, [file, pdf]);
  return file ? url : "";
}

function TextPreview({ file }: { file: Blob }) {
  const { t } = useStudentT();
  const [content, setContent] = useState<string | null>(null);
  useEffect(() => {
    let active = true;
    void file.slice(0, 65_536).text().then((text) => { if (active) setContent(text); })
      .catch(() => { if (active) setContent(""); });
    return () => { active = false; };
  }, [file]);
  return <div className="rounded-xl border border-[#D8E8F7] bg-[#F8FBFF] p-3">
    <pre className="max-h-[35dvh] overflow-auto whitespace-pre-wrap break-words text-sm text-[#23405F]">{content ?? t("Loading attachment...")}</pre>
    {file.size > 65_536 && <p className="mt-2 text-xs text-[#6B7F95]">{t("Preview shortened. Download the original file for the complete document.")}</p>}
  </div>;
}

/** Same viewer for admin uploads and reviews of actual mentor attachments. */
export default function AdminResourceDetail({ resource, onClose, onEdit }: { resource: ResourcePreview; onClose: () => void; onEdit?: () => void }) {
  const { t } = useStudentT();
  const blobUrl = useBlobUrl(resource.file, resource.type === "PDF");
  const external = resource.url && safeResourceUrl(resource.url);
  const video = resource.type === "Video" && external ? videoSource(external) : null;
  const name = resource.fileName || (resource.type === "PDF" ? "resource.pdf" : "resource");
  useEffect(() => {
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [onClose]);
  const details = [
    [t("Type"), t(resource.type)], [t("Subject"), resource.subject], [t("Status"), t(resource.status)],
    ...(resource.mentor ? [[t("Uploaded by"), resource.mentor.name + " (" + resource.mentor.sid + ")"], [t("Class"), t(`Standard ${resource.mentor.standard}`)]] : [[t("Uploaded by"), t("Admin")]]),
  ];
  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center overflow-y-auto bg-slate-900/40 p-4" onClick={onClose}>
      <div role="dialog" aria-modal="true" aria-labelledby="resource-detail-title" className="my-auto max-h-[90dvh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white p-5 shadow-2xl sm:p-6" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-start justify-between gap-3">
          <div><h2 id="resource-detail-title" className="text-xl font-bold text-[#23405F]">{t("Resource Details")}</h2><p className="mt-1 text-xs text-[#6B7F95]">{resource.id}</p></div>
          <button type="button" onClick={onClose} aria-label={t("Close")} className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-[#6B7F95] hover:bg-[#DCEEFF]"><X size={18} /></button>
        </div>
        <div className="mt-5 space-y-4">
          <div className="rounded-xl bg-[#F8FBFF] p-4"><p className="text-xs text-[#8CA0B5]">{t("Title")}</p><p className="mt-1 break-words font-semibold text-[#23405F]">{resource.title}</p></div>
          <div className="grid grid-cols-2 gap-3">
            {details.map(([label, value]) => <div key={label} className="rounded-xl bg-[#F8FBFF] p-3"><p className="text-xs text-[#8CA0B5]">{label}</p><p className="mt-1 break-words font-semibold text-[#23405F]">{value}</p></div>)}
          </div>
          {resource.description && <p className="whitespace-pre-wrap text-sm text-[#46627F]">{resource.description}</p>}
          {resource.content && <div className="whitespace-pre-wrap break-words rounded-xl bg-[#F8FBFF] p-4 text-sm text-[#23405F]">{resource.content}</div>}
          {resource.file && <div className="flex min-w-0 items-center gap-3 rounded-xl border border-[#D8E8F7] p-3">
            <Paperclip size={20} className="shrink-0 text-[#4A90E2]" />
            <div className="min-w-0"><p className="break-all text-sm font-semibold text-[#23405F]">{name}</p><p className="text-xs text-[#6B7F95]">{fileSizeLabel(resource.file.size)}</p></div>
          </div>}
          {resource.file && !blobUrl && <p className="text-sm text-[#6B7F95]">{t("Loading attachment...")}</p>}
          {resource.file && blobUrl && resource.type === "PDF" && <>
            <Suspense fallback={<p className="text-sm text-[#6B7F95]">{t("Loading PDF preview...")}</p>}><PdfPreview file={resource.file} /></Suspense>
            <div className="grid gap-2 sm:grid-cols-2">
              <a className={action} href={blobUrl} target="_blank" rel="noopener noreferrer"><ExternalLink size={17} />{t("Open PDF")}</a>
              <a className={action} href={blobUrl} download={name}><Download size={17} />{t("Download PDF")}</a>
            </div>
          </>}
          {resource.type === "Document" && blobUrl && <>
            {safeImage(name) ? <img src={blobUrl} alt={name} className="mx-auto max-h-[42dvh] max-w-full rounded-xl object-contain" /> :
              plainTextFile(name) && resource.file ? <TextPreview file={resource.file} /> :
              <p className="text-sm text-[#6B7F95]">{t("Download the original document to open it in a compatible application.")}</p>}
            <a className={action} href={blobUrl} download={name}><Download size={17} />{t("Download file")}</a>
          </>}
          {resource.type === "Video" && (blobUrl || video?.kind === "file") &&
            <video controls playsInline preload="metadata" className="max-h-[45vh] w-full rounded-xl bg-black" src={blobUrl || video?.src} />}
          {resource.type === "Video" && !blobUrl && video?.kind === "embed" &&
            <iframe title={resource.title} src={video.src} allow="accelerometer; encrypted-media; picture-in-picture; fullscreen" allowFullScreen className="aspect-video w-full rounded-xl bg-black" />}
          {resource.type === "Video" && blobUrl && <a className={action} href={blobUrl} download={resource.fileName || "video"}><Download size={17} />{t("Download video")}</a>}
          {external && <a href={external} target="_blank" rel="noopener noreferrer" className={action}><ExternalLink size={17} />{t("Open resource link")}</a>}
          {!resource.file && !external && !resource.content && <div className="space-y-2 rounded-xl bg-[#F8FBFF] p-4 text-sm text-[#6B7F95]">
            <p>{t("No file or link is attached to this resource yet.")}</p>
            {onEdit && <button type="button" onClick={onEdit} className={action}><Paperclip size={17} />Attach file or link</button>}
          </div>}
          <button type="button" onClick={onClose} className="w-full rounded-xl bg-[#4A90E2] px-5 py-3 font-semibold text-white hover:bg-[#3B7FCB]">{t("Close")}</button>
        </div>
      </div>
    </div>
  );
}
