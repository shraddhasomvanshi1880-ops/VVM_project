import { useMemo, useState } from "react";
import { useStudentT } from "../lib/useStudentT";
import { Download, Eye, FileText } from "lucide-react";
import { fileSizeLabel } from "../lib/resourceFiles";
import { decodeResourceAttachment } from "../lib/adminResources";
import { useObjectUrl } from "../lib/useObjectUrl";
import type { Attachment } from "../lib/classroom";
import AttachmentPreview from "./AttachmentPreview";

function FileRow({ file, onView }: { file: Attachment; onView: (file: { name: string; blob: Blob }) => void }) {
  const { t } = useStudentT();
  const blob = useMemo(() => decodeResourceAttachment(file.data, file.type), [file.data, file.type]);
  const url = useObjectUrl(blob);
  const button = "inline-flex items-center gap-1.5 rounded-lg border border-[#D8E8F7] bg-white px-3 py-2 text-xs font-semibold text-[#2F6DB5] hover:bg-[#DCEEFF]";
  return <li className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#D8E8F7] bg-[#F8FBFF] p-3">
    <div className="flex min-w-0 flex-1 items-center gap-2"><FileText size={18} className="shrink-0 text-[#4A90E2]" /><div className="min-w-0">
      <p className="break-all text-sm font-semibold text-[#23405F]">{file.name}</p>
      {blob ? <p className="text-xs text-[#6B7F95]">{fileSizeLabel(blob.size)}</p> : <p className="text-xs text-[#6B7F95]">{t("Original file not available. Please upload it again.")}</p>}
    </div></div>
    {blob && <div className="flex shrink-0 flex-wrap items-center gap-2">
      <button type="button" onClick={() => onView({ name: file.name, blob })} className={button}><Eye size={15} />{t("View file")}</button>
      {url && <a href={url} download={file.name} className={button}><Download size={15} />{t("Download file")}</a>}
    </div>}
  </li>;
}

/** Explicit view and download for real uploads. Legacy metadata without bytes is labelled honestly. */
export default function FileLinks({ files, empty = "No files attached." }: { files: Attachment[]; empty?: string }) {
  const { t } = useStudentT();
  const [selected, setSelected] = useState<{ name: string; blob: Blob } | null>(null);
  if (!files.length) return <p className="text-sm text-[#8CA0B5]">{t(empty)}</p>;
  return <>
    <ul className="space-y-2">{files.map((file, index) => <FileRow key={`${file.name}:${index}`} file={file} onView={setSelected} />)}</ul>
    {selected && <AttachmentPreview key={selected.name} name={selected.name} blob={selected.blob} onClose={() => setSelected(null)} />}
  </>;
}
