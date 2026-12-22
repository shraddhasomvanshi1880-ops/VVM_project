import { useMemo, useRef, useState, type FormEvent } from "react";
import { FileText, Link as LinkIcon, Plus, Search, Video, X, Paperclip, Upload } from "lucide-react";
import { MAX_ADMIN_FILE_BYTES, hasResourceContent, safeResourceUrl, saveAdminResource, useAdminResources, type AdminResource, type ResourceType } from "../../../lib/adminResources";
import { useMentorData, type Lecture } from "../../../lib/classroom";
import { findBySid, fullName, useStore } from "../../../lib/store";
import { mentorResourcePreview, mentorResourceType, type ResourcePreview } from "../../../lib/mentorResourceReview";
import { DOCUMENT_ACCEPT, documentMime, fileSizeLabel } from "../../../lib/resourceFiles";
import AdminResourceDetail from "../../../components/AdminResourceDetail";

type Source = "All sources" | "Admin uploads" | "Mentor uploads";
type Row = Pick<AdminResource, "id" | "title" | "type" | "subject" | "status" | "uploadedOn" | "fileName"> & {
  admin?: AdminResource; lecture?: Lecture; owner: string; hasContent: boolean;
};

const field = "w-full rounded-xl border border-[#D8E8F7] bg-[#F8FBFF] px-4 py-3 text-sm text-[#23405F] outline-none focus:border-[#4A90E2]";
const label = "mb-2 block text-sm font-semibold text-[#23405F]";
const primary = "flex items-center justify-center gap-2 rounded-xl bg-[#4A90E2] px-5 py-3 font-semibold text-white hover:bg-[#3B7FCB] disabled:opacity-50";

