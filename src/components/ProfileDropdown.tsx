import { useEffect, useRef, useState } from "react";
import { ChevronDown, LogOut, UserRound } from "lucide-react";
import { useNavigate } from "react-router-dom";
import Avatar from "./Avatar";
import { useStudentT } from "../lib/useStudentT";
import { fullName, logout, type User } from "../lib/store";

type Props = {
  user: User;
  roleLabel: string;
  profileTo?: string;
  onProfile?: () => void;
  compact?: boolean;
};

export default function ProfileDropdown({ user, roleLabel, profileTo, onProfile, compact = false }: Props) {
  const { t } = useStudentT();
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const close = (event: MouseEvent) => {
      if (root.current && !root.current.contains(event.target as Node)) setOpen(false);
    };
    const key = (event: KeyboardEvent) => { if (event.key === "Escape") setOpen(false); };
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", key);
    return () => { document.removeEventListener("mousedown", close); document.removeEventListener("keydown", key); };
  }, []);

  const goProfile = () => {
    setOpen(false);
    if (onProfile) onProfile();
    else if (profileTo) navigate(profileTo);
  };
  const signOut = () => {
    setOpen(false);
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <div className="relative" ref={root}>
      <button type="button" aria-label={t("Account menu")} aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-2 rounded-xl px-2 py-1.5 text-left transition hover:bg-[#F8FBFF] focus:outline-none focus:ring-2 focus:ring-[#4A90E2]">
        <Avatar user={user} size={40} />
        {!compact && <div className="hidden text-left lg:block"><p className="max-w-40 truncate text-sm font-semibold text-[#23405F]">{fullName(user)}</p><p className="text-xs text-[#6B7F95]">{roleLabel}</p></div>}
        <ChevronDown size={17} className={`text-[#8CA0B5] transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      {open && <div role="menu" className="absolute right-0 top-full z-[120] mt-2 w-56 overflow-hidden rounded-xl border border-[#D8E8F7] bg-white py-2 shadow-xl">
        <div className="border-b border-[#EAF1F8] px-4 py-3"><p className="truncate text-sm font-semibold text-[#23405F]">{fullName(user)}</p><p className="truncate text-xs text-[#6B7F95]">{user.email}</p></div>
        {(profileTo || onProfile) && <button type="button" role="menuitem" onClick={goProfile} className="flex w-full items-center gap-3 px-4 py-3 text-sm text-[#46627F] hover:bg-[#F2F7FC]"><UserRound size={17} />{t("My profile")}</button>}
        <button type="button" role="menuitem" onClick={signOut} className="flex w-full items-center gap-3 px-4 py-3 text-sm font-semibold text-red-600 hover:bg-red-50"><LogOut size={17} />{t("Log out")}</button>
      </div>}
    </div>
  );
}
