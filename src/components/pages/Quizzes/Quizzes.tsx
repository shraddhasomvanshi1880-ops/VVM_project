import { useStudentT } from "../../lib/useStudentT";
// Student quizzes: take a quiz set by the mentor (one attempt), get scored at once, and review the answers.
import { useState } from "react";
import { ArrowLeft, CheckCircle2, ClipboardList, Clock3, X } from "lucide-react";
import { attemptQuiz, quizTotal, type Quiz } from "../../lib/classroom";
import { niceDate, useStudentWork } from "../../lib/studentWork";

const card = "rounded-2xl border border-[#D8E8F7] bg-white p-6 shadow-sm";
const btn = "rounded-xl bg-[#4A90E2] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#3B7FCB]";

function Review({ quiz, sid, onBack }: { quiz: Quiz; sid: string; onBack: () => void }) {
  const { t } = useStudentT();
  const picked = quiz.attempts?.[sid]?.answers;
  const total = quizTotal(quiz); const score = quiz.scores[sid] ?? 0;
  return (
    <div className="space-y-6">
      <button onClick={onBack} className="inline-flex items-center gap-2 text-sm font-semibold text-[#4A90E2] hover:underline"><ArrowLeft size={17} />{t("Back to Quizzes")}</button>
      <div className="rounded-2xl bg-[#4A90E2] p-7 text-white">
        <p className="text-sm text-blue-100">{quiz.subject} · {quiz.title}</p>
        <p className="mt-1 text-4xl font-bold">{score} / {total}</p>
        <p className="mt-1 text-sm text-blue-100">{total ? Math.round((score / total) * 100) : 0}{t("% · counted in your progress and results")}</p>
      </div>
      {picked ? quiz.questions.map((q, i) => (
        <div key={i} className={card}>
          <div className="flex items-start justify-between gap-3"><h3 className="font-semibold text-[#23405F]">{i + 1}. {q.text}</h3>
            {picked[i] === q.correct ? <span className="flex items-center gap-1 text-sm font-semibold text-emerald-600"><CheckCircle2 size={16} />+{q.marks}</span> : <span className="flex items-center gap-1 text-sm font-semibold text-red-500"><X size={16} />0 / {q.marks}</span>}
          </div>
          <ul className="mt-3 space-y-1.5">{q.options.map((o, k) => (
            <li key={k} className={`rounded-lg px-3 py-2 text-sm ${k === q.correct ? "bg-emerald-50 font-semibold text-emerald-700" : k === picked[i] ? "bg-red-50 text-red-600" : "bg-[#F8FBFF] text-[#46627F]"}`}>
              {o}{k === q.correct && t(" ✓ correct answer")}{k === picked[i] && k !== q.correct && t(" — your answer")}
            </li>))}
          </ul>
        </div>
      )) : <p className={card}>{t("Your mentor entered this score directly, so there is no answer sheet to review.")}</p>}
    </div>
  );
}

function Take({ quiz, sid, onBack }: { quiz: Quiz; sid: string; onBack: () => void }) {
  const { t } = useStudentT();
  const [answers, setAnswers] = useState<number[]>(quiz.questions.map(() => -1)); const [error, setError] = useState("");
  const submit = () => { const err = attemptQuiz(quiz.id, sid, answers); if (err) setError(err); else onBack(); };
  const left = answers.filter((a) => a < 0).length;
  return (
    <div className="space-y-6">
      <button onClick={onBack} className="inline-flex items-center gap-2 text-sm font-semibold text-[#4A90E2] hover:underline"><ArrowLeft size={17} />{t("Back to Quizzes")}</button>
      <div><h1 className="text-3xl font-bold text-[#23405F]">{quiz.title}</h1><p className="mt-1 text-[#6B7F95]">{quiz.subject} · {quizTotal(quiz)} {t("marks · one attempt only")}</p></div>
      {quiz.questions.map((q, i) => (
        <div key={i} className={card}>
          <div className="flex justify-between gap-3"><h3 className="font-semibold text-[#23405F]">{i + 1}. {q.text}</h3><span className="shrink-0 text-xs font-semibold text-[#8CA0B5]">{q.marks} {t("mark")}{q.marks === 1 ? "" : t("s")}</span></div>
          <div className="mt-3 space-y-2">{q.options.map((o, k) => (
            <label key={k} className={`flex cursor-pointer items-center gap-3 rounded-xl border px-4 py-3 text-sm ${answers[i] === k ? "border-[#4A90E2] bg-[#DCEEFF] text-[#23405F]" : "border-[#D8E8F7] text-[#46627F] hover:bg-[#F8FBFF]"}`}>
              <input type="radio" name={`q${i}`} checked={answers[i] === k} onChange={() => { setAnswers(answers.map((a, j) => (j === i ? k : a))); setError(""); }} />{o}
            </label>))}
          </div>
        </div>
      ))}
      {error && <div className="rounded-xl bg-red-50 p-4 text-sm font-medium text-red-600">{t(error)}</div>}
      <div className="flex items-center gap-4"><button onClick={submit} className={btn}>{t("Submit quiz")}</button><span className="text-sm text-[#6B7F95]">{left ? `${left} question${left === 1 ? "" : "s"} left` : t("All answered")}</span></div>
    </div>
  );
}