function Resources() {
  const { resources, loading, loadError } = useAdminResources();
  const { l: mentorLectures } = useMentorData();
  useStore();
  const [source, setSource] = useState<Source>("All sources");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"All" | ResourceType>("All");
  const [selected, setSelected] = useState<ResourcePreview | null>(null);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [editing, setEditing] = useState<AdminResource | null>(null);
  const [newTitle, setNewTitle] = useState("");
  const [newType, setNewType] = useState<ResourceType>("PDF");
  const [newSubject, setNewSubject] = useState("");
  const [newUrl, setNewUrl] = useState("");
  const [newFile, setNewFile] = useState<File | null>(null);
  const [published, setPublished] = useState(true);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);

  const rows: Row[] = useMemo(() => {
    const adminRows: Row[] = resources.map((r) => ({
      ...r, admin: r, owner: "Admin", hasContent: hasResourceContent(r),
    }));
    const mentorRows: Row[] = [...mentorLectures].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt) || b.id - a.id).map((r) => {
      const mentor = findBySid(r.mentorSid);
      return {
        id: `MENTOR-${r.id}`, title: r.title, type: mentorResourceType(r), subject: r.subject,
        status: r.status, uploadedOn: r.updatedAt, fileName: r.file?.name,
        lecture: r, owner: mentor ? fullName(mentor) : r.mentorSid,
        hasContent: !!(r.file?.data || (r.videoUrl && safeResourceUrl(r.videoUrl)) || r.content),
      };
    });
    return [...adminRows, ...mentorRows];
  }, [resources, mentorLectures]);

  const filteredResources = rows.filter((r) => {
    const q = search.trim().toLowerCase();
    return (source === "All sources" || (source === "Admin uploads" && r.admin) || (source === "Mentor uploads" && r.lecture)) &&
      (filter === "All" || r.type === filter) &&
      `${r.title} ${r.subject} ${r.owner} ${r.fileName ?? ""}`.toLowerCase().includes(q);
  });

  const openForm = (resource?: AdminResource) => {
    setSelected(null); setEditing(resource ?? null); setError("");
    setNewTitle(resource?.title ?? ""); setNewType(resource?.type ?? "PDF");
    setNewSubject(resource?.subject ?? ""); setNewUrl(resource?.url ?? "");
    setNewFile(resource?.file ? new File([resource.file], resource.fileName || "resource", { type: resource.file.type }) : null);
    setPublished(resource ? resource.status === "Published" : true);
    setShowCreateForm(true);
  };
  const closeForm = () => { if (!saving) { setShowCreateForm(false); setError(""); } };
  const chooseFile = (file?: File) => {
    // Canceling the picker must not remove a previously selected file.
    if (!file) return;
    setNewFile(file); setNewUrl(""); setError("");
  };
  const clearFile = () => { setNewFile(null); if (fileInput.current) fileInput.current.value = ""; };
  const changeType = (type: ResourceType) => { setNewType(type); clearFile(); setNewUrl(""); setError(""); };
  const changeUrl = (url: string) => { setNewUrl(url); if (url.trim()) clearFile(); setError(""); };

  const handleCreateResource = async (event: FormEvent) => {
    event.preventDefault();
    if (saving) return;
    setError("");
    if (!newTitle.trim()) return setError("Please enter a resource title.");
    if (!newSubject.trim()) return setError("Please enter or select a subject.");
    const needsUrl = newType === "Link" || (newType === "Video" && !newFile);
    const url = needsUrl ? safeResourceUrl(newUrl) : undefined;
    if (needsUrl && !newUrl.trim()) return setError(newType === "Video" ? "Choose a video file or provide a video URL." : "Please enter the resource URL.");
    if (needsUrl && !url) return setError("Enter a valid URL beginning with https:// or http://.");
    if ((newType === "PDF" || newType === "Document") && !newFile) return setError("Please choose a file to upload.");

    const file = newType === "Link" ? null : newFile;
    if (file) {
      if (!file.size) return setError("The selected file is empty.");
      if (file.size > MAX_ADMIN_FILE_BYTES) return setError("File is too large. The maximum upload size is 4 MB (4,194,304 bytes). For larger videos, use a video link.");
      const isPdf = file.type === "application/pdf" || /\.pdf$/i.test(file.name);
      const isVideo = file.type.startsWith("video/") || /\.(mp4|webm|ogg|mov|m4v)$/i.test(file.name);
      if (newType === "PDF" && !isPdf) return setError("Please select a PDF document.");
      if (newType === "Document" && !documentMime(file.name)) return setError("Choose a supported document, worksheet, spreadsheet, presentation, text file or image.");
      if (newType === "Video" && !isVideo) return setError("Please select a valid video file.");
    }
    setSaving(true);
    try {
      if (newType === "PDF" && file && (await file.slice(0, 5).text()) !== "%PDF-") {
        setError("The selected file is not a valid PDF document."); return;
      }
      const now = new Date();
      const mime = newType === "PDF" ? "application/pdf" : newType === "Document" && file ? documentMime(file.name) : file?.type || (file && /\.webm$/i.test(file.name) ? "video/webm" : "video/mp4");
      const item: AdminResource = {
        id: editing?.id || `RES-${now.getTime()}-${Math.random().toString(36).slice(2, 7)}`,
        title: newTitle.trim(), type: newType, subject: newSubject.trim(),
        createdAt: now.getTime(), uploadedOn: now.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }),
        status: published ? "Published" : "Draft",
        ...(url ? { url } : {}),
        ...(file ? { fileName: file.name, file: file.slice(0, file.size, mime) } : {}),
      };
      await saveAdminResource(item);
      setShowCreateForm(false); setEditing(null); setError(""); setSource("Admin uploads"); setFilter("All"); setSearch("");
    } catch {
      setError("Could not save this resource. Check available browser storage or use an external video link, then try again.");
    } finally { setSaving(false); }
  };

  const chip = (active: boolean) => `rounded-xl px-4 py-2.5 text-sm font-semibold ${active ? "bg-[#4A90E2] text-white" : "border border-[#D8E8F7] bg-white text-[#4A90E2] hover:bg-[#DCEEFF]"}`;
  const attachmentAccept = newType === "PDF" ? "application/pdf,.pdf" : newType === "Document" ? DOCUMENT_ACCEPT : "video/*,.mp4,.webm,.ogg,.mov,.m4v";
  const chooseLabel = newType === "PDF" ? "Attach PDF" : newType === "Video" ? "Attach video" : "Attach document or image";
  return <div className="space-y-7">
    <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
      <div><h1 className="text-3xl font-bold text-[#23405F]">Resource Management</h1><p className="mt-1 text-[#6B7F95]">Upload learning resources and review files shared by mentors.</p></div>
      <button type="button" onClick={() => openForm()} disabled={loading || !!loadError} className={primary}><Plus size={18} />Add Resource</button>
    </div>
    <div role="group" aria-label="Resource source" className="flex flex-wrap gap-2">
      {(["All sources", "Admin uploads", "Mentor uploads"] as const).map((item) => <button key={item} type="button" className={chip(source === item)} aria-pressed={source === item} onClick={() => { setSource(item); setFilter("All"); }}>{item}</button>)}
    </div>
    <div className="flex flex-col gap-4 rounded-2xl border border-[#D8E8F7] bg-white p-5 shadow-sm xl:flex-row xl:items-center xl:justify-between">
      <div className="flex w-full items-center gap-2 rounded-xl border border-[#D8E8F7] bg-[#F8FBFF] px-4 py-3 xl:max-w-md"><Search size={18} className="text-[#6B7F95]" /><input type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search resources..." className="w-full bg-transparent text-sm text-[#23405F] outline-none placeholder:text-[#8CA0B5]" /></div>
      <div role="group" aria-label="Resource type" className="flex flex-wrap gap-2">{(["All", "PDF", "Document", "Video", "Link"] as const).map((option) => <button key={option} type="button" aria-pressed={filter === option} onClick={() => setFilter(option)} className={chip(filter === option)}>{option}</button>)}</div>
    </div>
    {loading && <p className="text-[#6B7F95]">Loading resources...</p>}
    {loadError && <p role="alert" className="rounded-xl bg-red-50 p-4 text-red-600">{loadError}</p>}
    <div className="space-y-4">
      {filteredResources.map((resource) => {
        const Icon = resource.type === "Video" ? Video : resource.type === "Link" ? LinkIcon : FileText;
        return <div key={resource.id} className="rounded-2xl border border-[#D8E8F7] bg-white p-5 shadow-sm transition hover:shadow-md">
          <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
            <div className="flex min-w-0 items-start gap-4"><div className="shrink-0 rounded-xl bg-[#DCEEFF] p-3"><Icon size={21} className="text-[#4A90E2]" /></div><div className="min-w-0">
              <h3 className="break-words font-semibold text-[#23405F]">{resource.title}</h3>
              <p className="mt-1 text-sm text-[#6B7F95]">{resource.subject} · {resource.type} · {resource.owner}{resource.lecture ? ` · Standard ${resource.lecture.standard}` : ""}</p>
              <p className="mt-2 break-all text-xs text-[#8CA0B5]">{resource.id} • Uploaded {resource.uploadedOn}{resource.fileName ? ` • ${resource.fileName}` : ""}</p>
              {!resource.hasContent && <p className="mt-1 text-xs font-semibold text-amber-600">No attachment or link</p>}
            </div></div>
            <div className="flex flex-wrap items-center gap-3">
              <span className={`rounded-full px-3 py-1.5 text-xs font-semibold ${resource.status === "Published" ? "bg-emerald-50 text-emerald-600" : "bg-amber-50 text-amber-600"}`}>{resource.status}</span>
              <button type="button" onClick={() => setSelected(resource.lecture ? mentorResourcePreview(resource.lecture) : resource.admin!)} className="rounded-xl border border-[#D8E8F7] px-4 py-2.5 text-sm font-semibold text-[#4A90E2] hover:bg-[#DCEEFF]">{resource.lecture ? "Review" : "View"}</button>
              {resource.admin && <button type="button" onClick={() => openForm(resource.admin)} className="rounded-xl border border-[#D8E8F7] px-4 py-2.5 text-sm font-semibold text-[#4A90E2] hover:bg-[#DCEEFF]">Edit</button>}
            </div>
          </div>
        </div>;
      })}
      {!loading && !loadError && filteredResources.length === 0 && <div className="rounded-2xl border border-dashed border-[#D8E8F7] bg-white p-10 text-center"><p className="font-semibold text-[#23405F]">{source === "Mentor uploads" && !mentorLectures.length ? "No mentor resources uploaded yet" : "No resources found"}</p><p className="mt-1 text-sm text-[#6B7F95]">{source === "Mentor uploads" && !mentorLectures.length ? "Resources uploaded in the Mentor portal will appear here for review." : "Try another search or filter."}</p></div>}
    </div>
    {selected && <AdminResourceDetail key={selected.id} resource={selected} onClose={() => setSelected(null)} onEdit={!selected.mentor ? () => openForm(selected) : undefined} />}
    {showCreateForm && <div className="fixed inset-0 z-[200] flex items-center justify-center overflow-y-auto bg-slate-900/40 p-4" onClick={closeForm}>
      <div role="dialog" aria-modal="true" aria-labelledby="resource-form-title" className="my-auto max-h-[92dvh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-5 shadow-2xl sm:p-6" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-start justify-between gap-3"><div><h2 id="resource-form-title" className="text-xl font-bold text-[#23405F]">{editing ? "Edit Resource" : "Add Resource"}</h2><p className="mt-1 text-sm text-[#6B7F95]">Attach a file or share a learning link.</p></div><button type="button" onClick={closeForm} disabled={saving} aria-label="Close" className="flex h-9 w-9 items-center justify-center rounded-xl text-[#6B7F95] hover:bg-[#DCEEFF]"><X size={18} /></button></div>
        <form onSubmit={handleCreateResource} className="mt-5 space-y-4">
          <div><label htmlFor="resource-title" className={label}>Resource Title</label><input id="resource-title" type="text" value={newTitle} onChange={(e) => setNewTitle(e.target.value)} placeholder="Enter resource title" className={field} /></div>
          <div><label htmlFor="resource-type" className={label}>Resource Type</label><select id="resource-type" value={newType} onChange={(e) => changeType(e.target.value as ResourceType)} className={field}>
            <option value="PDF">PDF document</option><option value="Document">Document / Worksheet / Image</option><option value="Video">Video</option><option value="Link">External resource link</option>
          </select></div>
          <div><label className={label} htmlFor="resource-subject">Subject</label><input id="resource-subject" list="vvm-resource-subjects" value={newSubject} onChange={(e) => setNewSubject(e.target.value)} placeholder="Enter or select subject" className={field} /><datalist id="vvm-resource-subjects">{["Data Structures", "Database Management", "Operating Systems", "Java Programming", "Computer Networks", "Science", "Mathematics"].map((subject) => <option key={subject} value={subject} />)}</datalist></div>
          {(newType === "Video" || newType === "Link") && <div><label htmlFor="resource-url" className={label}>{newType === "Video" ? "Video URL (YouTube, Vimeo or direct video link)" : "Resource URL"}</label><input id="resource-url" type="text" inputMode="url" value={newUrl} onChange={(e) => changeUrl(e.target.value)} placeholder={newType === "Video" ? "https://www.youtube.com/watch?v=..." : "https://example.com/learning-resource"} className={field} /></div>}
          {newType === "Video" && <p className="text-center text-xs font-semibold text-[#8CA0B5]">OR</p>}
          {newType !== "Link" && <div className="rounded-xl border border-dashed border-[#D8E8F7] bg-[#F8FBFF] p-4">
            <label className={label} htmlFor="resource-file">{chooseLabel} <span className="font-normal text-[#6B7F95]">(up to 4 MB)</span></label>
            <input id="resource-file" ref={fileInput} type="file" accept={attachmentAccept} onChange={(e) => chooseFile(e.target.files?.[0])} className="sr-only" aria-label={chooseLabel} />
            <div className="flex flex-wrap items-center gap-3">
              <button type="button" onClick={() => fileInput.current?.click()} className="inline-flex items-center gap-2 rounded-xl bg-[#DCEEFF] px-4 py-2.5 text-sm font-semibold text-[#2F6DB5] hover:bg-[#D8E8F7]"><Upload size={17} />Choose File</button>
              <span className="min-w-0 break-all text-sm text-[#46627F]">{newFile ? newFile.name : "No file chosen"}</span>
              {newFile && <button type="button" onClick={clearFile} className="text-xs font-semibold text-red-600">Remove</button>}
            </div>
            {newFile && <p className="mt-2 flex items-center gap-1 text-xs text-[#46627F]"><Paperclip size={14} />{fileSizeLabel(newFile.size)} · Ready to upload</p>}
            <p className="mt-2 text-xs text-[#6B7F95]">{newType === "PDF" ? "Accepted: PDF" : newType === "Video" ? "Accepted: video files. Use a URL for larger videos." : "Accepted: Word, Excel, PowerPoint, OpenDocument, text, CSV and common image formats."}</p>
          </div>}
          <label className="flex items-start gap-2 text-sm font-medium text-[#23405F]"><input type="checkbox" checked={published} onChange={(e) => setPublished(e.target.checked)} className="mt-1" />Publish to students and mentors</label>
          <p className="text-xs text-[#6B7F95]">Published resources are shared in this browser. Drafts remain visible only in the Admin resources list.</p>
          {error && <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-600">{error}</p>}
          <button type="submit" disabled={saving} className={`w-full ${primary}`}>{saving ? "Saving..." : editing ? "Save Resource" : "Add Resource"}</button>
        </form>
      </div>
    </div>}
  </div>;
}

export default Resources;
