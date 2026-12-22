import { useEffect, useState, type FormEvent } from "react";
import { Search } from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";
import { useStudentT } from "../lib/useStudentT";

export const SEARCH_PATH = "/student/search";

/** Search field for the student portal. Press Enter (or the phone's search key) to open the results page. */
function SearchBox({ className = "", inputClassName = "", onDone }: { className?: string; inputClassName?: string; onDone?: () => void }) {
  const { t } = useStudentT();
  const navigate = useNavigate();
  const { pathname, search } = useLocation();
  // on the results page the box shows the current search, so it can be edited and searched again
  const fromUrl = pathname === SEARCH_PATH ? new URLSearchParams(search).get("q") ?? "" : "";
  const [text, setText] = useState(fromUrl);
  useEffect(() => { setText(fromUrl); }, [fromUrl]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const q = text.trim();
    if (!q) return;
    navigate(`${SEARCH_PATH}?q=${encodeURIComponent(q)}`);
    onDone?.();
  };

  return (
    <form role="search" onSubmit={submit} className={className}>
      <Search size={17} className="shrink-0 text-[#6B7F95]" aria-hidden="true" />
      <input
        type="text"
        value={text}
        onChange={(e) => setText(e.target.value)}
        enterKeyHint="search"
        aria-label={t("Search...")}
        placeholder={t("Search...")}
        className={inputClassName}
      />
    </form>
  );
}

export default SearchBox;
