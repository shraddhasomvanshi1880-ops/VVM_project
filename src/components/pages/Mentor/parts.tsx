// Small building blocks for the mentor pages (same blue theme as the student and admin portals).
import type { ReactNode } from "react";

export const input = "w-full rounded-xl border border-[#D8E8F7] bg-[#F8FBFF] px-3 py-2.5 text-sm text-[#23405F] outline-none focus:border-[#4A90E2]";
export const btn = "rounded-xl bg-[#4A90E2] px-4 py-2 text-sm font-semibold text-white hover:bg-[#3B7FCB] disabled:opacity-50";
export const btnLight = "rounded-xl border border-[#D8E8F7] bg-white px-3 py-1.5 text-sm font-semibold text-[#46627F] hover:bg-[#DCEEFF]";
export const pill = "rounded-full bg-[#DCEEFF] px-2.5 py-0.5 text-[11px] font-semibold text-[#2F6DB5]";
export const pillGreen = "rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-600";
export const pillAmber = "rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-600";

export const PageHead = ({ eyebrow, title, sub }: { eyebrow: string; title: string; sub?: string }) => (
  <div className="mb-6">
    <p className="text-sm font-medium text-[#4A90E2]">{eyebrow}</p>
    <h1 className="mt-1 text-3xl font-bold text-[#23405F]">{title}</h1>
    {sub && <p className="mt-1 text-sm text-[#6B7F95]">{sub}</p>}
  </div>
);
export const Card = ({ title, children, action }: { title?: string; children: ReactNode; action?: ReactNode }) => (
  <div className="rounded-2xl border border-[#D8E8F7] bg-white p-5 shadow-sm">
    {(title || action) && <div className="mb-4 flex flex-wrap items-center justify-between gap-2"><h2 className="text-lg font-bold text-[#23405F]">{title}</h2>{action}</div>}
    {children}
  </div>
);
export const Bar = ({ pct, color = "#4A90E2" }: { pct: number; color?: string }) => (
  <div className="my-1.5 h-2 overflow-hidden rounded-full bg-[#E3EEF9]"><div className="h-full rounded-full" style={{ width: `${Math.max(0, Math.min(100, pct))}%`, background: color }} /></div>
);
export const Back = ({ onClick }: { onClick: () => void }) => (
  <button onClick={onClick} className="mb-4 text-sm font-semibold text-[#4A90E2] hover:underline">← Back</button>
);
export const Stat = ({ label, value, hint }: { label: string; value: string; hint?: string }) => (
  <div className="rounded-2xl border border-[#D8E8F7] bg-white p-5 shadow-sm">
    <div className="text-sm text-[#6B7F95]">{label}</div>
    <div className="mt-1 text-2xl font-bold text-[#23405F]">{value}</div>
    {hint && <div className="mt-0.5 text-xs text-[#8CA0B5]">{hint}</div>}
  </div>
);
export const Row = ({ title, sub, children }: { title: ReactNode; sub?: ReactNode; children?: ReactNode }) => (
  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#EAF1F8] py-3 first:border-0">
    <div><div className="font-semibold text-[#23405F]">{title}</div>{sub && <div className="text-sm text-[#6B7F95]">{sub}</div>}</div>
    {children}
  </div>
);
export const Field = ({ label, children, className = "" }: { label: string; children: ReactNode; className?: string }) => (
  <label className={`block text-sm font-semibold text-[#23405F] ${className}`}>{label}<div className="mt-1 font-normal">{children}</div></label>
);
export const Empty = ({ children }: { children: ReactNode }) => <p className="py-6 text-center text-sm text-[#6B7F95]">{children}</p>;
export const Th = ({ children, right }: { children?: ReactNode; right?: boolean }) => <th className={`px-4 py-3 ${right ? "text-right" : ""}`}>{children}</th>;
export const THEAD = "bg-[#EAF4FF] text-xs uppercase tracking-wider text-[#6B7F95]";
export const fmtDate = (iso: string) => { const d = new Date(iso); return Number.isNaN(d.getTime()) ? iso || "Not set" : d.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }); };
export const fmtSize = (n: number) => (n < 1024 ? `${n} B` : n < 1048576 ? `${Math.round(n / 1024)} KB` : `${(n / 1048576).toFixed(1)} MB`);
