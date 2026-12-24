// Mentor profile: shows and edits the mentor's details, education / degree and prant (region).
import { useRef, useState } from "react";
import Avatar from "../../components/Avatar";
import { fileToAvatar } from "../../lib/image";
import { REGIONS, STATES } from "../../lib/regions";
import { fullName, updateUser, type User } from "../../lib/store";
import { Card, Field, PageHead, btn, btnLight, input, pill } from "./parts";
import { useMentor } from "./hooks";

export function MentorProfileTab({ user }: { user: User }) {
  const { students } = useMentor();
  const fileRef = useRef<HTMLInputElement>(null);
  const [edit, setEdit] = useState(false);
  const [form, setForm] = useState(() => ({
    first: user.first, last: user.last, phone: user.phone ?? "", expertise: user.expertise ?? "",
    education: user.education ?? "", institute: user.institute ?? "", city: user.city ?? "",
    state: user.state ?? "", region: user.region ?? "", bio: user.bio ?? "",
  }));
  const [photo, setPhoto] = useState(user.photo ?? ""); const [error, setError] = useState(""); const [saved, setSaved] = useState(false);
  const set = (k: keyof typeof form) => (v: string) => setForm((f) => ({ ...f, [k]: v, ...(k === "state" ? { region: "" } : {}) }));
  const text = (k: keyof typeof form, ph = "") => <input value={form[k]} onChange={(e) => set(k)(e.target.value)} placeholder={ph} className={input} />;

  const choosePhoto = async (f?: File) => { if (!f) return; try { setPhoto(await fileToAvatar(f)); setError(""); } catch (e) { setError(e instanceof Error ? e.message : "Could not use that picture."); } };
  const save = () => {
    const err = updateUser(user.email, { ...form, photo: photo || undefined });
    if (err) return setError(err);
    setError(""); setEdit(false); setSaved(true); setTimeout(() => setSaved(false), 2500);
  };
  const cancel = () => { setEdit(false); setError(""); setPhoto(user.photo ?? ""); setForm({ first: user.first, last: user.last, phone: user.phone ?? "", expertise: user.expertise ?? "", education: user.education ?? "", institute: user.institute ?? "", city: user.city ?? "", state: user.state ?? "", region: user.region ?? "", bio: user.bio ?? "" }); };

  const standards = [...new Set(students.map((s) => Number(s.cls)))].sort((a, b) => a - b);
  const view: [string, string][] = [
    ["Education / degree", user.education || "—"], ["University / college", user.institute || "—"], ["Subject", user.expertise || "—"],
    ["Prant (region)", user.region || "—"], ["State", user.state || "—"], ["City", user.city || "—"],
    ["Email", user.email], ["Phone", user.phone || "—"], ["Mentor ID", user.sid],
  ];
  return (
    <>
      <PageHead eyebrow="Account" title="My profile" sub="Keep your details, education and region up to date." />
      {saved && <div className="mb-4 rounded-xl bg-emerald-50 px-5 py-3 text-sm font-medium text-emerald-600">Profile saved successfully.</div>}
      {error && <div className="mb-4 rounded-xl bg-red-50 px-5 py-3 text-sm font-medium text-red-600">{error}</div>}
      <div className="space-y-6">
        <Card>
          <div className="flex flex-col items-center gap-5 sm:flex-row">
            <Avatar user={{ first: form.first, last: form.last, photo: edit ? photo : user.photo }} size={104} />
            <div className="flex-1 text-center sm:text-left">
              <h2 className="text-2xl font-bold text-[#23405F]">{fullName(user)}</h2>
              <p className="text-sm text-[#6B7F95]">{user.education ? `${user.education}${user.institute ? ` · ${user.institute}` : ""}` : "Add your education / degree"}</p>
              <p className="text-sm text-[#6B7F95]">{[user.region && `${user.region} prant`, user.state].filter(Boolean).join(", ") || "Add your prant (region) and state"}</p>
              <div className="mt-2 flex flex-wrap justify-center gap-2 sm:justify-start"><span className={pill}>Mentor</span>{standards.map((g) => <span key={g} className={pill}>Standard {g}</span>)}</div>
            </div>
            {!edit && <button onClick={() => setEdit(true)} className={btn}>Edit profile</button>}
          </div>
        </Card>
        {!edit ? (
          <Card title="Details">
            <dl className="grid gap-x-8 gap-y-4 sm:grid-cols-2 lg:grid-cols-3">{view.map(([k, v]) => <div key={k}><dt className="text-xs font-semibold uppercase tracking-wider text-[#8CA0B5]">{k}</dt><dd className="mt-0.5 text-[#23405F]">{v}</dd></div>)}</dl>
            {user.bio && <p className="mt-5 border-t border-[#EAF1F8] pt-4 text-sm text-[#46627F]">{user.bio}</p>}
          </Card>
        ) : (
          <Card title="Edit details">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <Field label="First name">{text("first")}</Field><Field label="Last name">{text("last")}</Field><Field label="Phone">{text("phone", "+91 …")}</Field>
              <Field label="Education / degree">{text("education", "e.g. M.Sc. Mathematics, B.Ed.")}</Field>
              <Field label="University / college">{text("institute")}</Field>
              <Field label="Subject you mentor">{text("expertise", "e.g. Mathematics")}</Field>
              <Field label="State"><select value={form.state} onChange={(e) => set("state")(e.target.value)} className={input}><option value="">Select state</option>{STATES.map((s) => <option key={s}>{s}</option>)}</select></Field>
              <Field label="Prant (region)">
                <input list="prant-list" value={form.region} onChange={(e) => set("region")(e.target.value)} placeholder={form.state ? "Pick or type a region" : "Select a state first"} className={input} />
                <datalist id="prant-list">{(REGIONS[form.state] ?? []).map((r) => <option key={r} value={r} />)}</datalist>
              </Field>
              <Field label="City">{text("city")}</Field>
              <Field label="About you" className="sm:col-span-2 lg:col-span-3"><textarea rows={3} value={form.bio} onChange={(e) => set("bio")(e.target.value)} className={input} /></Field>
            </div>
            <div className="mt-5 flex flex-wrap gap-2">
              <button type="button" onClick={() => fileRef.current?.click()} className={btnLight}>{photo ? "Change picture" : "Upload picture"}</button>
              {photo && <button type="button" onClick={() => setPhoto("")} className={btnLight}>Remove picture</button>}
              <input ref={fileRef} type="file" accept="image/*" hidden onChange={(e) => choosePhoto(e.target.files?.[0])} />
              <span className="flex-1" /><button onClick={cancel} className={btnLight}>Cancel</button><button onClick={save} className={btn}>Save profile</button>
            </div>
          </Card>
        )}
      </div>
    </>
  );
}
