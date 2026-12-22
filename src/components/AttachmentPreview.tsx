import { lazy, Suspense, useEffect, useMemo, useState } from "react";
import { Download, ExternalLink, X } from "lucide-react";
import { useStudentT } from "../lib/useStudentT";
import { fileSizeLabel, safeImage } from "../lib/resourceFiles";
import { useObjectUrl } from "../lib/useObjectUrl";

const PdfPreview = lazy(() => import("./PdfPreview"));
const action = "inline-flex items-center justify-center gap-2 rounded-xl bg-[#EAF4FF] px-4 py-3 text-sm font-semibold text-[#2F6DB5] hover:bg-[#DCEEFF]";

function TextContent({ blob }: { blob: Blob }) {
  const { t } = useStudentT();
  const [text, setText] = useState<string | null>(null);
  useEffect(() => {
    let active = true;
    void blob.slice(0, 65536).text().then((value) => { if (active) setText(value); }).catch(() => { if (active) setText(""); });
    return () => { active = false; };
  }, [blob]);
  return <div className="rounded-xl border border-[#D8E8F7] bg-[#F8FBFF] p-3"><pre className="max-h-[42dvh] overflow-auto whitespace-pre-wrap break-words text-sm text-[#23405F]">{text ?? t("Loading attachment...")}</pre>
    {blob.size > 65536 && <p className="mt-2 text-xs text-[#6B7F95]">{t("Preview shortened. Download the original file for the complete document.")}</p>}
  </div>;
}

/** View student-submitted bytes, not only the stored filename or file type. */
export default function AttachmentPreview({ name, blob, onClose }: { name: string; blob: Blob; onClose: () => void }) {
  const { t } = useStudentT();
  const isPdf = blob.type === "application/pdf" || /\.pdf$/i.test(name);
  const isImage = safeImage(name) || /^(image\/(png|jpeg|gif|webp|bmp))$/i.test(blob.type);
  const isVideo = blob.type.startsWith("video/") || /\.(mp4|webm|ogg|mov|m4v)$/i.test(name);
  const isText = blob.type.startsWith("text/") || /\.(txt|csv|md|py|js|ts|tsx|jsx|java|c|cpp|h|css|html|json|sql|xml|log)$/i.test(name);
  // Never open untrusted HTML/files in a same-origin tab. PDF opens with PDF MIME type only.
  const typedBlob = useMemo(() => isPdf ? blob.slice(0, blob.size, "application/pdf") : blob, [blob, isPdf]);
  const url = useObjectUrl(typedBlob);
  useEffect(() => {
    const key = (event: KeyboardEvent) => { if (event.key === "Escape") onClose(); };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [onClose]);

  return <div className="fixed inset-0 z-[200] flex items-center justify-center overflow-y-auto bg-slate-900/40 p-4" onClick={onClose}>
    <div role="dialog" aria-modal="true" aria-labelledby="attachment-preview-title" className="my-auto max-h-[90dvh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white p-5 shadow-2xl sm:p-6" onClick={(e) => e.stopPropagation()}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0"><h2 id="attachment-preview-title" className="text-xl font-bold text-[#23405F]">{t("Attachment preview")}</h2><p className="mt-1 break-all text-sm font-semibold text-[#46627F]">{name}</p><p className="mt-1 text-xs text-[#6B7F95]">{fileSizeLabel(blob.size)}</p></div>
        <button type="button" onClick={onClose} aria-label={t("Close")} className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-[#6B7F95] hover:bg-[#DCEEFF]"><X size={18} /></button>
      </div>
      <div className="mt-5 space-y-4">
        {isPdf ? <Suspense fallback={<p className="text-sm text-[#6B7F95]">{t("Loading PDF preview...")}</p>}><PdfPreview file={typedBlob} /></Suspense> :
          isImage && url ? <img src={url} alt={name} className="mx-auto max-h-[54dvh] max-w-full rounded-lg object-contain" /> :
          isVideo && url ? <video src={url} controls playsInline preload="metadata" className="max-h-[54dvh] w-full rounded-lg bg-black" /> :
          isText ? <TextContent blob={blob} /> :
          <p className="rounded-xl bg-[#F8FBFF] p-4 text-sm text-[#6B7F95]">{t("Download the original document to open it in a compatible application.")}</p>}
        <div className="flex flex-wrap gap-2">
          {isPdf && url && <a className={action} href={url} target="_blank" rel="noopener noreferrer"><ExternalLink size={16} />{t("Open PDF")}</a>}
          {url && <a className={action} href={url} download={name}><Download size={16} />{t("Download file")}</a>}
          <button type="button" onClick={onClose} className="rounded-xl bg-[#4A90E2] px-5 py-3 text-sm font-semibold text-white">{t("Close")}</button>
        </div>
      </div>
    </div>
  </div>;
}
