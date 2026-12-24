// Admin view of assignments. Admins do NOT create or assign tasks: mentors set assignments for their own students
// (Mentor portal > Assignments). This page only lets the admin monitor what mentors have set and how students are doing.
import { useState } from "react";
import { CalendarDays, ClipboardList, Eye, Search, Users, X } from "lucide-react";
import { findBySid, fullName, useStore } from "../../../lib/store";
import { standardLabel, useMentorData, type Assignment } from "../../../lib/classroom";

type Filter = "All" | "Active" | "Closed";

const niceDate = (iso: string) => {
  const d = new Date(iso);
  return iso && !Number.isNaN(d.getTime()) ? d.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }) : "No due date";
};

function Assignments() {
  useStore();
  const data = useMentorData();
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<Filter>("All");
  const [selected, setSelected] = useState<Assignment | null>(null);

  const mentorName = (sid: string) => { const m = findBySid(sid); return m ? fullName(m) : sid; };
  const submissionsOf = (id: number) => data.s.filter((s) => s.assignmentId === id);

  const q = search.trim().toLowerCase();
  const list = [...data.a]
    .filter((a) => (filter === "All" || a.status === filter) && (!q || `${a.title} ${a.subject} ${mentorName(a.mentorSid)}`.toLowerCase().includes(q)))
    .sort((x, y) => (y.due || "").localeCompare(x.due || "") || y.id - x.id);

  return (
    <div className="space-y-7">
      {/* HEADER */}
      <div>
        <h1 className="text-3xl font-bold text-[#23405F]">Assignment Overview</h1>
        <p className="mt-1 text-[#6B7F95]">Track the assignments your mentors have set for their students.</p>
      </div>


      {/* SEARCH + FILTER */}
      <div className="flex flex-col gap-4 rounded-2xl border border-[#D8E8F7] bg-white p-5 shadow-sm md:flex-row md:items-center md:justify-between">
        <div className="flex w-full items-center gap-2 rounded-xl border border-[#D8E8F7] bg-[#F8FBFF] px-4 py-3 md:max-w-md">
          <Search size={18} className="text-[#6B7F95]" />
          <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by title, subject or mentor..."
            className="w-full bg-transparent text-sm text-[#23405F] outline-none placeholder:text-[#8CA0B5]" />
        </div>
        <div className="flex flex-wrap gap-2">
          {(["All", "Active", "Closed"] as const).map((option) => (
            <button key={option} type="button" onClick={() => setFilter(option)}
              className={`rounded-xl px-4 py-2.5 text-sm font-semibold ${filter === option ? "bg-[#4A90E2] text-white" : "border border-[#D8E8F7] bg-white text-[#4A90E2] hover:bg-[#DCEEFF]"}`}>
              {option}
            </button>
          ))}
        </div>
      </div>

      {/* ASSIGNMENT LIST */}
      <div className="overflow-hidden rounded-2xl border border-[#D8E8F7] bg-white shadow-sm">
        <div className="border-b border-[#D8E8F7] px-6 py-5">
          <h2 className="text-lg font-bold text-[#23405F]">Assignments set by mentors</h2>
          <p className="mt-1 text-sm text-[#6B7F95]">{list.length} assignment{list.length !== 1 ? "s" : ""} found</p>
        </div>

        {list.length === 0 ? (
          <div className="p-10 text-center">
            <ClipboardList size={32} className="mx-auto text-[#8CA0B5]" />
            <h3 className="mt-3 font-semibold text-[#23405F]">No assignments found</h3>
            <p className="mt-1 text-sm text-[#6B7F95]">{data.a.length === 0 ? "No mentor has set an assignment yet." : "Try another search or filter."}</p>
          </div>
        ) : (
          <div className="divide-y divide-[#D8E8F7]">
            {list.map((a) => {
              const subs = submissionsOf(a.id);
              return (
                <div key={a.id} className="flex flex-col gap-4 px-6 py-5 transition hover:bg-[#F8FBFF] md:flex-row md:items-center md:justify-between">
                  <div className="min-w-0">
                    <h3 className="font-semibold text-[#23405F]">{a.title}</h3>
                    <p className="mt-1 text-sm text-[#6B7F95]">{a.subject} · {standardLabel(a.standard)} · by {mentorName(a.mentorSid)}</p>
                    <div className="mt-2 flex flex-wrap items-center gap-4 text-xs text-[#8CA0B5]">
                      <span className="flex items-center gap-1"><CalendarDays size={14} />Due {niceDate(a.due)}</span>
                      <span className="flex items-center gap-1"><Users size={14} />{subs.length} submission{subs.length === 1 ? "" : "s"}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className={`rounded-full px-3 py-1.5 text-xs font-semibold ${a.status === "Active" ? "bg-[#DCEEFF] text-[#4A90E2]" : "bg-emerald-50 text-emerald-600"}`}>{a.status}</span>
                    <button type="button" onClick={() => setSelected(a)}
                      className="flex items-center gap-2 rounded-xl border border-[#D8E8F7] px-4 py-2.5 text-sm font-semibold text-[#4A90E2] hover:bg-[#DCEEFF]">
                      <Eye size={17} />View
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* VIEW MODAL (read only) */}
      {selected && (() => {
        const subs = submissionsOf(selected.id);
        const marked = subs.filter((s) => s.marks !== undefined).length;
        const box = "rounded-xl bg-[#F8FBFF] p-4";
        const lab = "text-xs text-[#8CA0B5]";
        const val = "mt-1 font-semibold text-[#23405F]";
        return (
          <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/40 p-5" onClick={() => setSelected(null)}>
            <div className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl" onClick={(e) => e.stopPropagation()}>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="text-xl font-bold text-[#23405F]">Assignment Details</h2>
                  <p className="mt-1 text-sm text-[#6B7F95]">Set by {mentorName(selected.mentorSid)}</p>
                </div>
                <button type="button" onClick={() => setSelected(null)} aria-label="Close"
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-[#6B7F95] hover:bg-[#DCEEFF] hover:text-[#4A90E2]"><X size={18} /></button>
              </div>
              <div className="mt-6 space-y-4">
                <div className={box}><p className={lab}>Title</p><p className={val}>{selected.title}</p></div>
                <div className="grid grid-cols-2 gap-4">
                  <div className={box}><p className={lab}>Subject</p><p className={val}>{selected.subject}</p></div>
                  <div className={box}><p className={lab}>Class</p><p className={val}>{standardLabel(selected.standard)}</p></div>
                  <div className={box}><p className={lab}>Due date</p><p className={val}>{niceDate(selected.due)}</p></div>
                  <div className={box}><p className={lab}>Marks</p><p className={val}>{selected.marks}</p></div>
                  <div className={box}><p className={lab}>Submissions</p><p className={val}>{subs.length}</p></div>
                  <div className={box}><p className={lab}>Marked by mentor</p><p className={val}>{marked} of {subs.length}</p></div>
                </div>
                {selected.desc && <div className={box}><p className={lab}>Instructions</p><p className="mt-1 whitespace-pre-line text-sm text-[#46627F]">{selected.desc}</p></div>}
                <button type="button" onClick={() => setSelected(null)} className="w-full rounded-xl bg-[#4A90E2] px-5 py-3 font-semibold text-white hover:bg-[#3B7FCB]">Close</button>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
}

export default Assignments;
