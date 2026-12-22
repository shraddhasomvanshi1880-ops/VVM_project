import { useStudentT } from "../../lib/useStudentT";
import { useState } from "react";
import {
  Award,
  BarChart3,
  CheckCircle2,
  GraduationCap,
  X,
} from "lucide-react";
import { subjectResults, useStudentWork } from "../../lib/studentWork";

type Subject = ReturnType<typeof subjectResults>[number];

function Results() {
  const { t } = useStudentT();
  const work = useStudentWork();
  const subjects = subjectResults(work);
  const earned = subjects.reduce((n, x) => n + x.earned, 0);
  const possible = subjects.reduce((n, x) => n + x.possible, 0);
  const overall = possible ? Math.round((earned / possible) * 100) : 0;
  const markedCount = subjects.reduce((n, x) => n + x.items.length, 0);
  const [selectedSubject, setSelectedSubject] =
    useState<Subject | null>(null);

  return (
    <div className="space-y-7">
      <div>
        <h1 className="text-3xl font-bold text-[#23405F]">
          {t("My Results")}
        </h1>

        <p className="mt-1 text-[#6B7F95]">
          {t("View your academic performance and semester results.")}
        </p>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-[#D8E8F7] bg-white p-5 shadow-sm">
          <div className="w-fit rounded-xl bg-[#DCEEFF] p-3">
            <GraduationCap
              size={22}
              className="text-[#4A90E2]"
            />
          </div>

          <p className="mt-4 text-sm text-[#6B7F95]">
            {t("Overall Marks")}
          </p>

          <p className="mt-1 text-3xl font-bold text-[#23405F]">
            {possible ? `${overall}%` : "—"}
          </p>
        </div>

        <div className="rounded-2xl border border-[#D8E8F7] bg-white p-5 shadow-sm">
          <div className="w-fit rounded-xl bg-[#DCEEFF] p-3">
            <BarChart3
              size={22}
              className="text-[#4A90E2]"
            />
          </div>

          <p className="mt-4 text-sm text-[#6B7F95]">
            {t("Subjects")}
          </p>

          <p className="mt-1 text-3xl font-bold text-[#23405F]">
            {subjects.length}
          </p>
        </div>

        <div className="rounded-2xl border border-[#D8E8F7] bg-white p-5 shadow-sm">
          <div className="w-fit rounded-xl bg-[#DCEEFF] p-3">
            <Award
              size={22}
              className="text-[#4A90E2]"
            />
          </div>

          <p className="mt-4 text-sm text-[#6B7F95]">
            {t("Marks Scored")}
          </p>

          <p className="mt-1 text-3xl font-bold text-[#23405F]">
            {earned}/{possible}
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
            {t("Items Marked")}
          </p>

          <p className="mt-1 text-3xl font-bold text-[#23405F]">
            {markedCount}
          </p>
        </div>
      </div>

      {/* Subject Results */}
      <div className="rounded-2xl border border-[#D8E8F7] bg-white p-6 shadow-sm">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-[#23405F]">
              {t("Your Results")}
            </h2>

            <p className="mt-1 text-sm text-[#6B7F95]">
              {t("Assignments and quizzes your mentor has marked, grouped by subject. Click one for details.")}
            </p>
          </div>

          <span className="rounded-full bg-[#DCEEFF] px-4 py-2 text-xs font-semibold text-[#4A90E2]">
            {t("Live")}
          </span>
        </div>

        <div className="mt-6 space-y-4">
          {subjects.length === 0 && <p className="py-6 text-center text-sm text-[#6B7F95]">{t("No marks yet. Results appear here once your mentor marks your work or you finish a quiz.")}</p>}
          {subjects.map((subject) => (
            <button
              key={subject.name}
              type="button"
              onClick={() => setSelectedSubject(subject)}
              className="w-full rounded-xl border border-[#D8E8F7] p-4 text-left transition hover:bg-[#F8FBFF] hover:shadow-sm"
            >
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-semibold text-[#23405F]">
                    {subject.name}
                  </h3>

                  <p className="mt-1 text-xs text-[#8CA0B5]">
                    {t("Grade")} {subject.grade}
                  </p>
                </div>

                <div className="text-right">
                  <p className="font-bold text-[#4A90E2]">
                    {subject.earned}/{subject.possible}
                  </p>

                  <p className="mt-1 text-xs text-[#8CA0B5]">
                    {t("View Details")}
                  </p>
                </div>
              </div>

              <div className="mt-3 h-2 overflow-hidden rounded-full bg-[#EAF4FF]">
                <div
                  className="h-full rounded-full bg-[#4A90E2]"
                  style={{
                    width: `${subject.pct}%`,
                  }}
                />
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Details Modal */}
      {selectedSubject && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/30 p-5">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">
            <div className="flex items-start justify-between">
              <div>
                <h2 className="text-xl font-bold text-[#23405F]">
                  {selectedSubject.name}
                </h2>

                <p className="mt-1 text-sm text-[#6B7F95]">
                  {t("Marks breakdown")}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setSelectedSubject(null)}
                className="flex h-9 w-9 items-center justify-center rounded-xl text-[#6B7F95] hover:bg-[#DCEEFF] hover:text-[#4A90E2]"
              >
                <X size={18} />
              </button>
            </div>

            <div className="mt-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="rounded-xl bg-[#F8FBFF] p-4">
                  <p className="text-xs text-[#8CA0B5]">
                    {t("Marks")}
                  </p>

                  <p className="mt-1 text-2xl font-bold text-[#4A90E2]">
                    {selectedSubject.earned}/{selectedSubject.possible}
                  </p>
                </div>

                <div className="rounded-xl bg-[#F8FBFF] p-4">
                  <p className="text-xs text-[#8CA0B5]">
                    {t("Grade")}
                  </p>

                  <p className="mt-1 text-2xl font-bold text-[#23405F]">
                    {selectedSubject.grade}
                  </p>
                </div>
              </div>

              <div className="max-h-56 space-y-2 overflow-y-auto">
                {selectedSubject.items.map((it, i) => (
                  <div key={i} className="rounded-xl bg-[#F8FBFF] p-4">
                    <div className="flex items-center justify-between gap-2 text-sm font-semibold text-[#23405F]"><span>{it.title} <span className="text-xs font-normal text-[#8CA0B5]">· {t(it.kind)}</span></span><span className="text-[#4A90E2]">{it.got}/{it.of}</span></div>
                    {it.feedback && <p className="mt-1 text-sm text-[#46627F]">{it.feedback}</p>}
                  </div>
                ))}
              </div>
              <div className="flex items-center gap-2 rounded-xl bg-emerald-50 p-4 text-sm font-medium text-emerald-600">
                <CheckCircle2 size={18} />
                {t("Marks include assignments and quizzes")}
              </div>

              <button
                type="button"
                onClick={() => setSelectedSubject(null)}
                className="w-full rounded-xl bg-[#4A90E2] px-5 py-3 font-semibold text-white hover:bg-[#3B7FCB]"
              >
                {t("Close Details")}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Results;