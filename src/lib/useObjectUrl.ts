import { useEffect, useState } from "react";

/** A browser-local URL for the original attachment with deterministic cleanup. */
export function useObjectUrl(blob?: Blob): string {
  const [url, setUrl] = useState("");
  useEffect(() => {
    if (!blob) return;
    const objectUrl = URL.createObjectURL(blob);
    let active = true;
    queueMicrotask(() => { if (active) setUrl(objectUrl); });
    return () => { active = false; URL.revokeObjectURL(objectUrl); };
  }, [blob]);
  return blob ? url : "";
}
