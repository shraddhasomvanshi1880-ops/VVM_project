import { useState } from "react";
import { FileText, Link as LinkIcon, PlayCircle } from "lucide-react";
import type { AdminResource } from "../lib/adminResources";
import { useStudentT } from "../lib/useStudentT";
import AdminResourceDetail from "./AdminResourceDetail";

export default function SharedAdminResources({ resources }: { resources: AdminResource[] }) {
  const { t } = useStudentT();
  const [selected, setSelected] = useState<AdminResource | null>(null);
  if (!resources.length) return null;
  return (
    <section className="space-y-4">
      <div><h2 className="text-xl font-bold text-[#23405F]">{t("Resources from Admin")}</h2>
        <p className="mt-1 text-sm text-[#6B7F95]">{t("Published study material, videos and links available to everyone.")}</p></div>
      {resources.map((r) => {
        const Icon = r.type === "Video" ? PlayCircle : r.type === "Link" ? LinkIcon : FileText;
        return <div key={r.id} className="flex flex-col gap-4 rounded-2xl border border-[#D8E8F7] bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 items-center gap-4"><div className="shrink-0 rounded-xl bg-[#DCEEFF] p-3"><Icon size={22} className="text-[#4A90E2]" /></div>
            <div className="min-w-0"><h3 className="break-words font-semibold text-[#23405F]">{r.title}</h3><p className="mt-1 text-sm text-[#6B7F95]">{r.subject} · {t(r.type)}</p></div></div>
          <button type="button" className="shrink-0 rounded-xl bg-[#4A90E2] px-5 py-3 text-center text-sm font-semibold text-white hover:bg-[#3B7FCB]" onClick={() => setSelected(r)}>{t("View resource")}</button>
        </div>;
      })}
      {selected && <AdminResourceDetail key={selected.id} resource={selected} onClose={() => setSelected(null)} />}
    </section>
  );
}
