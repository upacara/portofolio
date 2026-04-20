import { useEffect, useState } from "react";
import { api, formatApiError } from "../../lib/api";
import { toast } from "sonner";

function Field({ label, children, full = false }) {
  return (
    <div className={full ? "md:col-span-2" : ""}>
      <label className="overline block mb-2">{label}</label>
      {children}
    </div>
  );
}

const inputCls =
  "w-full bg-background border border-border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition";

export default function AdminProfile() {
  const [profile, setProfile] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api
      .get("/profile")
      .then((r) => setProfile(r.data))
      .catch((e) => toast.error(formatApiError(e)));
  }, []);

  if (!profile) return <div className="text-muted-foreground">Loading…</div>;

  const set = (k, v) => setProfile({ ...profile, [k]: v });
  const setSocial = (k, v) =>
    setProfile({ ...profile, social: { ...profile.social, [k]: v } });

  const onSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { data } = await api.put("/profile", profile);
      setProfile(data);
      toast.success("Profile saved");
    } catch (err) {
      toast.error(formatApiError(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <div className="flex items-end justify-between mb-8 flex-wrap gap-4">
        <div>
          <h1 className="font-display font-black text-3xl tracking-tight">Profile</h1>
          <p className="text-muted-foreground text-sm mt-1">Edit your hero + about content.</p>
        </div>
        <button
          form="profile-form"
          type="submit"
          disabled={saving}
          data-testid="profile-save-button"
          className="bg-primary text-primary-foreground rounded-lg px-5 py-2.5 text-sm font-medium hover:bg-primary/90 disabled:opacity-60 transition"
        >
          {saving ? "Saving…" : "Save changes"}
        </button>
      </div>

      <form id="profile-form" onSubmit={onSave} className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl">
        <Field label="Name">
          <input data-testid="profile-name-input" className={inputCls} value={profile.name} onChange={(e) => set("name", e.target.value)} />
        </Field>
        <Field label="Role">
          <input data-testid="profile-role-input" className={inputCls} value={profile.role} onChange={(e) => set("role", e.target.value)} />
        </Field>
        <Field label="Tagline" full>
          <input className={inputCls} value={profile.tagline} onChange={(e) => set("tagline", e.target.value)} />
        </Field>
        <Field label="Bio" full>
          <textarea rows={5} className={inputCls} value={profile.bio} onChange={(e) => set("bio", e.target.value)} />
        </Field>
        <Field label="Email">
          <input className={inputCls} value={profile.email} onChange={(e) => set("email", e.target.value)} />
        </Field>
        <Field label="Phone">
          <input className={inputCls} value={profile.phone} onChange={(e) => set("phone", e.target.value)} />
        </Field>
        <Field label="Location">
          <input className={inputCls} value={profile.location} onChange={(e) => set("location", e.target.value)} />
        </Field>
        <Field label="Avatar URL">
          <input className={inputCls} value={profile.avatar_url} onChange={(e) => set("avatar_url", e.target.value)} />
        </Field>
        <Field label="CV URL">
          <input className={inputCls} value={profile.cv_url} onChange={(e) => set("cv_url", e.target.value)} />
        </Field>
        <Field label="Available for work">
          <label className="flex items-center gap-3 mt-1">
            <input
              type="checkbox"
              checked={profile.available_for_work}
              onChange={(e) => set("available_for_work", e.target.checked)}
              className="h-4 w-4 accent-primary"
            />
            <span className="text-sm text-muted-foreground">Show "Available for work" badge</span>
          </label>
        </Field>
        <Field label="GitHub URL">
          <input className={inputCls} value={profile.social?.github || ""} onChange={(e) => setSocial("github", e.target.value)} />
        </Field>
        <Field label="LinkedIn URL">
          <input className={inputCls} value={profile.social?.linkedin || ""} onChange={(e) => setSocial("linkedin", e.target.value)} />
        </Field>
        <Field label="Twitter URL">
          <input className={inputCls} value={profile.social?.twitter || ""} onChange={(e) => setSocial("twitter", e.target.value)} />
        </Field>

        {profile.avatar_url && (
          <div className="md:col-span-2 mt-4">
            <div className="overline mb-3">Live preview</div>
            <div className="flex items-center gap-6 p-6 border border-border rounded-xl">
              <img src={profile.avatar_url} alt="avatar" className="h-20 w-20 rounded-xl object-cover" />
              <div>
                <div className="font-display font-black text-xl">{profile.name}</div>
                <div className="text-sm text-muted-foreground">{profile.role}</div>
              </div>
            </div>
          </div>
        )}
      </form>
    </div>
  );
}
