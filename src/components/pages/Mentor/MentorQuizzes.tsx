// Mentor "Quizzes" tab: create quizzes with marks, assign them to a standard and record scores (which feed progress).
import { useState, type FormEvent } from "react";
import { addQuiz, deleteQuiz, quizTotal, setQuizScore, standardLabel, STANDARDS, updateQuiz, type Question, type Quiz } from "../../lib/classroom";
import { fullName } from "../../lib/store";
import { Back, Card, Empty, Field, PageHead, Row, btn, btnLight, fmtDate, input, pill, pillGreen } from "./parts";
import { StandardSelect } from "./MentorPages";
import { useMentor } from "./hooks";

const blankQ = (): Question => ({ text: "", options: ["", "", "", ""], correct: 0, marks: 1 });

function QuizForm({ onDone }: { onDone: () => void }) {
  const { sid } = useMentor();
  const [title, setTitle] = useState(""); const [subject, setSubject] = useState(""); const [standard, setStandard] = useState("10"); const [due, setDue] = useState("");
  const [qs, setQs] = useState<Question[]>([blankQ()]); const [error, setError] = useState("");
  const setQ = (i: number, p: Partial<Question>) => setQs(qs.map((q, j) => (j === i ? { ...q, ...p } : q)));
  const total = qs.reduce((n, q) => n + (Number(q.marks) || 0), 0);
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !subject.trim()) return setError("Title and subject are required.");
    for (const [i, q] of qs.entries()) {
      if (!q.text.trim()) return setError(`Question ${i + 1} needs some text.`);
      if (q.options.some((o) => !o.trim())) return setError(`Fill all four options of question ${i + 1}.`);
      if (!(Number(q.marks) > 0)) return setError(`Question ${i + 1} must carry more than 0 marks.`);
    }
    const err = addQuiz({ mentorSid: sid, title: title.trim(), subject: subject.trim(), standard: Number(standard), due, status: "Active", questions: qs.map((q) => ({ ...q, text: q.text.trim(), options: q.options.map((o) => o.trim()), marks: Number(q.marks) })) });
    if (err) return setError(err);
    onDone();
  };
  return (
    <form onSubmit={submit} className="mb-6 space-y-4 rounded-2xl border border-[#D8E8F7] bg-[#F8FBFF] p-5">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Field label="Quiz title"><input required value={title} onChange={(e) => setTitle(e.target.value)} className={input} /></Field>
        <Field label="Subject"><input required value={subject} onChange={(e) => setSubject(e.target.value)} className={input} /></Field>
        <Field label="Assign to standard"><select value={standard} onChange={(e) => setStandard(e.target.value)} className={input}>{STANDARDS.map((g) => <option key={g} value={g}>{standardLabel(g)}</option>)}</select></Field>
        <Field label="Due date"><input type="date" value={due} onChange={(e) => setDue(e.target.value)} className={input} /></Field>
      </div>
      {qs.map((q, i) => (
        <div key={i} className="rounded-xl border border-[#D8E8F7] bg-white p-4">
          <div className="mb-2 flex items-center justify-between"><b className="text-sm text-[#23405F]">Question {i + 1}</b>{qs.length > 1 && <button type="button" onClick={() => setQs(qs.filter((_, j) => j !== i))} className="text-xs font-semibold text-red-500">Remove</button>}</div>
          <div className="grid gap-3 sm:grid-cols-[1fr_120px]">
            <input value={q.text} onChange={(e) => setQ(i, { text: e.target.value })} placeholder="Type the question" className={input} />
            <input type="number" min={1} value={q.marks} onChange={(e) => setQ(i, { marks: Number(e.target.value) })} aria-label="Marks" title="Marks for this question" className={input} />
          </div>
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            {q.options.map((o, k) => (
              <label key={k} className="flex items-center gap-2 text-sm text-[#46627F]">
                <input type="radio" name={`correct-${i}`} checked={q.correct === k} onChange={() => setQ(i, { correct: k })} aria-label={`Option ${k + 1} is correct`} />
                <input value={o} onChange={(e) => setQ(i, { options: q.options.map((x, j) => (j === k ? e.target.value : x)) })} placeholder={`Option ${k + 1}`} className={input} />
              </label>
            ))}
          </div>
          <p className="mt-1 text-xs text-[#8CA0B5]">Select the radio button next to the correct answer.</p>
        </div>
      ))}
      <button type="button" onClick={() => setQs([...qs, blankQ()])} className={btnLight}>+ Add question</button>
      {error && <p className="rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-600">{error}</p>}
      <div className="flex flex-wrap items-center gap-3"><button type="submit" className={btn}>Assign quiz to {standardLabel(standard)}</button><button type="button" onClick={onDone} className={btnLight}>Cancel</button><span className="text-sm font-semibold text-[#23405F]">Total: {total} marks</span></div>
    </form>
  );
}

