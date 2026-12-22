import { useStudentT } from "../lib/useStudentT";
import { Menu } from "lucide-react";
import SearchBox from "./SearchBox";
import { StudentBell } from "./NotificationBell";
import { getCurrentUser, useStore } from "../lib/store";
import ProfileDropdown from "./ProfileDropdown";

function Topbar({ onMenu }: { onMenu?: () => void }) {
  const { t } = useStudentT();
  useStore();
  const user = getCurrentUser();
  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-[#D8E8F7] bg-white px-4 sm:px-6 md:h-20 md:px-8">
      
      {/* Left */}
      <div className="flex min-w-0 items-center gap-3">
        <button type="button" onClick={onMenu} aria-label={t("Open menu")}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#D8E8F7] text-[#46627F] hover:bg-[#DCEEFF] lg:hidden">
          <Menu size={20} />
        </button>
        <div className="min-w-0">
          <h2 className="truncate text-base font-bold text-[#23405F] sm:text-lg md:text-xl">
            {t("Student Dashboard")}
          </h2>

          <p className="hidden text-sm text-[#6B7F95] lg:block">
            {t("Welcome back! Continue your learning journey.")}
          </p>
        </div>
      </div>

      {/* Right */}
      <div className="flex shrink-0 items-center gap-3 md:gap-5">
        
        {/* Search */}
        <SearchBox
          className="hidden items-center gap-2 rounded-xl border border-[#D8E8F7] bg-[#F8FBFF] px-3 py-2 xl:flex"
          inputClassName="w-36 bg-transparent text-sm text-[#23405F] outline-none placeholder:text-[#8CA0B5]"
        />

        {/* Notification */}
        <StudentBell />

        {/* Profile menu */}
        {user && <ProfileDropdown user={user} roleLabel={t("Student")} profileTo="/student/profile" />}
      </div>
    </header>
  );
}

export default Topbar;