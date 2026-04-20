import { useEffect, useState } from "react";
import { api, formatApiError } from "../../lib/api";
import { toast } from "sonner";
import { Plus, Trash2, Pencil, X } from "lucide-react";

const inputCls =
  "w-full bg-background border border-border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary transition";

const blank = {
  type: "work",
  title: "",
  organization: "",
  start_date: "",
  end_date: "",
  description: "",
  order: 0,
};

export default function AdminExperiences() {
  const [items, setItems] = useState([]);
  const [editing, setEditing] = useState(null);

  const load = () =>
    api.get("/experiences").then((r) => setItems(r.data)).catch((e) => toast.error(formatApiError(e)));
  useEffect(() => { load(); }, []);

  const onSave = async (e) => {
    e.preventDefault();
    const payload = { ...editing };
    delete payload.id;
    try {
      if (editing.id) await api.put(`/experiences/${editing.id}`, payload);
      else await api.post("/experiences", payload);
      toast.success(editing.id ? "Updated" : "Added");
      setEditing(null);
      load();
    } catch (err) {
      toast.error(formatApiError(err));
    }
  };

  const onDelete = async (id) => {
    if (!window.confirm("Delete this entry?")) return;
    await api.delete(`/experiences/${id}`);
    toast.success("Deleted");
    load();
  };

  return (
    <div>
      <div className="flex items-end justify-between mb-8 flex-wrap gap-4">
        <div>
          <h1 className="font-display font-black text-3xl tracking-tight">Experience & Education</h1>
          <p className="text-muted-foreground text-sm mt-1">Build your professional timeline.</p>
        </div>
        <button
          onClick={() => setEditing({ ...blank, order: items.length + 1 })}
          data-testid="experience-add-button"
          className="inline-flex items-center gap-2 bg-primary text-primary-foreground rounded-lg px-4 py-2.5 text-sm font-medium hover:bg-primary/90"
        >
          <Plus className="h-4 w-4" /> New entry
        </button>
      </div>

      <div className="space-y-4 max-w-3xl">
        {items.map((e) => (
          <div key={e.id} className="border border-border rounded-xl p-5 bg-card" data-testid={`admin-experience-${e.id}`}>
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0">
                <div className="flex items-center gap-3 flex-wrap">
                  <span className="overline">{e.start_date} — {e.end_date || "Present"}</span>
                  <span className="overline text-primary">{e.type === "work" ? "Work" : "Education"}</span>
                </div>
                <h3 className="font-display font-bold text-lg mt-2">{e.title}</h3>
                <div className="text-sm text-muted-foreground">{e.organization}</div>
                {e.description && <p className="text-sm text-muted-foreground mt-2 line-clamp-2">{e.description}</p>}
              </div>
              <div className="flex gap-1 shrink-0">
                <button onClick={() => setEditing(e)} className="p-2 rounded-lg hover:bg-secondary" data-testid={`experience-edit-${e.id}`}><Pencil className="h-4 w-4" /></button>
                <button onClick={() => onDelete(e.id)} className="p-2 rounded-lg hover:bg-secondary text-destructive" data-testid={`experience-delete-${e.id}`}><Trash2 className="h-4 w-4" /></button>
              </div>
            </div>
          </div>
        ))}
        {items.length === 0 && (
          <div className="text-muted-foreground text-sm border border-dashed border-border rounded-xl p-10 text-center">No entries yet.</div>
        )}
      </div>

      {editing && (
        <div className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm flex items-center justify-center p-4">
          <form onSubmit={onSave} className="bg-card border border-border rounded-2xl p-6 max-w-xl w-full max-h-[90vh] overflow-y-auto" data-testid="experience-edit-form">
            <div className="flex items-center justify-between mb-6">
              <h2 className="font-display font-bold text-xl">{editing.id ? "Edit entry" : "New entry"}</h2>
              <button type="button" onClick={() => setEditing(null)} className="p-2 rounded-lg hover:bg-secondary"><X className="h-4 w-4" /></button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="overline block mb-2">Type</label>
                <select className={inputCls} value={editing.type} onChange={(ev) => setEditing({ ...editing, type: ev.target.value })}>
                  <option value="work">Work</option>
                  <option value="education">Education</option>
                </select>
              </div>
              <div>
                <label className="overline block mb-2">Order</label>
                <input type="number" className={inputCls} value={editing.order} onChange={(ev) => setEditing({ ...editing, order: Number(ev.target.value) })} />
              </div>
              <div className="md:col-span-2">
                <label className="overline block mb-2">Title / Role</label>
                <input required className={inputCls} data-testid="experience-title-input" value={editing.title} onChange={(ev) => setEditing({ ...editing, title: ev.target.value })} />
              </div>
              <div className="md:col-span-2">
                <label className="overline block mb-2">Organization / School</label>
                <input required className={inputCls} value={editing.organization} onChange={(ev) => setEditing({ ...editing, organization: ev.target.value })} />
              </div>
              <div>
                <label className="overline block mb-2">Start date</label>
                <input required className={inputCls} value={editing.start_date} onChange={(ev) => setEditing({ ...editing, start_date: ev.target.value })} placeholder="e.g. 2021" />
              </div>
              <div>
                <label className="overline block mb-2">End date (blank = present)</label>
                <input className={inputCls} value={editing.end_date} onChange={(ev) => setEditing({ ...editing, end_date: ev.target.value })} placeholder="e.g. 2023" />
              </div>
              <div className="md:col-span-2">
                <label className="overline block mb-2">Description</label>
                <textarea rows={4} className={inputCls} value={editing.description} onChange={(ev) => setEditing({ ...editing, description: ev.target.value })} />
              </div>
            </div>
            <div className="flex gap-3 mt-6">
              <button type="submit" className="bg-primary text-primary-foreground rounded-lg px-5 py-2.5 text-sm font-medium hover:bg-primary/90" data-testid="experience-save-button">
                {editing.id ? "Save" : "Create"}
              </button>
              <button type="button" onClick={() => setEditing(null)} className="rounded-lg px-5 py-2.5 text-sm border border-border hover:bg-secondary">Cancel</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
