import { useState } from "react";
import { CheckCircle2, GraduationCap, Link2, UserCheck, Users, X } from "lucide-react";
import {
  addMentorTo,
  fullName,
  getUsers,
  mentorNames,
  mentorsOf,
  removeMentorFrom,
  roleOf,
  studentsOf,
  useStore,
} from "../../../lib/store";

const card = "rounded-2xl border border-[#D8E8F7] bg-white p-5 shadow-sm";
const select = "w-full rounded-xl border border-[#D8E8F7] bg-[#F8FBFF] px-4 py-3 text-sm text-[#23405F] outline-none focus:border-[#4A90E2]";

// Many-to-many: one student can have several mentors and one mentor can have several students.
function Allocation() {
  useStore();

  const students = getUsers().filter((u) => roleOf(u) === "student");
  const mentors = getUsers().filter((u) => roleOf(u) === "mentor" && (u.status ?? "Active") === "Active");
  const allocated = students.filter((s) => mentorsOf(s).length > 0).length;
  const rate = students.length ? Math.round((allocated / students.length) * 100) : 0;
  const unassigned = students.filter((s) => mentorsOf(s).length === 0);

  const [student, setStudent] = useState("");
  const [mentor, setMentor] = useState("");
  const [message, setMessage] = useState<{ text: string; ok: boolean } | null>(null);

  const handleAllocate = () => {
    if (!student || !mentor) return setMessage({ text: "Please select both a student and a mentor.", ok: false });
    const target = students.find((s) => s.email === student);
    const chosen = mentors.find((m) => m.sid === mentor);
    if (!target || !chosen) return setMessage({ text: "Could not find that student or mentor.", ok: false });
    if (mentorsOf(target).includes(chosen.sid)) return setMessage({ text: `${fullName(target)} is already with ${fullName(chosen)}.`, ok: false });

    const error = addMentorTo(target.email, chosen.sid);
    if (error) return setMessage({ text: error, ok: false });
    setMessage({ text: `${fullName(chosen)} added as a mentor of ${fullName(target)}.`, ok: true });
    setMentor("");
  };

  const unlink = (studentEmail: string, mentorSid: string, studentName: string, mentorName: string) => {
    const error = removeMentorFrom(studentEmail, mentorSid);
    setMessage(error ? { text: error, ok: false } : { text: `${mentorName} removed from ${studentName}.`, ok: true });
  };

  return (
    <div className="space-y-7">
      <div>
        <h1 className="text-3xl font-bold text-[#23405F]">Mentor Allocation</h1>
        <p className="mt-1 text-[#6B7F95]">
          Link students and mentors. A mentor can have many students and a student can have more than one mentor.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
        <div className={card}>
          <Users size={22} className="text-[#4A90E2]" />
          <p className="mt-4 text-sm text-[#6B7F95]">Students</p>
          <p className="text-3xl font-bold text-[#23405F]">{students.length}</p>
        </div>
        <div className={card}>
          <UserCheck size={22} className="text-[#4A90E2]" />
          <p className="mt-4 text-sm text-[#6B7F95]">Active mentors</p>
          <p className="text-3xl font-bold text-[#23405F]">{mentors.length}</p>
        </div>
        <div className={card}>
          <CheckCircle2 size={22} className="text-[#4A90E2]" />
          <p className="mt-4 text-sm text-[#6B7F95]">Students with a mentor</p>
          <p className="text-3xl font-bold text-[#23405F]">{rate}%</p>
        </div>
      </div>

      {message && (
        <div className={`rounded-xl p-4 text-sm font-medium ${message.ok ? "bg-emerald-50 text-emerald-600" : "bg-red-50 text-red-600"}`}>{message.text}</div>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        {/* LINK FORM */}
        <div className={`${card} p-6`}>
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-[#DCEEFF] p-3">
              <GraduationCap size={22} className="text-[#4A90E2]" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-[#23405F]">Add a mentor to a student</h2>
              <p className="text-sm text-[#6B7F95]">Existing mentors of the student are kept.</p>
            </div>
          </div>

          <div className="mt-6 space-y-5">
            <div>
              <label className="mb-2 block text-sm font-semibold text-[#23405F]">Student</label>
              <select value={student} onChange={(e) => setStudent(e.target.value)} className={select}>
                <option value="">Select student</option>
                {students.map((s) => {
                  const names = mentorNames(s);
                  return (
                    <option key={s.email} value={s.email}>
                      {fullName(s)} — {names.length ? `with ${names.join(", ")}` : "no mentor yet"}
                    </option>
                  );
                })}
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-[#23405F]">Mentor</label>
              <select value={mentor} onChange={(e) => setMentor(e.target.value)} className={select}>
                <option value="">Select mentor</option>
                {mentors.map((m) => (
                  <option key={m.sid} value={m.sid}>
                    {fullName(m)} — {studentsOf(m.sid).length} student{studentsOf(m.sid).length === 1 ? "" : "s"}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={handleAllocate}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#4A90E2] px-5 py-3 font-semibold text-white hover:bg-[#3B7FCB]"
            >
              <Link2 size={18} /> Add mentor
            </button>
          </div>
        </div>

        {/* WITHOUT A MENTOR */}
        <div className={`${card} p-6`}>
          <h2 className="text-lg font-bold text-[#23405F]">Students without a mentor</h2>
          <p className="mt-1 text-sm text-[#6B7F95]">{unassigned.length} waiting to be linked.</p>
          {unassigned.length === 0 ? (
            <p className="mt-5 rounded-xl bg-emerald-50 p-4 text-sm font-medium text-emerald-600">Every student has at least one mentor.</p>
          ) : (
            <ul className="mt-4 max-h-72 divide-y divide-[#EAF1F8] overflow-y-auto">
              {unassigned.map((s) => (
                <li key={s.email} className="flex items-center justify-between gap-3 py-2.5">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-[#23405F]">{fullName(s)}</p>
                    <p className="text-xs text-[#8CA0B5]">{s.sid} · Class {s.cls}-{s.sec}</p>
                  </div>
                  <button type="button" onClick={() => { setStudent(s.email); window.scrollTo({ top: 0, behavior: "smooth" }); }}
                    className="shrink-0 rounded-lg border border-[#D8E8F7] px-3 py-1.5 text-xs font-semibold text-[#4A90E2] hover:bg-[#DCEEFF]">
                    Select
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* WHO IS WITH WHOM */}
      <div>
        <h2 className="text-xl font-bold text-[#23405F]">Mentors and their students</h2>
        <div className="mt-4 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {mentors.map((m) => {
            const mine = studentsOf(m.sid);
            return (
              <div key={m.sid} className={card}>
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="truncate font-semibold text-[#23405F]">{fullName(m)}</h3>
                    <p className="truncate text-xs text-[#8CA0B5]">{m.sid}{m.expertise ? ` · ${m.expertise}` : ""}</p>
                  </div>
                  <span className="shrink-0 rounded-full bg-[#DCEEFF] px-2.5 py-0.5 text-[11px] font-semibold text-[#2F6DB5]">
                    {mine.length} student{mine.length === 1 ? "" : "s"}
                  </span>
                </div>
                {mine.length === 0 ? (
                  <p className="mt-4 text-sm text-[#8CA0B5]">No students yet.</p>
                ) : (
                  <div className="mt-4 flex flex-wrap gap-2">
                    {mine.map((s) => (
                      <span key={s.email} className="flex items-center gap-1 rounded-full border border-[#D8E8F7] bg-[#F8FBFF] py-1 pl-3 pr-1.5 text-xs font-medium text-[#23405F]">
                        {fullName(s)}
                        <button type="button" onClick={() => unlink(s.email, m.sid, fullName(s), fullName(m))}
                          aria-label={`Remove ${fullName(s)} from ${fullName(m)}`}
                          className="grid h-5 w-5 place-items-center rounded-full text-[#8CA0B5] hover:bg-red-50 hover:text-red-500">
                          <X size={13} />
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default Allocation;
