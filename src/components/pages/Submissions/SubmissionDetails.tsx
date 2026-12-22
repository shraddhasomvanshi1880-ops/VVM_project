import { useStudentT } from "../../lib/useStudentT";
import {
  ArrowLeft,
  CheckCircle2,
  Clock3,
  FileText,
  User,
} from "lucide-react";
import { Link, useParams } from "react-router-dom";
import FileLinks from "../../components/FileLinks";
import { useStudentWork } from "../../lib/studentWork";

function SubmissionDetails() {
  const { t } = useStudentT();
  const { id } = useParams();

  const { submissions } = useStudentWork();
  const submission = submissions.find((x) => x.id === id);

  if (!submission) {
    return (
      <div className="space-y-5">
        <Link
          to="/student/submissions"
          className="inline-flex items-center gap-2 text-sm font-semibold text-[#4A90E2] hover:underline"
        >
          <ArrowLeft size={17} />
          {t("Back to My Submissions")}
        </Link>

        <div className="rounded-2xl border border-[#D8E8F7] bg-white p-8 text-center shadow-sm">
          <h1 className="text-xl font-bold text-[#23405F]">
            {t("Submission not found")}
          </h1>

          <p className="mt-2 text-sm text-[#6B7F95]">
            {t("The requested submission does not exist.")}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-7">
      <Link
        to="/student/submissions"
        className="inline-flex items-center gap-2 text-sm font-semibold text-[#4A90E2] hover:underline"
      >
        <ArrowLeft size={17} />
        {t("Back to My Submissions")}
      </Link>

      <div>
        <h1 className="text-3xl font-bold text-[#23405F]">
          {t("Submission Details")}
        </h1>

        <p className="mt-1 text-[#6B7F95]">
          {t("View your submission and evaluation details.")}
        </p>
      </div>

      <div className="rounded-2xl border border-[#D8E8F7] bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
          <div className="flex items-start gap-4">
            <div className="rounded-xl bg-[#DCEEFF] p-3">
              <FileText
                size={24}
                className="text-[#4A90E2]"
              />
            </div>

            <div>
              <h2 className="text-xl font-bold text-[#23405F]">
                {submission.title}
              </h2>

              <p className="mt-1 text-sm text-[#6B7F95]">
                {submission.subject}
              </p>
            </div>
          </div>

          <span
            className={`flex w-fit items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold ${
              submission.status === "Evaluated"
                ? "bg-emerald-50 text-emerald-600"
                : "bg-[#DCEEFF] text-[#4A90E2]"
            }`}
          >
            {submission.status === "Evaluated" ? (
              <CheckCircle2 size={15} />
            ) : (
              <Clock3 size={15} />
            )}

            {t(submission.status)}
          </span>
        </div>

        <div className="my-6 border-t border-[#D8E8F7]" />

        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          <div>
            <p className="text-xs text-[#8CA0B5]">
              {t("Submission ID")}
            </p>

            <p className="mt-1 font-semibold text-[#23405F]">
              SUB-{String(id).padStart(4, "0")}
            </p>
          </div>

          <div>
            <p className="text-xs text-[#8CA0B5]">
              {t("Submitted On")}
            </p>

            <p className="mt-1 font-semibold text-[#23405F]">
              {submission.submittedOn}
            </p>
          </div>

          <div>
            <p className="text-xs text-[#8CA0B5]">
              {t("Marks")}
            </p>

            <p className="mt-1 font-semibold text-[#4A90E2]">
              {submission.marks}
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-[#D8E8F7] bg-white p-6 shadow-sm">
          <h2 className="text-lg font-bold text-[#23405F]">
            {t("Your Submission")}
          </h2>

          {submission.answer && <p className="mt-4 rounded-xl bg-[#F8FBFF] p-4 text-sm text-[#46627F]">{submission.answer}</p>}
          <div className="mt-4"><FileLinks files={submission.files} empty={t("No file was attached.")} /></div>
        </div>

        <div className="rounded-2xl border border-[#D8E8F7] bg-white p-6 shadow-sm">
          <h2 className="text-lg font-bold text-[#23405F]">
            {t("Marked By")}
          </h2>

          <div className="mt-5 flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#DCEEFF] font-semibold text-[#4A90E2]">
              {submission.mentor.replace(/^Dr\.?\s*/i, "").split(" ").map((w) => w[0]).slice(0, 2).join("").toUpperCase()}
            </div>

            <div>
              <div className="flex items-center gap-2">
                <User
                  size={16}
                  className="text-[#4A90E2]"
                />

                <p className="font-semibold text-[#23405F]">
                  {submission.mentor}
                </p>
              </div>

              <p className="mt-1 text-sm text-[#6B7F95]">
                {t("Academic Mentor")}
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-[#D8E8F7] bg-white p-6 shadow-sm">
        <div className="flex items-center gap-2">
          <Clock3
            size={20}
            className="text-[#4A90E2]"
          />

          <h2 className="text-lg font-bold text-[#23405F]">
            {t("Mentor Feedback")}
          </h2>
        </div>

        <div className="mt-4 rounded-xl bg-[#F8FBFF] p-5">
          <p className="leading-7 text-[#46627F]">
            {submission.feedback}
          </p>
        </div>
      </div>
    </div>
  );
}

export default SubmissionDetails;