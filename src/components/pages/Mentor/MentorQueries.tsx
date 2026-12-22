import { useState } from "react";
import { Send, RefreshCw } from "lucide-react";
import { useStore } from "../../lib/store";
import { queriesForMentor, respondToStudentQuery } from "../../lib/studentData";
import { Card, Empty, PageHead, input, btn } from "./parts";

export function MentorQueriesTab({ focusId }: { focusId?: string }) {
  useStore();
  const [, setRevision] = useState(0);
  const [selectedId, setSelectedId] = useState(focusId ?? "");
  const [draft, setDraft] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const queries = queriesForMentor();
  const selected = queries.find((q) => q.id === selectedId) ?? (!selectedId ? queries[0] : null) ?? null;
  const refresh = () => setRevision((v) => v + 1);
  const send = () => {
    if (!selected) return;
    const result = respondToStudentQuery(selected.studentKey, selected.id, draft);
    setError(result ?? "");
    setNotice(result ? "" : "Response saved.");
    if (!result) { setDraft(""); refresh(); }
  };
  return <div className="space-y-6">
    <PageHead eyebrow="Student support" title="Student Queries" sub="Review questions from your assigned students and save a real response. Unanswered queries remain pending." />
    <div className="grid gap-5 lg:grid-cols-[minmax(260px,0.9fr)_minmax(0,1.4fr)]">
      <Card title={`Queries (${queries.length})`} action={<button className={btn} onClick={refresh}><RefreshCw size={14} className="mr-1 inline"/>Refresh</button>}>
        {queries.length === 0 ? <Empty>No student queries have been submitted yet.</Empty> : <div className="space-y-2">{queries.map((q) => <button key={`${q.studentKey}:${q.id}`} onClick={() => { setSelectedId(q.id); setDraft(""); setError(""); setNotice(""); }} className={`w-full rounded-xl border p-3 text-left ${selected?.id === q.id ? "border-[#4A90E2] bg-[#F0F7FF]" : "border-[#D8E8F7] hover:bg-[#F8FBFF]"}`}><div className="flex items-start justify-between gap-2"><span className="font-semibold text-[#23405F]">{q.title}</span><span className={`shrink-0 rounded-full px-2 py-1 text-xs ${q.status === "Answered" ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"}`}>{q.status}</span></div><p className="mt-1 text-xs text-[#6B7F95]">{q.studentName} · {q.studentSid} · {q.subject}</p></button>)}</div>}
      </Card>
      <Card title="Query details">
        {!selected ? <Empty>Select a query to view its details.</Empty> : <div className="space-y-4">
          <div><h3 className="text-lg font-bold text-[#23405F]">{selected.title}</h3><p className="text-sm text-[#6B7F95]">{selected.studentName} ({selected.studentEmail}) · {selected.subject} · {selected.date}</p><p className="mt-3 whitespace-pre-wrap text-sm text-[#46627F]">{selected.description}</p></div>
          {selected.response?.trim() ? <div className="rounded-xl bg-emerald-50 p-4"><p className="text-xs font-semibold uppercase text-emerald-700">Saved mentor response</p><p className="mt-1 whitespace-pre-wrap text-sm text-emerald-900">{selected.response}</p></div> : <p className="rounded-xl bg-amber-50 p-3 text-sm text-amber-800">No response has been saved. This query remains Pending.</p>}
          <label className="block text-sm font-semibold text-[#23405F]">{selected.response ? "Update response" : "Write response"}<textarea className={`${input} mt-2 min-h-32 w-full`} maxLength={5000} value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Enter the actual response for this student…" /></label>
          {error && <p role="alert" className="text-sm text-red-600">{error}</p>}{notice && <p role="status" className="text-sm text-emerald-700">{notice}</p>}
          <button className={btn} onClick={send} disabled={!draft.trim()}><Send size={15} className="mr-2 inline"/>Save response</button>
        </div>}
      </Card>
    </div>
    <p className="text-xs text-[#8CA0B5]">This portal currently stores data in browser localStorage. This interface is not a substitute for server-side authorization.</p>
  </div>;
}
