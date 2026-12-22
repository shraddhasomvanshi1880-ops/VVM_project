import { useStudentT } from "../../lib/useStudentT";
import { useState } from "react";
import { ArrowLeft, CheckCircle2, Send } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { addQuery } from "../../lib/studentData";

function RaiseQuery() {
  const { t } = useStudentT();
  const navigate = useNavigate();

  const [title, setTitle] = useState("");
  const [subject, setSubject] = useState("");
  const [description, setDescription] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = () => {
    if (!title.trim() || !subject || !description.trim()) {
      alert("Please fill all the fields.");
      return;
    }

    const e = addQuery({ title: title.trim(), subject, description: description.trim() });
    if (e) {
      setError(e); // the query was NOT saved – do not show the success message
      return;
    }
    setError("");

    setSubmitted(true);

    setTimeout(() => {
      navigate("/student/doubts");
    }, 1200);
  };

  return (
    <div className="space-y-7">
      <Link
        to="/student/doubts"
        className="inline-flex items-center gap-2 text-sm font-semibold text-[#4A90E2] hover:underline"
      >
        <ArrowLeft size={17} />
        {t("Back to My Doubts")}
      </Link>

      <div>
        <h1 className="text-3xl font-bold text-[#23405F]">
          {t("Raise a Query")}
        </h1>

        <p className="mt-1 text-[#6B7F95]">
          {t("Send your question to your mentor.")}
        </p>
      </div>

      <div className="max-w-3xl rounded-2xl border border-[#D8E8F7] bg-white p-7 shadow-sm">
        {error && (
          <div role="alert" className="mb-6 rounded-xl bg-red-50 p-4 text-sm font-medium text-red-600">{error}</div>
        )}
        {submitted && (
          <div className="mb-6 flex items-center gap-3 rounded-xl bg-emerald-50 p-4 text-sm font-medium text-emerald-600">
            <CheckCircle2 size={20} />
            {t("Query submitted successfully!")}
          </div>
        )}

        <div className="space-y-5">
          <div>
            <label className="mb-2 block text-sm font-semibold text-[#23405F]">
              {t("Query Title")}
            </label>

            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={t("Enter your query title")}
              className="w-full rounded-xl border border-[#D8E8F7] bg-[#F8FBFF] px-4 py-3 text-sm text-[#23405F] outline-none focus:border-[#4A90E2]"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-[#23405F]">
              {t("Subject")}
            </label>

            <select
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="w-full rounded-xl border border-[#D8E8F7] bg-[#F8FBFF] px-4 py-3 text-sm text-[#23405F] outline-none focus:border-[#4A90E2]"
            >
              <option value="">{t("Select Subject")}</option>
              <option value="Data Structures">
                {t("Data Structures")}
              </option>
              <option value="DBMS">{t("DBMS")}</option>
              <option value="Operating Systems">
                {t("Operating Systems")}
              </option>
              <option value="Java Programming">
                {t("Java Programming")}
              </option>
            </select>
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-[#23405F]">
              {t("Describe your doubt")}
            </label>

            <textarea
              rows={6}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder={t("Write your question here...")}
              className="w-full resize-none rounded-xl border border-[#D8E8F7] bg-[#F8FBFF] px-4 py-3 text-sm text-[#23405F] outline-none focus:border-[#4A90E2]"
            />
          </div>

          <button
            type="button"
            onClick={handleSubmit}
            disabled={submitted}
            className="flex items-center justify-center gap-2 rounded-xl bg-[#4A90E2] px-6 py-3 text-sm font-semibold text-white hover:bg-[#3B7FCB] disabled:cursor-not-allowed disabled:opacity-70"
          >
            <Send size={17} />
            {submitted ? t("Submitting...") : t("Submit Query")}
          </button>
        </div>
      </div>
    </div>
  );
}

export default RaiseQuery;