function ScoreRow({ quiz, sidOf, name }: { quiz: Quiz; sidOf: string; name: string }) {
  const cur = quiz.scores[sidOf]; const total = quizTotal(quiz);
  const [val, setVal] = useState(cur === undefined ? "" : String(cur)); const [error, setError] = useState("");
  const save = () => { const err = val.trim() === "" ? setQuizScore(quiz.id, sidOf, null) : setQuizScore(quiz.id, sidOf, Number(val)); setError(err ?? ""); };
  return (
    <Row title={name} sub={cur === undefined ? "Not attempted / scored yet" : `${Math.round((cur / total) * 100)}% of ${total} marks${quiz.attempts?.[sidOf] ? " · attempted online, auto-scored" : " · entered by you"}`}>
      <div className="flex items-center gap-2">
        <input type="number" min={0} max={total} step="0.5" value={val} onChange={(e) => setVal(e.target.value)} aria-label={`Marks for ${name}`} className={`${input} !w-24`} /><span className="text-sm text-[#6B7F95]">/ {total}</span>
        <button onClick={save} className={btn}>Save</button>
      </div>
      {error && <p className="w-full text-sm text-red-600">{error}</p>}
    </Row>
  );
}

function QuizDetail({ quiz, onBack }: { quiz: Quiz; onBack: () => void }) {
  const { students } = useMentor();
  const inStd = students.filter((s) => Number(s.cls) === quiz.standard);
  return (
    <div className="space-y-6">
      <Back onClick={onBack} />
      <Card title={quiz.title}>
        <p className="text-sm text-[#6B7F95]">{standardLabel(quiz.standard)} · {quiz.subject} · due {fmtDate(quiz.due)} · {quizTotal(quiz)} marks · {quiz.status}</p>
        <ol className="mt-4 space-y-3">{quiz.questions.map((q, i) => (
          <li key={i} className="rounded-xl border border-[#EAF1F8] p-3 text-sm"><div className="flex justify-between gap-2 font-semibold text-[#23405F]"><span>{i + 1}. {q.text}</span><span className={pill}>{q.marks} mark{q.marks === 1 ? "" : "s"}</span></div>
            <ul className="mt-2 grid gap-1 sm:grid-cols-2">{q.options.map((o, k) => <li key={k} className={k === q.correct ? "font-semibold text-emerald-600" : "text-[#46627F]"}>{k === q.correct ? "✓" : "○"} {o}</li>)}</ul></li>
        ))}</ol>
      </Card>
      <Card title="Student marks" action={<span className="text-sm text-[#6B7F95]">These marks count towards each student's progress.</span>}>
        {inStd.length === 0 ? <Empty>None of your students are in this standard.</Empty> : inStd.map((s) => <ScoreRow key={`${s.sid}-${quiz.scores[s.sid]}`} quiz={quiz} sidOf={s.sid} name={fullName(s)} />)}
      </Card>
    </div>
  );
}

export function QuizzesTab() {
  const { quizzes, students } = useMentor();
  const [std, setStd] = useState("all"); const [creating, setCreating] = useState(false); const [openId, setOpenId] = useState<number | null>(null);
  const open = quizzes.find((q) => q.id === openId);
  if (open) return <QuizDetail quiz={open} onBack={() => setOpenId(null)} />;
  const groups = STANDARDS.filter((g) => std === "all" || g === Number(std)).map((g) => ({ g, items: quizzes.filter((q) => q.standard === g) })).filter((x) => x.items.length);
  return (
    <>
      <PageHead eyebrow="Quizzes" title="Quizzes" sub="Create a quiz, assign it to a standard and record marks. Quiz marks are included in student progress." />
      <div className="mb-5 flex flex-wrap gap-2"><StandardSelect value={std} onChange={setStd} /><button className={`${btn} ml-auto`} onClick={() => setCreating(!creating)}>{creating ? "Cancel" : "+ Create quiz"}</button></div>
      {creating && <QuizForm onDone={() => setCreating(false)} />}
      {groups.length === 0 && <Card><Empty>No quizzes yet. Create one to assign it to a standard.</Empty></Card>}
      <div className="space-y-6">{groups.map(({ g, items }) => (
        <section key={g}>
          <div className="mb-2 flex items-center gap-3"><h2 className="text-lg font-bold text-[#23405F]">{standardLabel(g)}</h2><span className={pill}>{items.length} quiz{items.length === 1 ? "" : "zes"}</span></div>
          <Card>{items.map((q) => {
            const n = students.filter((s) => Number(s.cls) === q.standard).length; const scored = Object.keys(q.scores).length;
            return (
              <Row key={q.id} title={<>{q.title} {q.status === "Closed" && <span className={pill}>Closed</span>}</>} sub={`${q.subject} · due ${fmtDate(q.due)} · ${q.questions.length} questions · ${quizTotal(q)} marks`}>
                <div className="flex flex-wrap items-center gap-2">
                  <span className={scored ? pillGreen : pill}>{scored}/{n} scored</span>
                  <button onClick={() => setOpenId(q.id)} className={btn}>Open & mark</button>
                  <button onClick={() => updateQuiz(q.id, { status: q.status === "Active" ? "Closed" : "Active" })} className={btnLight}>{q.status === "Active" ? "Close" : "Reopen"}</button>
                  <button onClick={() => { if (confirm(`Delete quiz “${q.title}”?`)) deleteQuiz(q.id); }} className={`${btnLight} !text-red-500`}>Delete</button>
                </div>
              </Row>
            );
          })}</Card>
        </section>
      ))}</div>
    </>
  );
}
