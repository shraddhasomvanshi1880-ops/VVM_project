import { useState } from "react";
import { login, loginDemo, type Role } from "../../lib/store";
import { useT } from "../../lib/i18n";
import { Shell, Field, PasswordInput, RolePicker, inputCls, primaryBtn } from "./ui";

export default function Login({ go, notice }: { go: (r: string) => void; notice?: string }) {
  const { t } = useT();
  const [id, setId] = useState("");
  const [pw, setPw] = useState("");
  const [err, setErr] = useState("");
  const [role, setRole] = useState<Role>(() => {
    const selected = new URLSearchParams(window.location.search).get("role");
    return selected === "mentor" || selected === "admin" ? selected : "student";
  });

  const submit = () => {
    if (!id.trim() && !pw) return setErr("Enter your email or Student ID and your password.");
    if (!id.trim()) return setErr("Enter your email or Student ID.");
    if (!pw) return setErr("Enter your password.");
    // the selected role is checked inside login(), so a mentor / admin account is refused before any session exists
    const e = login(id, pw, role);
    if (e) return setErr(e);
    go("dashboard"); // each account goes to its own home (/student for students)
  };

  return (
    <Shell>
      <h1 className="mt-2 text-2xl font-bold">{t("Welcome back")}</h1>
      <p className="text-sm text-slate-500">{t("Log in to continue your learning journey.")}</p>
      <RolePicker role={role} setRole={setRole} />
      {notice && <div className="mt-4 rounded-lg bg-indigo-50 p-3 text-sm text-indigo-700">{t(notice)}</div>}
      <Field label={role === "student" ? "Email / Student ID" : role === "mentor" ? "Email / Staff ID" : "Email / Administrator ID"}>
        <input value={id} onChange={(e) => { setId(e.target.value); setErr(""); }} placeholder={role === "student" ? "student@school.edu or STU-0000" : role === "mentor" ? "mentor@school.edu or MEN-0000" : "admin@school.edu or ADM-0000"} className={inputCls} />
      </Field>
      <Field label="Password">
        <PasswordInput value={pw} onChange={(v) => { setPw(v); setErr(""); }} placeholder="••••••••" />
      </Field>
      <div className="mt-2 text-right"><button onClick={() => go("forgot")} className="text-xs font-semibold text-indigo-600">{t("Forgot password?")}</button></div>
      {err && <p role="alert" className="mt-2 text-xs text-red-600">{t(err)}</p>}
      <button onClick={submit} className={primaryBtn}>{t("Log in")}</button>
      <p className="mt-4 text-center text-sm text-slate-500">
        {t("New here?")} <button onClick={() => go(`register?role=${role}`)} className="font-semibold text-indigo-600">{t(role === "student" ? "Create a student account" : role === "mentor" ? "Create a mentor account" : "Create an admin account")}</button>
      </p>
      <p className="mt-2 text-center text-sm">
        <button onClick={() => { const e = loginDemo(role); if (e) return setErr(e); go("dashboard"); }} className="font-semibold text-indigo-600">{t("Try demo account")} ({t(role[0].toUpperCase() + role.slice(1))})</button>
      </p>
      <p className="mt-2 text-center text-sm"><button onClick={() => go("home")} className="text-slate-500">{t("← Back to home")}</button></p>
      <p className="mt-4 text-center text-xs text-slate-400">{t("Demo version: accounts are saved in this browser only.")}</p>
    </Shell>
  );
}
