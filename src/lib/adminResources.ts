// Shared admin resources for this frontend-only portal. IndexedDB stores actual Blobs,
// rather than expanding files into base64 strings in the 5 MB localStorage quota.
import { useEffect, useState } from "react";

export type ResourceType = "PDF" | "Document" | "Video" | "Link";
export type AdminResource = {
  id: string;
  title: string;
  type: ResourceType;
  subject: string;
  uploadedOn: string;
  createdAt: number;
  status: "Published" | "Draft";
  url?: string;
  fileName?: string;
  file?: Blob;
};

export const MAX_ADMIN_FILE_BYTES = 4 * 1024 * 1024;
const LEGACY_KEY = "vvm_admin_resources_v1";
const DB_NAME = "vvm_admin_resources";
const STORE = "resources";
const META = "meta";
const defaults: AdminResource[] = [
  { id: "RES-4001", title: "Java Arrays Notes", type: "PDF", subject: "Data Structures", uploadedOn: "30 Sep 2026", createdAt: 3, status: "Published" },
  { id: "RES-4002", title: "SQL Joins Lecture", type: "Video", subject: "Database Management", uploadedOn: "29 Sep 2026", createdAt: 2, status: "Published", url: "https://www.youtube.com/results?search_query=SQL+joins+lecture" },
  { id: "RES-4003", title: "Operating Systems Reference", type: "Link", subject: "Operating Systems", uploadedOn: "27 Sep 2026", createdAt: 1, status: "Draft", url: "https://www.geeksforgeeks.org/operating-systems/" },
];

export function safeResourceUrl(input: string): string | undefined {
  try {
    const u = new URL(input.trim());
    if (u.protocol === "https:" || u.protocol === "http:") return u.href;
  } catch { /* invalid URL */ }
}
export function decodeResourceAttachment(data?: string, fallbackType?: string): Blob | undefined {
  if (!data) return;
  const match = /^data:([^;,]*);base64,(.*)$/s.exec(data);
  if (!match) return;
  try {
    const raw = atob(match[2]);
    return new Blob([Uint8Array.from(raw, (char) => char.charCodeAt(0))], { type: match[1] || fallbackType || "application/octet-stream" });
  } catch { return undefined; }
}

function request<T>(r: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    r.onsuccess = () => resolve(r.result);
    r.onerror = () => reject(r.error ?? new Error("Browser storage request failed."));
  });
}
function finished(tx: IDBTransaction): Promise<void> {
  return new Promise((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onabort = () => reject(tx.error ?? new Error("Browser storage transaction failed."));
    tx.onerror = () => reject(tx.error ?? new Error("Browser storage transaction failed."));
  });
}

let ready: Promise<IDBDatabase> | undefined;
function database(): Promise<IDBDatabase> {
  if (ready) return ready;
  ready = (async () => {
    const opening = indexedDB.open(DB_NAME, 1);
    opening.onupgradeneeded = () => {
      opening.result.createObjectStore(STORE, { keyPath: "id" });
      opening.result.createObjectStore(META);
    };
    const db = await request(opening);
    // Migrate old saved resources atomically, including their attached PDF/video bytes.
    // Keep the old storage intact until the migration transaction has succeeded.
    let legacy: string | null = null;
    try { legacy = localStorage.getItem(LEGACY_KEY); } catch { /* unavailable */ }
    let seed = defaults;
    let migrated = false;
    if (legacy !== null) {
      const parsed: unknown = JSON.parse(legacy);
      if (!Array.isArray(parsed)) throw new Error("Existing resources could not be migrated.");
      seed = parsed.map((item, i) => {
        const { dataUrl, mimeType: _mime, ...rest } = item;
        const file = decodeResourceAttachment(dataUrl, _mime);
        // Never discard a legacy file on failed decoding.
        if (dataUrl && !file) throw new Error("An existing resource attachment could not be migrated.");
        return { ...rest, createdAt: parsed.length - i, ...(file ? { file } : {}) } as AdminResource;
      });
      migrated = true;
    }
    const tx = db.transaction([STORE, META], "readwrite");
    const complete = finished(tx);
    const marker = tx.objectStore(META).get("initialized");
    marker.onsuccess = () => {
      if (!marker.result) {
        seed.forEach((r) => tx.objectStore(STORE).put(r));
        tx.objectStore(META).put(true, "initialized");
      }
    };
    await complete;
    if (migrated) {
      try { if (localStorage.getItem(LEGACY_KEY) === legacy) localStorage.removeItem(LEGACY_KEY); } catch { /* migration already saved */ }
    }
    db.onversionchange = () => { db.close(); ready = undefined; };
    return db;
  })().catch((err) => { ready = undefined; throw err; });
  return ready;
}

export async function listAdminResources(): Promise<AdminResource[]> {
  const db = await database();
  const rows = await request<AdminResource[]>(db.transaction(STORE, "readonly").objectStore(STORE).getAll());
  return rows.sort((a, b) => b.createdAt - a.createdAt || b.id.localeCompare(a.id));
}

const EVENT = "vvm-admin-resources-changed";
function announceChange() {
  window.dispatchEvent(new Event(EVENT));
  // Different tabs on the same origin receive storage events. No file bytes are stored here.
  try { localStorage.setItem(EVENT, String(Date.now()) + Math.random()); } catch { /* focus refresh remains available */ }
}
export async function saveAdminResource(resource: AdminResource): Promise<void> {
  const db = await database();
  const tx = db.transaction(STORE, "readwrite");
  const complete = finished(tx);
  tx.objectStore(STORE).put(resource);
  await complete;
  announceChange();
}

export function hasResourceContent(r: AdminResource) {
  return (r.type === "PDF" || r.type === "Document") ? !!r.file : !!r.file || !!(r.url && safeResourceUrl(r.url));
}
export function isSharedResource(r: AdminResource) {
  return r.status === "Published" && hasResourceContent(r);
}

export function useAdminResources() {
  const [resources, setResources] = useState<AdminResource[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  useEffect(() => {
    let active = true;
    let serial = 0;
    const refresh = async () => {
      const ticket = ++serial;
      try {
        const rows = await listAdminResources();
        if (active && ticket === serial) { setResources(rows); setLoadError(""); }
      } catch {
        if (active && ticket === serial) setLoadError("Could not load shared resources. Check whether browser storage is available and refresh the page.");
      } finally {
        if (active && ticket === serial) setLoading(false);
      }
    };
    const onStorage = (e: StorageEvent) => { if (e.key === EVENT) void refresh(); };
    void refresh();
    window.addEventListener(EVENT, refresh);
    window.addEventListener("storage", onStorage);
    window.addEventListener("focus", refresh);
    return () => {
      active = false;
      window.removeEventListener(EVENT, refresh);
      window.removeEventListener("storage", onStorage);
      window.removeEventListener("focus", refresh);
    };
  }, []);
  return { resources, loading, loadError };
}