function Quizzes() {
  const { t } = useStudentT();
  const { me, quizzes } = useStudentWork();
  const [mode, setMode] = useState<{ id: number; kind: "take" | "review" } | null>(null);
  const open = mode && quizzes.find((q) => q.quiz.id === mode.id)?.quiz;
  if (open && mode.kind === "take" && quizzes.find((q) => q.quiz.id === open.id)?.done === false) return <Take quiz={open} sid={me.sid} onBack={() => setMode(null)} />;
  if (open) return <Review quiz={open} sid={me.sid} onBack={() => setMode(null)} />;
  const todo = quizzes.filter((q) => !q.done && q.quiz.status === "Active").length;
  return (
    <div className="space-y-7">
      <div><h1 className="text-3xl font-bold text-[#23405F]">{t("Quizzes")}</h1><p className="mt-1 text-[#6B7F95]">{t("Quizzes set by your mentor. Each can be attempted once and is scored straight away.")}</p></div>
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
        {[["Total quizzes", quizzes.length], ["To attempt", todo], ["Completed", quizzes.filter((q) => q.done).length]].map(([l, v]) => (
          <div key={l} className="rounded-2xl border border-[#D8E8F7] bg-white p-5 shadow-sm"><div className="w-fit rounded-xl bg-[#DCEEFF] p-3"><ClipboardList size={21} className="text-[#4A90E2]" /></div><p className="mt-4 text-sm text-[#6B7F95]">{t(String(l))}</p><p className="mt-1 text-3xl font-bold text-[#23405F]">{v}</p></div>
        ))}
      </div>
      {quizzes.length === 0 && <div className="rounded-2xl border border-dashed border-[#D8E8F7] bg-white py-14 text-center text-[#6B7F95]">{t("Your mentor has not assigned any quiz to your standard yet.")}</div>}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {quizzes.map(({ quiz, total, done, score, overdue }) => (
          <div key={quiz.id} className={card}>
            <div className="flex items-start justify-between gap-3">
              <div><span className="rounded-lg bg-[#DCEEFF] px-3 py-1 text-xs font-semibold text-[#4A90E2]">{quiz.subject}</span><h2 className="mt-3 text-lg font-bold text-[#23405F]">{quiz.title}</h2></div>
              <span className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${done ? "bg-green-50 text-green-600" : quiz.status === "Closed" ? "bg-slate-100 text-slate-500" : overdue ? "bg-red-50 text-red-500" : "bg-orange-50 text-orange-500"}`}>{done ? `${score} / ${total}` : quiz.status === "Closed" ? t("Closed") : overdue ? t("Overdue") : "To attempt"}</span>
            </div>
            <div className="mt-4 flex flex-wrap gap-4 text-sm text-[#6B7F95]"><span className="flex items-center gap-2"><Clock3 size={16} className="text-[#4A90E2]" />{t("Due:")} {niceDate(quiz.due)}</span><span>{quiz.questions.length} {t("questions ·")} {total} {t("marks")}</span></div>
            <div className="mt-5">
              {done ? <button onClick={() => setMode({ id: quiz.id, kind: "review" })} className={btn}>{t("View result")}</button>
                : quiz.status === "Closed" ? <span className="text-sm text-[#8CA0B5]">{t("This quiz is closed.")}</span>
                : <button onClick={() => setMode({ id: quiz.id, kind: "take" })} className={btn}>{t("Start quiz")}</button>}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default Quizzes;
