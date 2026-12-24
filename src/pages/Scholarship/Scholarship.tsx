import { useStudentT } from "../../lib/useStudentT";
import { useState } from "react";
import {
  CheckCircle2,
  FileText,
  GraduationCap,
  IndianRupee,
  X,
} from "lucide-react";
import { getCurrentUser, useStore } from "../../lib/store";
import { applyScholarship, myApplications } from "../../lib/studentData";

type ScholarshipData = {
  title: string;
  description: string;
  benefit: string;
  eligibility: string;
};

const scholarships: ScholarshipData[] = [
  {
    title: "Merit Scholarship",
    description:
      "Academic performance based scholarship for students with strong academic records.",
    benefit: "₹25,000",
    eligibility:
      "Students with good academic performance and consistent semester results.",
  },
  {
    title: "Need-Based Scholarship",
    description:
      "Financial assistance for eligible students who require educational support.",
    benefit: "₹50,000",
    eligibility:
      "Students meeting the required financial and academic eligibility criteria.",
  },
];

function Scholarship() {
  const { t } = useStudentT();
  const [selectedScholarship, setSelectedScholarship] =
    useState<ScholarshipData | null>(null);

  useStore();
  const user = getCurrentUser();
  // this student's own applications only
  const applications = myApplications();
  const applied = applications.map((a) => a.title);
  const statusFor = (title: string) => applications.find((a) => a.title === title)?.status ?? "Not applied";
  const [saveError, setSaveError] = useState("");
  const [, refresh] = useState(0); // storage writes do not notify React by themselves

  const handleApply = (title: string) => {
    if (!user || applied.includes(title)) return;
    setSaveError(applyScholarship(title) ?? "");
    refresh((n) => n + 1);
  };

  const isApplied = selectedScholarship
    ? applied.includes(selectedScholarship.title)
    : false;

  return (
    <div className="space-y-7">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-[#23405F]">
          {t("Scholarship")}
        </h1>

        <p className="mt-1 text-[#6B7F95]">
          {t("View scholarship opportunities, eligibility and application status.")}
        </p>
        <p role="note" className="mt-2 rounded-xl bg-amber-50 px-4 py-3 text-xs text-amber-700">
          {t("Demo placeholders: the scholarship names, amounts and eligibility text below are examples only, not official criteria. These scholarship details are demo placeholders. Application status reflects the latest status saved by the portal review workflow.")}
        </p>
        {saveError && <p role="alert" className="mt-2 text-sm text-red-600">{saveError}</p>}
      </div>

      {/* Summary */}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
        <div className="rounded-2xl border border-[#D8E8F7] bg-white p-5 shadow-sm">
          <div className="w-fit rounded-xl bg-[#DCEEFF] p-3">
            <GraduationCap
              size={22}
              className="text-[#4A90E2]"
            />
          </div>

          <p className="mt-4 text-sm text-[#6B7F95]">
            {t("Available Scholarships")}
          </p>

          <p className="mt-1 text-3xl font-bold text-[#23405F]">
            {scholarships.length}
          </p>
        </div>

        <div className="rounded-2xl border border-[#D8E8F7] bg-white p-5 shadow-sm">
          <div className="w-fit rounded-xl bg-[#DCEEFF] p-3">
            <IndianRupee
              size={22}
              className="text-[#4A90E2]"
            />
          </div>

          <p className="mt-4 text-sm text-[#6B7F95]">
            {t("Maximum Benefit")}
          </p>

          <p className="mt-1 text-3xl font-bold text-[#23405F]">
            ₹50K
          </p>
        </div>

        <div className="rounded-2xl border border-[#D8E8F7] bg-white p-5 shadow-sm">
          <div className="w-fit rounded-xl bg-[#DCEEFF] p-3">
            <CheckCircle2
              size={22}
              className="text-[#4A90E2]"
            />
          </div>

          <p className="mt-4 text-sm text-[#6B7F95]">
            {t("Applications")}
          </p>

          <p className="mt-1 text-3xl font-bold text-[#23405F]">
            {applied.length}
          </p>
        </div>
      </div>

      {/* Scholarship List */}
      <div className="space-y-4">
        {scholarships.map((scholarship) => {
          const alreadyApplied = applied.includes(
            scholarship.title,
          );

          return (
            <div
              key={t(scholarship.title)}
              className="rounded-2xl border border-[#D8E8F7] bg-white p-6 shadow-sm transition hover:shadow-md"
            >
              <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
                <div className="flex items-start gap-4">
                  <div className="rounded-xl bg-[#DCEEFF] p-3">
                    <GraduationCap
                      size={22}
                      className="text-[#4A90E2]"
                    />
                  </div>

                  <div>
                    <h2 className="font-semibold text-[#23405F]">
                      {t(scholarship.title)}
                    </h2>

                    <p className="mt-1 text-sm text-[#6B7F95]">
                      {t(scholarship.description)}
                    </p>

                    <p className="mt-2 text-sm font-medium text-[#4A90E2]">
                      {t("Benefit:")} {scholarship.benefit}
                    </p>

                    {alreadyApplied && (
                      <p className="mt-2 flex items-center gap-1 text-xs font-semibold text-emerald-600">
                        <CheckCircle2 size={14} />
                        {t("Application status:")} {t(statusFor(scholarship.title))}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={() =>
                      setSelectedScholarship(scholarship)
                    }
                    className="rounded-xl border border-[#D8E8F7] bg-[#F8FBFF] px-5 py-3 text-sm font-semibold text-[#4A90E2] hover:bg-[#DCEEFF]"
                  >
                    {t("View Details")}
                  </button>

                  <button
                    type="button"
                    onClick={() => handleApply(scholarship.title)}
                    disabled={alreadyApplied}
                    className={`rounded-xl px-5 py-3 text-sm font-semibold text-white ${
                      alreadyApplied
                        ? "cursor-not-allowed bg-emerald-500"
                        : "bg-[#4A90E2] hover:bg-[#3B7FCB]"
                    }`}
                  >
                    {alreadyApplied ? t("Applied") : t("Apply Now")}
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <section className="rounded-2xl border border-[#D8E8F7] bg-white p-6 shadow-sm">
        <h2 className="text-lg font-bold text-[#23405F]">{t("My Application History")}</h2>
        {applications.length === 0 ? <p className="mt-3 text-sm text-[#6B7F95]">{t("You have not submitted any scholarship applications yet.")}</p> : <div className="mt-4 overflow-x-auto"><table className="w-full text-left text-sm"><thead><tr className="border-b border-[#D8E8F7] text-[#6B7F95]"><th className="py-2 pr-4">{t("Scholarship")}</th><th className="py-2 pr-4">{t("Applied on")}</th><th className="py-2">{t("Status")}</th></tr></thead><tbody>{applications.map((a, i) => <tr key={`${t(a.title)}-${i}`} className="border-b border-[#EEF4FA]"><td className="py-3 pr-4 font-medium text-[#23405F]">{t(a.title)}</td><td className="py-3 pr-4 text-[#6B7F95]">{a.appliedOn || "—"}</td><td className="py-3 text-[#46627F]">{t(a.status)}</td></tr>)}</tbody></table></div>}
      </section>

      {/* Details Modal */}
      {selectedScholarship && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/30 p-5">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">
            <div className="flex items-start justify-between">
              <div>
                <h2 className="text-xl font-bold text-[#23405F]">
                  {t(selectedScholarship.title)}
                </h2>

                <p className="mt-1 text-sm text-[#6B7F95]">
                  {t("Scholarship Details")}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setSelectedScholarship(null)}
                className="flex h-9 w-9 items-center justify-center rounded-xl text-[#6B7F95] hover:bg-[#DCEEFF] hover:text-[#4A90E2]"
              >
                <X size={18} />
              </button>
            </div>

            <div className="mt-6 space-y-5">
              <div className="rounded-xl bg-[#F8FBFF] p-4">
                <p className="text-xs text-[#8CA0B5]">
                  {t("Description")}
                </p>

                <p className="mt-2 text-sm leading-6 text-[#46627F]">
                  {t(selectedScholarship.description)}
                </p>
              </div>

              <div className="flex items-center gap-3 rounded-xl bg-[#F8FBFF] p-4">
                <IndianRupee
                  size={20}
                  className="text-[#4A90E2]"
                />

                <div>
                  <p className="text-xs text-[#8CA0B5]">
                    {t("Scholarship Benefit")}
                  </p>

                  <p className="mt-1 font-semibold text-[#23405F]">
                    {selectedScholarship.benefit}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 rounded-xl bg-[#F8FBFF] p-4">
                <FileText
                  size={20}
                  className="mt-1 text-[#4A90E2]"
                />

                <div>
                  <p className="text-xs text-[#8CA0B5]">
                    {t("Eligibility")}
                  </p>

                  <p className="mt-1 text-sm leading-6 text-[#46627F]">
                    {t(selectedScholarship.eligibility)}
                  </p>
                </div>
              </div>

              {isApplied && (
                <div className="flex items-center gap-2 rounded-xl bg-emerald-50 p-4 text-sm font-medium text-emerald-600">
                  <CheckCircle2 size={18} />
                  {t("Application status:")} {statusFor(selectedScholarship.title)}
                </div>
              )}

              <button
                type="button"
                onClick={() =>
                  handleApply(selectedScholarship.title)
                }
                disabled={isApplied}
                className={`w-full rounded-xl px-4 py-3 font-semibold text-white ${
                  isApplied
                    ? "cursor-not-allowed bg-emerald-500"
                    : "bg-[#4A90E2] hover:bg-[#3B7FCB]"
                }`}
              >
                {isApplied
                  ? statusFor(selectedScholarship.title)
                  : t("Apply Now")}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Scholarship;