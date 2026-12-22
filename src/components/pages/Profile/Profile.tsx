import { useStudentT } from "../../lib/useStudentT";
import { useRef, useState } from "react";
import { Camera, CheckCircle2, Save, Trash2 } from "lucide-react";
import Avatar from "../../components/Avatar";
import { fileToAvatar } from "../../lib/image";
import { fullName, getCurrentUser, updateUser, useStore } from "../../lib/store";
import { CLASSES, STUDENT_CATEGORIES, classLabel, stateOptions, validatePhone, validateStudentFields } from "../../lib/student";
import { PRANT_UNITS } from "../../lib/prants";

const input =
  "w-full rounded-xl border border-[#D8E8F7] bg-[#F8FBFF] px-4 py-3 text-sm text-[#23405F] outline-none focus:border-[#4A90E2]";
const readonly = `${input} cursor-not-allowed text-[#6B7F95]`;
const label = "mb-2 block text-sm font-semibold text-[#23405F]";

function Profile() {
  const { t } = useStudentT();
  useStore();
  const user = getCurrentUser();
  const fileRef = useRef<HTMLInputElement>(null);

  const [form, setForm] = useState(() => ({
    first: user?.first ?? "", last: user?.last ?? "",
    phone: user?.phone ?? "", dob: user?.dob ?? "", gender: user?.gender ?? "",
    school: user?.school ?? "", cls: user?.cls ?? "", sec: user?.sec ?? "",
    region: user?.region ?? "", frontRegion: user?.frontRegion ?? "", studentCategory: user?.studentCategory ?? "",
    address: user?.address ?? "", city: user?.city ?? "", district: user?.district ?? "", state: user?.state ?? "",
    guardian: user?.guardian ?? "", guardianPhone: user?.guardianPhone ?? "",
    bio: user?.bio ?? "",
  }));
  const [photo, setPhoto] = useState(user?.photo ?? "");
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);

  if (!user) return null;

  const set = (k: keyof typeof form) => (v: string) => { setForm((p) => ({ ...p, [k]: v })); setSaved(false); };
  const text = (k: keyof typeof form, placeholder = "", type = "text") => (
    <input type={type} value={form[k]} onChange={(e) => set(k)(e.target.value)} placeholder={placeholder} className={input} />
  );

  const choosePhoto = async (file?: File) => {
    if (!file) return;
    try {
      setPhoto(await fileToAvatar(file));
      setError(""); setSaved(false);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not use that picture.");
    }
  };

  const save = () => {
    const bad = (!form.region.trim() ? "Select your Prant." : !form.district.trim() ? "Enter your district." : !form.city.trim() ? "Enter your city." : null) ?? validateStudentFields({ ...form }) ?? validatePhone("Phone", form.phone) ?? validatePhone("Parent / guardian phone", form.guardianPhone);
    if (bad) { setError(bad); setSaved(false); return; }
    const err = updateUser(user.email, {
      ...form, sec: form.sec.trim().toUpperCase(), region: form.region.trim(), photo: photo || undefined,
      // empty optional fields are removed instead of being saved as empty text
      frontRegion: form.frontRegion.trim() || undefined, studentCategory: form.studentCategory || undefined,
    });
    if (err) { setError(err); setSaved(false); return; }
    setError(""); setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  const preview = { first: form.first, last: form.last, photo };

  return (
    <div className="space-y-7">
      <div>
        <h1 className="text-3xl font-bold text-[#23405F]">{t("My Profile")}</h1>
        <p className="mt-1 text-[#6B7F95]">{t("Add your photo and keep your details up to date.")}</p>
      </div>

      {saved && (
        <div className="flex items-center gap-2 rounded-xl bg-emerald-50 px-5 py-4 text-sm font-medium text-emerald-600">
          <CheckCircle2 size={18} /> {t("Profile saved successfully.")}
        </div>
      )}
      {error && <div className="rounded-xl bg-red-50 px-5 py-4 text-sm font-medium text-red-600">{error}</div>}

      <div className="grid items-start gap-6 xl:grid-cols-2">
        {/* Photo */}
        <div className="flex flex-col items-center gap-6 rounded-2xl border border-[#D8E8F7] bg-white p-6 shadow-sm sm:flex-row xl:col-span-2">
          <Avatar user={preview} size={112} />
          <div className="text-center sm:text-left">
            <h2 className="text-xl font-bold text-[#23405F]">{fullName(preview) || "Your name"}</h2>
            <p className="mt-1 text-sm text-[#6B7F95]">{user.sid} {t("· Student")}</p>
            <p className="mt-1 text-sm text-[#6B7F95]">{t(classLabel(user.cls))} {t("· Section")} {user.sec} · {user.school}</p>
            <p className="mt-1 text-sm text-[#6B7F95]">
              {user.region ? `${t("Prant / Region")}: ${user.region}` : t("Prant / Region not set")}{user.state ? ` · ${user.state}` : ""}
              {user.frontRegion ? ` · Front Region: ${user.frontRegion}` : ""}
            </p>
            {user.studentCategory && <span className="mt-2 inline-block rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800">{t(user.studentCategory)} {t("· self-reported, unverified")}</span>}
            <div className="mt-4 flex flex-wrap justify-center gap-3 sm:justify-start">
              <button type="button" onClick={() => fileRef.current?.click()}
                className="flex items-center gap-2 rounded-xl bg-[#4A90E2] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#3B7FCB]">
                <Camera size={17} /> {photo ? t("Change picture") : t("Upload picture")}
              </button>
              {photo && (
                <button type="button" onClick={() => { setPhoto(""); setSaved(false); }}
                  className="flex items-center gap-2 rounded-xl border border-[#D8E8F7] px-4 py-2.5 text-sm font-semibold text-[#46627F] hover:bg-[#DCEEFF]">
                  <Trash2 size={17} /> {t("Remove")}
                </button>
              )}
            </div>
            <p className="mt-2 text-xs text-[#8CA0B5]">{t("JPG or PNG. It is cropped to a square automatically.")}</p>
            <input ref={fileRef} type="file" accept="image/*" className="hidden"
              onChange={(e) => { void choosePhoto(e.target.files?.[0]); e.target.value = ""; }} />
          </div>
        </div>

        {/* Personal */}
        <div className="rounded-2xl border border-[#D8E8F7] bg-white p-6 shadow-sm">
          <h2 className="text-lg font-bold text-[#23405F]">{t("Personal details")}</h2>
          <div className="mt-5 grid gap-5 md:grid-cols-2">
            <div><label className={label}>{t("First name")}</label>{text("first")}</div>
            <div><label className={label}>{t("Last name")}</label>{text("last")}</div>
            <div><label className={label}>{t("Email")}</label><input value={user.email} readOnly className={readonly} /></div>
            <div><label className={label}>{t("Student ID")}</label><input value={user.sid} readOnly className={readonly} /></div>
            <div><label className={label}>{t("Phone")}</label>{text("phone", "10-digit mobile number", "tel")}</div>
            <div><label className={label}>{t("Date of birth")}</label>{text("dob", "", "date")}</div>
            <div>
              <label className={label}>{t("Gender")}</label>
              <select value={form.gender} onChange={(e) => set("gender")(e.target.value)} className={input}>
                <option value="">{t("Prefer not to say")}</option>
                <option value={"Female"}>{t("Female")}</option><option value={"Male"}>{t("Male")}</option><option value={"Other"}>{t("Other")}</option>
              </select>
            </div>
          </div>
          <p className="mt-4 text-xs text-[#8CA0B5]">{t("Email and Student ID can only be changed by the administrator.")}</p>
        </div>

        {/* School */}
        <div className="rounded-2xl border border-[#D8E8F7] bg-white p-6 shadow-sm">
          <h2 className="text-lg font-bold text-[#23405F]">{t("School & region")}</h2>
          <div className="mt-5 grid gap-5 md:grid-cols-3">
            <div className="md:col-span-3"><label className={label}>{t("School name")}</label>{text("school")}</div>
            <div>
              <label className={label}>{t("Standard / Class")}</label>
              <select value={form.cls} onChange={(e) => set("cls")(e.target.value)} className={input}>
                <option value="">{t("Select class")}</option>
                {form.cls && !(CLASSES as readonly string[]).includes(form.cls) && <option value={form.cls}>{form.cls}</option>}
                {CLASSES.map((c) => <option key={c} value={c}>{t(classLabel(c))}</option>)}
              </select>
            </div>
            <div><label className={label}>{t("Section")}</label>{text("sec")}</div>
            <div>
              <label className={label}>{t("State")}</label>
              <select value={form.state} onChange={(e) => set("state")(e.target.value)} className={input}>
                <option value="">{t("Select state")}</option>
                {stateOptions(form.state).map((r) => <option key={r} value={r}>{r}</option>)}
              </select>
            </div>
            <div className="md:col-span-2">
              <label className={label}>{t("Prant / Region")}</label>
              <select value={form.region} onChange={(e) => set("region")(e.target.value)} className={input}><option value="">{t("Select Prant")}</option>{PRANT_UNITS.map((r) => <option key={r} value={r}>{r}</option>)}</select>
            </div>
            <div className="md:col-span-2"><label className={label}>{t("Front Region (only if applicable)")}</label>{text("frontRegion", "Leave empty if not applicable")}</div>
            <div>
              <label className={label}>{t("Student category (self-reported, unverified)")}</label>
              <select value={form.studentCategory} onChange={(e) => set("studentCategory")(e.target.value)} className={input}>
                <option value="">{t("None / not applicable")}</option>
                {STUDENT_CATEGORIES.map((c) => <option key={c} value={c}>{t(c)}</option>)}
              </select>
            </div>
          </div>
          <p className="mt-4 text-xs text-[#8CA0B5]">{t("Your category is what you report yourself. It has not been verified by an administrator, is not an achievement certificate, and is not used for ranking or scholarships.")}</p>
        </div>

        {/* Address */}
        <div className="rounded-2xl border border-[#D8E8F7] bg-white p-6 shadow-sm">
          <h2 className="text-lg font-bold text-[#23405F]">{t("Address")}</h2>
          <div className="mt-5 grid gap-5 md:grid-cols-2">
            <div className="md:col-span-2"><label className={label}>{t("Address")}</label>{text("address", "House no., street, area")}</div>
            <div><label className={label}>{t("District *")}</label>{text("district")}</div>
            <div><label className={label}>{t("City *")}</label>{text("city")}</div>
          </div>
        </div>

        {/* Guardian + about */}
        <div className="rounded-2xl border border-[#D8E8F7] bg-white p-6 shadow-sm">
          <h2 className="text-lg font-bold text-[#23405F]">{t("Parent / guardian & about you")}</h2>
          <div className="mt-5 grid gap-5 md:grid-cols-2">
            <div><label className={label}>{t("Parent / guardian name")}</label>{text("guardian")}</div>
            <div><label className={label}>{t("Parent / guardian phone")}</label>{text("guardianPhone", "", "tel")}</div>
            <div className="md:col-span-2">
              <label className={label}>{t("About me")}</label>
              <textarea value={form.bio} onChange={(e) => set("bio")(e.target.value)} rows={4}
                placeholder={t("Your interests, favourite subjects, what you want to learn…")} className={input} />
            </div>
          </div>
        </div>

        <button type="button" onClick={save}
          className="flex items-center gap-2 justify-self-start rounded-xl bg-[#4A90E2] px-6 py-3 font-semibold text-white hover:bg-[#3B7FCB] xl:col-span-2">
          <Save size={18} /> {t("Save profile")}
        </button>
      </div>
    </div>
  );
}

export default Profile;
