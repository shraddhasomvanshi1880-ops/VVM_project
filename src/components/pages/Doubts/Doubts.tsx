import { useStudentT } from "../../lib/useStudentT";
import {
  Clock3,
  MessageCircleQuestion,
  Plus,
} from "lucide-react";
import { Link } from "react-router-dom";
import { getCurrentUser, useStore } from "../../lib/store";
import { isSampleStudent, myQueries } from "../../lib/studentData";

function Doubts() {
  const { t } = useStudentT();
  useStore();
  const user = getCurrentUser();
  // only this student's own queries
  const queries = myQueries(user);

  const pendingCount = queries.filter(
    (query) => query.status === "Pending",
  ).length;

  const answeredCount = queries.filter(
    (query) => query.status === "Answered",
  ).length;

  return (
    <div className="space-y-7">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-[#23405F]">
            {t("My Doubts")}
          </h1>

          <p className="mt-1 text-[#6B7F95]">
            {t("Ask questions and track your queries with your mentor.")}
          </p>
        </div>

        <Link
          to="/student/raise-query"
          className="flex items-center justify-center gap-2 rounded-xl bg-[#4A90E2] px-5 py-3 font-semibold text-white hover:bg-[#3B7FCB]"
        >
          <Plus size={18} />
          {t("Raise a Query")}
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="rounded-2xl border border-[#D8E8F7] bg-white p-5 shadow-sm">
          <p className="text-sm text-[#6B7F95]">
            {t("Total Queries")}
          </p>

          <p className="mt-2 text-3xl font-bold text-[#23405F]">
            {queries.length}
          </p>
        </div>

        <div className="rounded-2xl border border-[#D8E8F7] bg-white p-5 shadow-sm">
          <p className="text-sm text-[#6B7F95]">
            {t("Pending")}
          </p>

          <p className="mt-2 text-3xl font-bold text-[#4A90E2]">
            {pendingCount}
          </p>
        </div>

        <div className="rounded-2xl border border-[#D8E8F7] bg-white p-5 shadow-sm">
          <p className="text-sm text-[#6B7F95]">
            {t("Answered")}
          </p>

          <p className="mt-2 text-3xl font-bold text-[#23405F]">
            {answeredCount}
          </p>
        </div>
      </div>

      {isSampleStudent(user) && (
        <p className="rounded-xl bg-amber-50 px-4 py-3 text-xs text-amber-700">
          {t("Demo account: QRY-1024, QRY-1025 and QRY-1026 are sample doubts that come with the demo student only.")}
        </p>
      )}

      <div className="space-y-4">
        {queries.length === 0 && (
          <div className="rounded-2xl border border-dashed border-[#D8E8F7] bg-white p-8 text-center text-sm text-[#6B7F95]">
            {t("You have not raised any queries yet. Use “Raise a Query” to ask your mentor.")}
          </div>
        )}
        {[...queries].reverse().map((query) => (
          <Link
            key={query.id}
            to={`/student/query-details/${query.id}`}
            className="block rounded-2xl border border-[#D8E8F7] bg-white p-5 shadow-sm transition hover:bg-[#F8FBFF] hover:shadow-md"
          >
            <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
              <div className="flex items-start gap-4">
                <div className="rounded-xl bg-[#DCEEFF] p-3">
                  <MessageCircleQuestion
                    size={22}
                    className="text-[#4A90E2]"
                  />
                </div>

                <div>
                  <h3 className="font-semibold text-[#23405F]">
                    {query.title}
                  </h3>

                  <p className="mt-1 text-sm text-[#6B7F95]">
                    {query.subject}
                  </p>

                  <p className="mt-2 text-sm text-[#46627F]">
                    {query.description}
                  </p>

                  <div className="mt-3 flex items-center gap-2 text-xs text-[#8CA0B5]">
                    <Clock3 size={14} />
                    {query.date}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <span
                  className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                    query.status === "Answered"
                      ? "bg-emerald-50 text-emerald-600"
                      : "bg-[#DCEEFF] text-[#4A90E2]"
                  }`}
                >
                  {t(query.status)}
                </span>

                <span className="text-sm font-semibold text-[#4A90E2]">
                  {t("View Details →")}
                </span>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}

export default Doubts;