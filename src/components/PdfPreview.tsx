import { useEffect, useRef, useState } from "react";
import { getDocument, GlobalWorkerOptions, type PDFDocumentProxy, type RenderTask } from "pdfjs-dist";
import workerUrl from "pdfjs-dist/build/pdf.worker.min.mjs?url";
import { useStudentT } from "../lib/useStudentT";

GlobalWorkerOptions.workerSrc = workerUrl;

/** Render actual PDF pages into a canvas, including on browsers without a native PDF viewer. */
export default function PdfPreview({ file }: { file: Blob }) {
  const { t } = useStudentT();
  const [doc, setDoc] = useState<PDFDocumentProxy | null>(null);
  const [page, setPage] = useState(1);
  const [rendered, setRendered] = useState(0);
  const [error, setError] = useState(false);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    let active = true;
    let task: ReturnType<typeof getDocument> | undefined;
    void file.arrayBuffer().then(async (buffer) => {
      if (!active) return;
      task = getDocument({ data: new Uint8Array(buffer), useSystemFonts: true, useWasm: false });
      const document = await task.promise;
      if (active) setDoc(document);
    }).catch(() => { if (active) setError(true); });
    return () => { active = false; void task?.destroy().catch(() => {}); };
  }, [file]);

  useEffect(() => {
    if (!doc) return;
    let active = true;
    let rendering: RenderTask | undefined;
    void doc.getPage(page).then(async (pdfPage) => {
      if (!active || !canvas.current) return;
      const base = pdfPage.getViewport({ scale: 1 });
      const scale = Math.min(1.8, 1400 / Math.max(base.width, base.height));
      const viewport = pdfPage.getViewport({ scale });
      const target = canvas.current;
      target.width = Math.ceil(viewport.width);
      target.height = Math.ceil(viewport.height);
      rendering = pdfPage.render({ canvas: target, viewport });
      await rendering.promise;
      if (active) setRendered(page);
    }).catch(() => { if (active) setError(true); });
    return () => { active = false; rendering?.cancel(); };
  }, [doc, page]);

  return <div className="space-y-3 rounded-xl border border-[#D8E8F7] bg-[#F8FBFF] p-3">
    <div className="flex flex-wrap items-center justify-between gap-2">
      <p className="text-sm font-semibold text-[#23405F]">{t("PDF preview")}</p>
      {doc && !error && <div className="flex items-center gap-2 text-sm">
        <button type="button" aria-label={t("Previous page")} disabled={page <= 1 || rendered !== page} onClick={() => setPage((n) => n - 1)} className="rounded-lg border border-[#D8E8F7] px-3 py-1.5 font-semibold text-[#46627F] disabled:opacity-40">‹</button>
        <span className="tabular-nums text-[#46627F]">{page} / {doc.numPages}</span>
        <button type="button" aria-label={t("Next page")} disabled={page >= doc.numPages || rendered !== page} onClick={() => setPage((n) => n + 1)} className="rounded-lg border border-[#D8E8F7] px-3 py-1.5 font-semibold text-[#46627F] disabled:opacity-40">›</button>
      </div>}
    </div>
    {error ? <p role="status" className="text-sm text-[#6B7F95]">{t("PDF preview is unavailable. Open or download the original file below.")}</p> : <>
      {rendered !== page && <p role="status" className="text-sm text-[#6B7F95]">{t("Loading PDF preview...")}</p>}
      <div className={`max-h-[42dvh] overflow-auto rounded-lg bg-white ${rendered !== page ? "hidden" : ""}`}>
        <canvas ref={canvas} aria-label={`${t("PDF page")} ${page}`} data-rendered-page={rendered} className="mx-auto block h-auto max-w-full" />
      </div>
    </>}
  </div>;
}
