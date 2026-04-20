import { useEffect, useState } from "react";
import { api, formatApiError } from "../../lib/api";
import { toast } from "sonner";
import { Plus, Pencil, Trash2, X, ExternalLink } from "lucide-react";

const blank = {
  title: "",
  description: "",
  image_url: "",
  tech_stack: [],
  project_url: "",
  github_url: "",
  featured: false,
  order: 0,
};

const inputCls =
  "w-full bg-background border border-border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition";

export default function AdminProjects() {
  const [items, setItems] = useState([]);
  const [editing, setEditing] = useState(null); // project or blank with id=null
  const [techInput, setTechInput] = useState("");

  const load = () =>
    api
      .get("/projects")
      .then((r) => setItems(r.data))
      .catch((e) => toast.error(formatApiError(e)));

  useEffect(() => {
    load();
  }, []);

  const onSave = async (e) => {
    e.preventDefault();
    const payload = { ...editing };
    delete payload.id;
    try {
      if (editing.id) {
        await api.put(`/projects/${editing.id}`, payload);
        toast.success("Project updated");
      } else {
        await api.post("/projects", payload);
        toast.success("Project added");
      }
      setEditing(null);
      setTechInput("");
      load();
    } catch (err) {
      toast.error(formatApiError(err));
    }
  };

  const onDelete = async (id) => {
    if (!window.confirm("Delete this project?")) return;
    try {
      await api.delete(`/projects/${id}`);
      toast.success("Project deleted");
      load();
    } catch (err) {
      toast.error(formatApiError(err));
    }
  };

  const addTech = () => {
    const t = techInput.trim();
    if (!t) return;
    setEditing({ ...editing, tech_stack: [...(editing.tech_stack || []), t] });
    setTechInput("");
  };

  return (
    <div>
      <div className="flex items-end justify-between mb-8 flex-wrap gap-4">
        <div>
          <h1 className="font-display font-black text-3xl tracking-tight">Projects</h1>
          <p className="text-muted-foreground text-sm mt-1">Add, edit, or remove portfolio projects.</p>
        </div>
        <button
          onClick={() => setEditing({ ...blank })}
          data-testid="project-add-button"
          className="inline-flex items-center gap-2 bg-primary text-primary-foreground rounded-lg px-4 py-2.5 text-sm font-medium hover:bg-primary/90 transition"
        >
          <Plus className="h-4 w-4" /> New project
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {items.map((p) => (
          <div
            key={p.id}
            className="border border-border rounded-xl p-5 bg-card"
            data-testid={`admin-project-${p.id}`}
          >
            <div className="flex gap-4">
              {p.image_url && (
                <img src={p.image_url} alt={p.title} className="h-20 w-24 rounded-lg object-cover border border-border" />
              )}
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-display font-bold text-lg leading-tight">{p.title}</h3>
                    <div className="overline mt-1">{p.tech_stack?.join(" · ")}</div>
                  </div>
                  <div className="flex gap-1 shrink-0">
                    <button
                      onClick={() => setEditing(p)}
                      data-testid={`project-edit-${p.id}`}
                      className="p-2 rounded-lg hover:bg-secondary"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => onDelete(p.id)}
                      data-testid={`project-delete-${p.id}`}
                      className="p-2 rounded-lg hover:bg-secondary text-destructive"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
                <p className="text-sm text-muted-foreground mt-2 line-clamp-2">{p.description}</p>
                {p.project_url && (
                  <a href={p.project_url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-xs text-primary mt-2">
                    Live <ExternalLink className="h-3 w-3" />
                  </a>
                )}
              </div>
            </div>
          </div>
        ))}
        {items.length === 0 && (
          <div className="md:col-span-2 text-muted-foreground text-sm border border-dashed border-border rounded-xl p-10 text-center">
            No projects yet. Click "New project" to add one.
          </div>
        )}
      </div>

      {editing && (
        <div className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={onSave}
            className="bg-card border border-border rounded-2xl p-6 md:p-8 max-w-2xl w-full max-h-[90vh] overflow-y-auto"
            data-testid="project-edit-form"
          >
            <div className="flex items-center justify-between mb-6">
              <h2 className="font-display font-bold text-xl">
                {editing.id ? "Edit project" : "New project"}
              </h2>
              <button type="button" onClick={() => setEditing(null)} className="p-2 rounded-lg hover:bg-secondary">
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2">
                <label className="overline block mb-2">Title</label>
                <input required data-testid="project-title-input" className={inputCls} value={editing.title} onChange={(e) => setEditing({ ...editing, title: e.target.value })} />
              </div>
              <div className="md:col-span-2">
                <label className="overline block mb-2">Description</label>
                <textarea required rows={4} className={inputCls} value={editing.description} onChange={(e) => setEditing({ ...editing, description: e.target.value })} />
              </div>
              <div className="md:col-span-2">
                <label className="overline block mb-2">Image URL</label>
                <input className={inputCls} value={editing.image_url} onChange={(e) => setEditing({ ...editing, image_url: e.target.value })} />
                {editing.image_url && <img src={editing.image_url} alt="" className="mt-3 h-28 rounded-lg object-cover border border-border" />}
              </div>
              <div>
                <label className="overline block mb-2">Project URL</label>
                <input className={inputCls} value={editing.project_url} onChange={(e) => setEditing({ ...editing, project_url: e.target.value })} />
              </div>
              <div>
                <label className="overline block mb-2">GitHub URL</label>
                <input className={inputCls} value={editing.github_url} onChange={(e) => setEditing({ ...editing, github_url: e.target.value })} />
              </div>
              <div>
                <label className="overline block mb-2">Order</label>
                <input type="number" className={inputCls} value={editing.order} onChange={(e) => setEditing({ ...editing, order: Number(e.target.value) })} />
              </div>
              <div>
                <label className="overline block mb-2">Featured</label>
                <label className="flex items-center gap-2 mt-1.5">
                  <input type="checkbox" className="h-4 w-4 accent-primary" checked={editing.featured} onChange={(e) => setEditing({ ...editing, featured: e.target.checked })} />
                  <span className="text-sm text-muted-foreground">Highlight on homepage</span>
                </label>
              </div>
              <div className="md:col-span-2">
                <label className="overline block mb-2">Tech stack</label>
                <div className="flex gap-2">
                  <input
                    className={inputCls}
                    value={techInput}
                    onChange={(e) => setTechInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        addTech();
                      }
                    }}
                    placeholder="Add technology and press Enter"
                  />
                  <button type="button" onClick={addTech} className="px-4 rounded-lg border border-border text-sm hover:bg-secondary">
                    Add
                  </button>
                </div>
                {editing.tech_stack?.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-3">
                    {editing.tech_stack.map((t, i) => (
                      <span key={i} className="inline-flex items-center gap-1 px-3 py-1 rounded-full border border-border text-xs">
                        {t}
                        <button type="button" onClick={() => setEditing({ ...editing, tech_stack: editing.tech_stack.filter((_, idx) => idx !== i) })}>
                          <X className="h-3 w-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
            <div className="flex gap-3 mt-8">
              <button type="submit" data-testid="project-save-button" className="bg-primary text-primary-foreground rounded-lg px-5 py-2.5 text-sm font-medium hover:bg-primary/90">
                {editing.id ? "Save changes" : "Create project"}
              </button>
              <button type="button" onClick={() => setEditing(null)} className="rounded-lg px-5 py-2.5 text-sm border border-border hover:bg-secondary">
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
