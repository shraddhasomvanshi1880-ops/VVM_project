import { useStudentT } from "../../lib/useStudentT";
import { useState } from "react";
import { BookOpen, FileText, Link as LinkIcon, PlayCircle, Search } from "lucide-react";
import { Link } from "react-router-dom";
import { useStudentWork } from "../../lib/studentWork";
import { groupBySubject, standardLabel, subjectKey } from "../../lib/classroom";

import { isSharedResource, useAdminResources, type AdminResource } from "../../lib/adminResources";
import SharedAdminResources from "../../components/SharedAdminResources";

type Kind = "all" | "video" | "notes" | "link";
const resourceKind = (r: AdminResource): Kind => r.type === "Video" ? "video" : r.type === "Link" ? "link" : "notes";

function Lectures() {
  const { t } = useStudentT();
  const { lectures: resources, me } = useStudentWork();
  const { resources: allAdminResources, loading, loadError } = useAdminResources();
  const adminResources = allAdminResources.filter(isSharedResource);
  const [query, setQuery] = useState("");
  const [subject, setSubject] = useState("all");
  const [kind, setKind] = useState<Kind>("all");

  const total = resources.length + adminResources.length;
  const videos = resources.filter((r) => r.type === "video").length + adminResources.filter((r) => r.type === "Video").length;
  const links = adminResources.filter((r) => r.type === "Link").length;
  const subjects = groupBySubject<{ subject: string }>([...resources, ...adminResources]).map((g) => g.subject);
  const activeSubject = subjects.includes(subject) ? subject : "all";

  const shown = resources.filter((r) =>
    (kind === "all" || r.type === kind) &&
    (activeSubject === "all" || subjectKey(r.subject) === subjectKey(activeSubject)) &&
    `${r.title} ${r.subject}`.toLowerCase().includes(query.toLowerCase()));
  const shared = adminResources.filter((r) =>
    (kind === "all" || resourceKind(r) === kind) &&
    (activeSubject === "all" || subjectKey(r.subject) === subjectKey(activeSubject)) &&
    `${r.title} ${r.subject}`.toLowerCase().includes(query.toLowerCase()));
  // subject by subject (A to Z); inside a subject the video lectures come first, then notes
  const groups = groupBySubject(shown).map((g) => ({ ...g, items: [...g.items].sort((a, b) => Number(b.type === "video") - Number(a.type === "video")) }));

  const chip = (active: boolean) => `rounded-full px-4 py-1.5 text-sm font-semibold transition ${active ? "bg-[#4A90E2] text-white" : "border border-[#D8E8F7] bg-white text-[#46627F] hover:bg-[#DCEEFF]"}`;

  return (
    <div className="space-y-7">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-[#23405F]">{t("Lectures & Resources")}</h1>
          <p className="mt-1 text-[#6B7F95]">{t("Your lectures, notes and study materials, organised subject by subject.")}</p>
        </div>
        {me?.cls && me.cls !== "—" && (
          <span className="w-fit rounded-full bg-[#DCEEFF] px-4 py-1.5 text-sm font-semibold text-[#2F6DB5]">{t("Your class:")} {t(standardLabel(me.cls))}</span>
        )}
      </div>

      <div className="flex items-center gap-2 rounded-xl border border-[#D8E8F7] bg-white px-4 py-3">
        <Search size={18} className="text-[#6B7F95]" />
        <input type="text" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t("Search resources...")}
          className="w-full bg-transparent text-sm text-[#23405F] outline-none placeholder:text-[#8CA0B5]" />
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {[[BookOpen, "Total Resources", total], [PlayCircle, "Video Lectures", videos], [FileText, "Notes & PDFs", total - videos - links], [LinkIcon, "External links", links]].map(([Icon, label, value]) => {
          const I = Icon as typeof BookOpen;
          return (
            <div key={label as string} className="rounded-2xl border border-[#D8E8F7] bg-white p-5 shadow-sm">
              <I size={24} className="text-[#4A90E2]" />
              <p className="mt-4 text-sm text-[#6B7F95]">{t(label as string)}</p>
              <p className="mt-1 text-3xl font-bold text-[#23405F]">{value as number}</p>
            </div>
          );
        })}
      </div>

      {total > 0 && (
        <div className="space-y-3">
          <div className="flex flex-wrap gap-2" role="group" aria-label={t("Subject")}>
            <button type="button" onClick={() => setSubject("all")} className={chip(activeSubject === "all")}>{t("All subjects")}</button>
            {subjects.map((s) => <button key={s} type="button" onClick={() => setSubject(s)} className={chip(activeSubject === s)}>{s}</button>)}
          </div>
          <div className="flex flex-wrap gap-2" role="group" aria-label={t("Type")}>
            {([["all", "All types"], ["video", "Video lectures"], ["notes", "Notes & PDFs"], ["link", "External links"]] as [Kind, string][]).map(([k, label]) => (
              <button key={k} type="button" onClick={() => setKind(k)} className={chip(kind === k)}>{t(label)}</button>
            ))}
          </div>
        </div>
      )}

      {!loading && !loadError && total === 0 && (
        <div className="rounded-2xl border border-dashed border-[#D8E8F7] bg-white py-14 text-center">
          <BookOpen size={38} className="mx-auto text-[#8CA0B5]" />
          <h3 className="mt-4 text-lg font-semibold text-[#23405F]">{t("Content will be available soon")}</h3>
          <p className="mt-2 text-sm text-[#6B7F95]">{t("Lectures and notes your mentor publishes for your class will appear here.")}</p>
        </div>
      )}
      {total > 0 && shown.length === 0 && shared.length === 0 && <p className="text-center text-sm text-[#6B7F95]">{t("No resources match your search.")}</p>}

      {loading && <p className="text-sm text-[#6B7F95]">{t("Loading resources...")}</p>}
      {loadError && <p role="alert" className="text-sm text-red-600">{t(loadError)}</p>}
      <SharedAdminResources resources={shared} />

      <div className="space-y-8">
        {groups.map(({ subject: subj, items }) => (
          <section key={subj}>
            <div className="mb-3 flex flex-wrap items-center gap-3">
              <h2 className="text-xl font-bold text-[#23405F]">{subj}</h2>
              <span className="rounded-full bg-[#DCEEFF] px-2.5 py-0.5 text-[11px] font-semibold text-[#2F6DB5]">{items.length} {t("item")}{items.length === 1 ? "" : t("s")}</span>
              {me?.cls && me.cls !== "—" && <span className="text-sm text-[#8CA0B5]">{t(standardLabel(me.cls))}</span>}
            </div>
            <div className="space-y-4">
              {items.map((r) => {
                const Icon = r.type === "video" ? PlayCircle : FileText;
                return (
                  <div key={r.id} className="rounded-2xl border border-[#D8E8F7] bg-white p-5 shadow-sm">
                    <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                      <div className="flex items-center gap-4">
                        <div className="rounded-xl bg-[#DCEEFF] p-3"><Icon size={22} className="text-[#4A90E2]" /></div>
                        <div className="min-w-0">
                          <h3 className="font-semibold text-[#23405F]">{r.title}</h3>
                          {r.description && <p className="mt-1 line-clamp-2 max-w-2xl text-sm text-[#8CA0B5]">{r.description}</p>}
                          <p className="mt-2 text-xs text-[#8CA0B5]">{r.type === "video" ? t("Video Lecture") : t("Notes & Study Material")}{r.duration ? ` • ${r.duration}` : ""}</p>
                        </div>
                      </div>
                      <Link to={`/student/lectures/${r.type === "video" ? "watch" : "notes"}/${r.id}`}
                        className="rounded-xl bg-[#4A90E2] px-5 py-3 text-center text-sm font-semibold text-white hover:bg-[#3B7FCB]">
                        {r.type === "video" ? t("Watch Lecture") : t("Open Notes")}
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}

export default Lectures;
