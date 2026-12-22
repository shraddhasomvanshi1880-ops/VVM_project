import { useStudentT } from "../../lib/useStudentT";
import {
  Bell,
  CheckCircle2,
  FileText,
  Megaphone,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useNotesFor, markNoteRead, markAllNotesRead } from "../../lib/classroom";
import { getCurrentUser } from "../../lib/store";

type Notification = {
  id: number;
  title: string;
  message: string;
  time: string;
  type: string;
  icon: typeof Bell;
  read: boolean;
  link: string;
};

function iconFor(type: string) {
  return type === "Submission" || type === "Assignment" || type === "Quiz" ? FileText : type === "Query" ? Megaphone : CheckCircle2;
}

// The page and bell share a live read state; changes in either are reflected immediately.
function Notifications() {
  const { t } = useStudentT();
  const navigate = useNavigate();
  const me = getCurrentUser();
  const notifications: Notification[] = useNotesFor(me?.sid).map((n) => ({ ...n, icon: iconFor(n.type) }));
  const unreadCount = notifications.filter((n) => !n.read).length;

  const openNotification = (notification: Notification) => {
    if (me) markNoteRead(me.sid, notification.id);
    navigate(`/student/notifications/${notification.id}`);
  };
  const markAllAsRead = () => { if (me) markAllNotesRead(me.sid); };

  return (
    <div className="space-y-7">
      {/* Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-[#23405F]">
            {t("Notifications")}
          </h1>

          <p className="mt-1 text-[#6B7F95]">
            {t("Stay updated with announcements, reminders and academic updates.")}
          </p>
        </div>

        {unreadCount > 0 && (
          <button
            type="button"
            onClick={markAllAsRead}
            className="rounded-xl border border-[#D8E8F7] bg-white px-5 py-3 text-sm font-semibold text-[#4A90E2] hover:bg-[#DCEEFF]"
          >
            {t("Mark all as read")}
          </button>
        )}
      </div>

      {/* Summary */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
        <div className="rounded-2xl border border-[#D8E8F7] bg-white p-5 shadow-sm">
          <div className="w-fit rounded-xl bg-[#DCEEFF] p-3">
            <Bell
              size={21}
              className="text-[#4A90E2]"
            />
          </div>

          <p className="mt-4 text-sm text-[#6B7F95]">
            {t("Total Notifications")}
          </p>

          <p className="mt-1 text-3xl font-bold text-[#23405F]">
            {notifications.length}
          </p>
        </div>

        <div className="rounded-2xl border border-[#D8E8F7] bg-white p-5 shadow-sm">
          <div className="w-fit rounded-xl bg-[#DCEEFF] p-3">
            <Bell
              size={21}
              className="text-[#4A90E2]"
            />
          </div>

          <p className="mt-4 text-sm text-[#6B7F95]">
            {t("Unread")}
          </p>

          <p className="mt-1 text-3xl font-bold text-[#23405F]">
            {unreadCount}
          </p>
        </div>

        <div className="rounded-2xl border border-[#D8E8F7] bg-white p-5 shadow-sm">
          <div className="w-fit rounded-xl bg-[#DCEEFF] p-3">
            <CheckCircle2
              size={21}
              className="text-[#4A90E2]"
            />
          </div>

          <p className="mt-4 text-sm text-[#6B7F95]">
            {t("Read")}
          </p>

          <p className="mt-1 text-3xl font-bold text-[#23405F]">
            {notifications.length - unreadCount}
          </p>
        </div>
      </div>

      {/* Notification List */}
      <div className="space-y-4">
        {notifications.map((notification) => {
          const Icon = notification.icon;

          return (
            <button
              key={notification.id}
              type="button"
              onClick={() =>
                openNotification(notification)
              }
              className={`w-full rounded-2xl border p-5 text-left shadow-sm transition hover:shadow-md ${
                notification.read
                  ? "border-[#D8E8F7] bg-white"
                  : "border-[#B9D9F5] bg-[#F8FBFF]"
              }`}
            >
              <div className="flex items-start gap-4">
                <div className="rounded-xl bg-[#DCEEFF] p-3">
                  <Icon
                    size={21}
                    className="text-[#4A90E2]"
                  />
                </div>

                <div className="flex-1">
                  <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
                    <div className="flex items-center gap-2">
                      <h2 className="font-semibold text-[#23405F]">
                        {t(notification.title)}
                      </h2>

                      {!notification.read && (
                        <span className="h-2.5 w-2.5 rounded-full bg-[#4A90E2]" />
                      )}
                    </div>

                    <span className="text-xs text-[#8CA0B5]">
                      {notification.time}
                    </span>
                  </div>

                  <p className="mt-2 text-sm leading-6 text-[#6B7F95]">
                    {t(notification.message)}
                  </p>

                  <div className="mt-3 flex items-center justify-between">
                    <span className="rounded-full bg-[#DCEEFF] px-3 py-1 text-xs font-semibold text-[#4A90E2]">
                      {t(notification.type)}
                    </span>

                    <span className="text-xs font-semibold text-[#4A90E2]">
                      {t("Open →")}
                    </span>
                  </div>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default Notifications;