import { useEffect, useState } from "react";
import { api, formatApiError } from "../../lib/api";
import { toast } from "sonner";
import { Plus, Trash2, Pencil, X } from "lucide-react";

const CATS = ["Frontend", "Backend", "Tools"];
const inputCls =
  "w-full bg-background border border-border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary transition";

export default function AdminSkills() {
  const [items, setItems] = useState([]);
  const [editing, setEditing] = useState(null);

  const load = () =>
    api.get("/skills").then((r) => setItems(r.data)).catch((e) => toast.error(formatApiError(e)));
  useEffect(() => { load(); }, []);

  const onSave = async (e) => {
    e.preventDefault();
    const payload = { ...editing };
    delete payload.id;
    try {
      if (editing.id) await api.put(`/skills/${editing.id}`, payload);
      else await api.post("/skills", payload);
      toast.success(editing.id ? "Skill updated" : "Skill added");
      setEditing(null);
      load();
    } catch (err) {
      toast.error(formatApiError(err));
    }
  };

  const onDelete = async (id) => {
    if (!window.confirm("Delete this skill?")) return;
    await api.delete(`/skills/${id}`);
    toast.success("Skill deleted");
    load();
  };

  return (
    <div>
      <div className="flex items-end justify-between mb-8 flex-wrap gap-4">
        <div>
          <h1 className="font-display font-black text-3xl tracking-tight">Skills</h1>
          <p className="text-muted-foreground text-sm mt-1">Manage skill tags by category.</p>
        </div>
        <button
          onClick={() => setEditing({ name: "", category: "Frontend", order: items.length + 1 })}
          data-testid="skill-add-button"
          className="inline-flex items-center gap-2 bg-primary text-primary-foreground rounded-lg px-4 py-2.5 text-sm font-medium hover:bg-primary/90"
        >
          <Plus className="h-4 w-4" /> New skill
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl">
        {CATS.map((cat) => (
          <div key={cat} className="border border-border rounded-xl p-5 bg-card">
            <div className="overline mb-4">{cat}</div>
            <div className="space-y-2">
              {items
                .filter((s) => s.category === cat)
                .map((s) => (
                  <div
                    key={s.id}
                    className="flex items-center justify-between bg-background border border-border rounded-lg px-3 py-2"
                    data-testid={`admin-skill-${s.id}`}
                  >
                    <span className="text-sm">{s.name}</span>
                    <div className="flex gap-1">
                      <button onClick={() => setEditing(s)} className="p-1.5 rounded hover:bg-secondary" data-testid={`skill-edit-${s.id}`}>
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button onClick={() => onDelete(s.id)} className="p-1.5 rounded hover:bg-secondary text-destructive" data-testid={`skill-delete-${s.id}`}>
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        ))}
      </div>

      {editing && (
        <div className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm flex items-center justify-center p-4">
          <form onSubmit={onSave} className="bg-card border border-border rounded-2xl p-6 max-w-md w-full" data-testid="skill-edit-form">
            <div className="flex items-center justify-between mb-6">
              <h2 className="font-display font-bold text-xl">{editing.id ? "Edit skill" : "New skill"}</h2>
              <button type="button" onClick={() => setEditing(null)} className="p-2 rounded-lg hover:bg-secondary"><X className="h-4 w-4" /></button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="overline block mb-2">Category</label>
                <select className={inputCls} value={editing.category} onChange={(e) => setEditing({ ...editing, category: e.target.value })}>
                  {CATS.map((c) => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label className="overline block mb-2">Name</label>
                <input required className={inputCls} data-testid="skill-name-input" value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} />
              </div>
              <div>
                <label className="overline block mb-2">Order</label>
                <input type="number" className={inputCls} value={editing.order} onChange={(e) => setEditing({ ...editing, order: Number(e.target.value) })} />
              </div>
            </div>
            <div className="flex gap-3 mt-6">
              <button type="submit" className="bg-primary text-primary-foreground rounded-lg px-5 py-2.5 text-sm font-medium hover:bg-primary/90" data-testid="skill-save-button">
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
