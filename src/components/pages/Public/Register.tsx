import { useState } from "react";
import { register, registerAdministrator, type Role } from "../../lib/store";
import { useT } from "../../lib/i18n";
import { PRANT_UNITS } from "../../lib/prants";
import { CLASSES, STUDENT_CATEGORIES, classLabel, cleanSid, nextStudentId, stateOptions, validateStudentFields, validateStudentId } from "../../lib/student";
import { Shell, Field, PasswordInput, RolePicker, inputCls, primaryBtn } from "./ui";

const SCHOOLS = ["Nagpur Public School", "St. Xavier's High School", "Delhi Model School"];
const OTHER = "Other";

export default function Register({ go }: { go: (r: string, notice?: string) => void }) {
  const { t } = useT();
  const [f, setF] = useState({
    first: "", last: "", email: "", sid: "", school: "", otherSchool: "", cls: "", sec: "", state: "", region: "", district: "", city: "", frontRegion: "", studentCategory: "", pw: "", pw2: "",
  });
  const [agree, setAgree] = useState(false);
  const [err, setErr] = useState("");
  const [role, setRole] = useState<Role>(() => {
    const selected = new URLSearchParams(window.location.search).get("role");
    return selected === "mentor" || selected === "admin" ? selected : "student";
  });
  const [authorizerId, setAuthorizerId] = useState("");
  const [authorizerPassword, setAuthorizerPassword] = useState("");
  const chooseRole = (next: Role) => {
    if (next === role) return;
    setRole(next); setAgree(false); setErr("");
    setAuthorizerId(""); setAuthorizerPassword("");
  };
  const set = (k: keyof typeof f) => (v: string) => setF((p) => ({ ...p, [k]: v }));
  const text = (k: keyof typeof f, ph: string, max = 60) => (
    <input value={f[k]} maxLength={max} onChange={(e) => set(k)(e.target.value)} placeholder={t(ph)} className={inputCls} />
  );

  const submit = () => {
    setErr("");
    const first = f.first.trim(), last = f.last.trim(), email = f.email.trim(), sid = cleanSid(f.sid);
    const school = f.school === OTHER ? f.otherSchool.trim() : f.school;

    if (role === "student") {
      const bad = validateStudentFields({ first, last, school, cls: f.cls, sec: f.sec, state: f.state, region: f.region, frontRegion: f.frontRegion, studentCategory: f.studentCategory });
      if (!f.region) return setErr("Select your Prant.");
      if (!f.district.trim()) return setErr("Enter your district.");
      if (!f.city.trim()) return setErr("Enter your city.");
      if (bad) return setErr(bad);
    } else if (!first || !last) return setErr("Please fill in all fields.");

    if (!email) return setErr("Enter your email address.");
    if (!/^\S+@\S+\.\S+$/.test(email)) return setErr("Enter a valid email address.");
    if (role === "mentor" && !sid) return setErr("Enter your Staff ID.");
    if (role === "admin" && !/^ADM-[A-Z0-9-]{1,16}$/.test(sid)) return setErr("Enter a valid Administrator ID starting with ADM-.");
    if (role === "student") { const badId = validateStudentId(sid); if (badId) return setErr(badId); } // empty is fine for students
    const finalSid = role === "student" && !sid ? nextStudentId() : sid; // generated automatically when left empty
    if (f.pw.length < 8) return setErr("Password must be at least 8 characters.");
    if (f.pw !== f.pw2) return setErr("Passwords do not match.");
    if (!agree) return setErr("Please accept the Terms to continue.");

    const e = role === "admin" ? registerAdministrator({ role, first, last, email, sid: finalSid, school: "—", cls: "—", sec: "—", pw: f.pw }, authorizerId, authorizerPassword) : register(role === "student"
      ? {
          role, first, last, email, sid: finalSid, school, cls: f.cls, sec: f.sec.trim().toUpperCase(), pw: f.pw,
          state: f.state, region: f.region.trim(), district: f.district.trim(), city: f.city.trim(), ...(f.frontRegion.trim() ? { frontRegion: f.frontRegion.trim() } : {}), ...(f.studentCategory ? { studentCategory: f.studentCategory } : {}),
        }
      : { role, first, last, email, sid: finalSid, school: "—", cls: "—", sec: "—", pw: f.pw });
    if (e) return setErr(e);
    go(`login?role=${role}`, role === "student" ? `Account created! Your Student ID is ${finalSid}. Log in with your email or this ID.` : "Account created! Log in to continue.");
  };

  return (
    <Shell wide>
      <h1 className="mt-2 text-2xl font-bold">{t(role === "student" ? "Create your account" : role === "mentor" ? "Create a mentor account" : "Create an admin account")}</h1>
      <p className="text-sm text-slate-500">{t(role === "student" ? "Takes about a minute. A mentor is assigned after sign-up." : role === "mentor" ? "Register your mentor account using your Staff ID." : "A current administrator must authorize the creation of another administrator account.")}</p>
      <RolePicker role={role} setRole={chooseRole} />
      <div className="grid grid-cols-2 gap-3">
        <Field label="First name">{text("first", "First name", 40)}</Field>
        <Field label="Last name">{text("last", "Last name", 40)}</Field>
      </div>
      <Field label="Email">{text("email", role === "student" ? "student@school.edu" : role === "mentor" ? "mentor@school.edu" : "admin@school.edu", 100)}</Field>
      <Field label={role === "student" ? "Student ID (optional)" : role === "mentor" ? "Staff ID" : "Administrator ID"}>
        {text("sid", role === "student" ? "STU-0000" : role === "mentor" ? "MEN-0000" : "ADM-0002", 20)}
        {role === "student" && <p className="mt-1 text-xs text-slate-400">{t("Leave empty and we will give you one. You can log in with this ID or your email.")}</p>}
      </Field>
      {role === "student" && (
        <>
          <Field label="School name">
            <select value={f.school} onChange={(e) => set("school")(e.target.value)} className={inputCls}>
              <option value="">{t("Select school")}</option>
              {SCHOOLS.map((s) => <option key={s} value={s}>{s}</option>)}
              <option value={OTHER}>{t("Other (type below)")}</option>
            </select>
          </Field>
          {f.school === OTHER && <Field label="Your school's name">{text("otherSchool", "School name", 100)}</Field>}
          <div className="grid grid-cols-2 gap-3">
            <Field label="Standard / Class">
              <select value={f.cls} onChange={(e) => set("cls")(e.target.value)} className={inputCls}>
                <option value="">{t("Select class")}</option>
                {CLASSES.map((c) => <option key={c} value={c}>{classLabel(c)}</option>)}
              </select>
            </Field>
            <Field label="Section">{text("sec", "A", 3)}</Field>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Prant *">
              <select required value={f.region} onChange={(e) => set("region")(e.target.value)} className={inputCls}>
                <option value="">{t("Select Prant")}</option>
                {PRANT_UNITS.map((r) => <option key={r} value={r}>{r}</option>)}
              </select>
            </Field>
            <Field label="State (optional)">
              <select value={f.state} onChange={(e) => set("state")(e.target.value)} className={inputCls}>
                <option value="">{t("Select state")}</option>
                {stateOptions().map((r) => <option key={r} value={r}>{r}</option>)}
              </select>
            </Field>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Field label="District *">{text("district", "Enter district", 60)}</Field>
            <Field label="City *">{text("city", "Enter city", 60)}</Field>
          </div>
          <Field label="Front Region (only if applicable)">{text("frontRegion", "Leave empty if not applicable", 60)}</Field>
          <Field label="Student category (optional, self-reported, unverified)">
            <select value={f.studentCategory} onChange={(e) => set("studentCategory")(e.target.value)} className={inputCls}>
              <option value="">{t("None / not applicable")}</option>
              {STUDENT_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </Field>
          <p className="-mt-2 mb-2 text-xs text-slate-400">{t("This is what you tell us. It is not verified and does not confirm a winner or participant status.")}</p>
        </>
      )}
      <div className="grid grid-cols-2 gap-3">
        <Field label="Password"><PasswordInput value={f.pw} onChange={set("pw")} placeholder={t("Create password")} /></Field>
        <Field label="Confirm password"><PasswordInput value={f.pw2} onChange={set("pw2")} placeholder={t("Repeat password")} /></Field>
      </div>
      {role === "admin" && (
        <section className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-4">
          <h2 className="text-sm font-bold">{t("Administrator authorization")}</h2>
          <p className="mt-1 text-xs text-slate-500">{t("An existing active administrator must enter their own credentials to authorize this account. This does not sign them in.")}</p>
          <Field label="Authorizing administrator email / ID">
            <input value={authorizerId} onChange={(e) => setAuthorizerId(e.target.value)} autoComplete="off" placeholder="admin@school.edu or ADM-0001" className={inputCls} />
          </Field>
          <Field label="Authorizing administrator password">
            <PasswordInput value={authorizerPassword} onChange={setAuthorizerPassword} placeholder={t("Existing administrator password")} />
          </Field>
        </section>
      )}
      <label className="mt-4 flex items-center gap-2 text-sm">
        <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} /> {t("I agree to the Terms & Privacy Policy")}
      </label>
      <p className="mt-2 text-sm">
        <a href={`${import.meta.env.BASE_URL}terms/${role}.html?from=registration`} target="_blank" rel="noopener noreferrer" className="font-semibold text-indigo-600 underline [html[data-theme=dark]_&]:text-indigo-300">
          Read {role === "admin" ? "Administrator" : role === "mentor" ? "Mentor" : "Student"} Terms &amp; Conditions
          <span className="sr-only"> (opens in a new tab)</span>
        </a>
      </p>
      {err && <p role="alert" className="mt-2 text-xs text-red-600">{t(err)}</p>}
      <button onClick={submit} className={primaryBtn}>{t("Create account")}</button>
      <p className="mt-4 text-center text-sm text-slate-500">
        {t("Already registered?")} <button onClick={() => go(`login?role=${role}`)} className="font-semibold text-indigo-600">{t("Log in")}</button>
      </p>
      <p className="mt-2 text-center text-sm"><button onClick={() => go("home")} className="text-slate-500">{t("← Back to home")}</button></p>
    </Shell>
  );
}
