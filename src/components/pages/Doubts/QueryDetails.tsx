import { useStudentT } from "../../lib/useStudentT";
import {
  ArrowLeft,
  CheckCircle2,
  Clock3,
  MessageCircleQuestion,
} from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { useStore } from "../../lib/store";
import { myQuery } from "../../lib/studentData";

function QueryDetails() {
  const { t } = useStudentT();
  useStore();
  const { id } = useParams();
  // found only when it belongs to the logged-in student
  const query = myQuery(id);

  if (!query) {
    return (
      <div className="space-y-5">
        <Link
          to="/student/doubts"
          className="inline-flex items-center gap-2 text-sm font-semibold text-[#4A90E2] hover:underline"
        >
          <ArrowLeft size={17} />
          {t("Back to My Doubts")}
        </Link>

        <div className="rounded-2xl border border-[#D8E8F7] bg-white p-8 text-center shadow-sm">
          <h1 className="text-xl font-bold text-[#23405F]">
            {t("Query not found")}
          </h1>

          <p className="mt-2 text-sm text-[#6B7F95]">
            {t("This query does not exist in your account.")}
          </p>
        </div>
      </div>
    );
  }

  // The persisted response, not a status flag alone, is the source of truth.
  const mentorResponse = typeof query.response === "string" ? query.response.trim() : "";
  const isAnswered = mentorResponse.length > 0;

  return (
    <div className="space-y-7">
      {/* Back */}
      <Link
        to="/student/doubts"
        className="inline-flex items-center gap-2 text-sm font-semibold text-[#4A90E2] hover:underline"
      >
        <ArrowLeft size={17} />
        {t("Back to My Doubts")}
      </Link>

      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-[#23405F]">
          {t("Query Details")}
        </h1>

        <p className="mt-1 text-[#6B7F95]">
          {t("View your question and mentor response.")}
        </p>
      </div>

      {/* Main Card */}
      <div className="rounded-2xl border border-[#D8E8F7] bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
          <div className="flex items-start gap-4">
            <div className="rounded-xl bg-[#DCEEFF] p-3">
              <MessageCircleQuestion
                size={24}
                className="text-[#4A90E2]"
              />
            </div>

            <div>
              <h2 className="text-xl font-bold text-[#23405F]">
                {query.title}
              </h2>

              <p className="mt-1 text-sm text-[#6B7F95]">
                {query.subject}
              </p>

              <p className="mt-1 text-xs text-[#8CA0B5]">
                {t("Query ID:")} {query.id}
              </p>
            </div>
          </div>

          <span
            className={`flex w-fit items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold ${
              isAnswered
                ? "bg-emerald-50 text-emerald-600"
                : "bg-[#DCEEFF] text-[#4A90E2]"
            }`}
          >
            {isAnswered ? (
              <CheckCircle2 size={15} />
            ) : (
              <Clock3 size={15} />
            )}

            {t(query.status)}
          </span>
        </div>

        <div className="my-6 border-t border-[#D8E8F7]" />

        {/* Question */}
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-[#8CA0B5]">
            {t("Your Question")}
          </p>

          <div className="mt-3 rounded-xl bg-[#F8FBFF] p-5">
            <p className="leading-7 text-[#46627F]">
              {query.description}
            </p>
          </div>
        </div>

        {/* Response */}
        <div className="mt-6">
          <p className="text-xs font-semibold uppercase tracking-wide text-[#8CA0B5]">
            {t("Mentor Response")}
          </p>

          {isAnswered ? (
            <div className="mt-3 rounded-xl bg-[#DCEEFF] p-5">
              <p className="leading-7 text-[#46627F]">
                {mentorResponse}
              </p>
            </div>
          ) : (
            <div className="mt-3 rounded-xl border border-dashed border-[#D8E8F7] bg-[#F8FBFF] p-6 text-center">
              <Clock3
                size={28}
                className="mx-auto text-[#4A90E2]"
              />

              <h3 className="mt-3 font-semibold text-[#23405F]">
                {query.status === "Answered" ? t("Response not available") : t("Waiting for mentor response")}
              </h3>

              <p className="mt-1 text-sm text-[#6B7F95]">
                {query.status === "Answered"
                  ? t("This record is marked answered, but no written response is stored. Please contact your mentor for clarification.")
                  : t("Your query has been submitted. Your mentor's written response will appear here when it is saved.")}
              </p>
            </div>
          )}
        </div>

        {/* Info */}
        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="rounded-xl bg-[#F8FBFF] p-4">
            <p className="text-xs text-[#8CA0B5]">
              {t("Submitted On")}
            </p>

            <p className="mt-1 font-semibold text-[#23405F]">
              {query.date}
            </p>
          </div>

          <div className="rounded-xl bg-[#F8FBFF] p-4">
            <p className="text-xs text-[#8CA0B5]">
              {t("Current Status")}
            </p>

            <p className="mt-1 font-semibold text-[#23405F]">
              {t(query.status)}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default QueryDetails;