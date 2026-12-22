import { useState } from "react";
import { Menu } from "lucide-react";
import { Outlet } from "react-router-dom";
import AdminSidebar from "./AdminSidebar";
import { AdminBell } from "../NotificationBell";
import { getCurrentUser, useStore } from "../../lib/store";
import ProfileDropdown from "../ProfileDropdown";

function AdminLayout() {
  useStore();
  const user = getCurrentUser();
  const [menu, setMenu] = useState(false);

  return (
    <div className="min-h-screen bg-[#F8FBFF]">
      {/* Admin Sidebar */}
      <AdminSidebar open={menu} onClose={() => setMenu(false)} />
      {menu && <div className="fixed inset-0 z-[39] bg-black/40 lg:hidden" onClick={() => setMenu(false)} aria-hidden="true" />}

      {/* Main Area */}
      <div className="min-h-screen min-w-0 lg:ml-64">
        {/* Topbar */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-[#D8E8F7] bg-white px-4 sm:px-6 md:h-20 md:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button type="button" onClick={() => setMenu(true)} aria-label="Open menu"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#D8E8F7] text-[#46627F] hover:bg-[#DCEEFF] lg:hidden">
              <Menu size={20} />
            </button>
            <div className="min-w-0">
              <p className="truncate text-lg font-bold text-[#23405F]">
                Administration
              </p>

              <p className="mt-1 hidden text-xs text-[#8CA0B5] sm:block">
                Vidyarthi Vigyan Manthan
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-3 md:gap-5">
            {/* Notification */}
<AdminBell />

            {user && <ProfileDropdown user={user} roleLabel="Admin" profileTo="/admin/settings" />}
          </div>
        </header>

        {/* Page Content */}
        <main className="min-w-0 p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default AdminLayout;