import { useEffect, useState } from "react";
import { api, formatApiError } from "../../lib/api";
import { toast } from "sonner";
import { Trash2, Mail, Circle, CheckCircle2 } from "lucide-react";

export default function AdminInbox() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [active, setActive] = useState(null);

  const load = () => {
    setLoading(true);
    api
      .get("/contacts")
      .then((r) => setItems(r.data))
      .catch((e) => toast.error(formatApiError(e)))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const markRead = async (id) => {
    try {
      await api.patch(`/contacts/${id}/read`);
      load();
    } catch (err) { toast.error(formatApiError(err)); }
  };

  const onDelete = async (id) => {
    if (!window.confirm("Delete this message?")) return;
    await api.delete(`/contacts/${id}`);
    if (active?.id === id) setActive(null);
    toast.success("Deleted");
    load();
  };

  const unread = items.filter((i) => !i.read).length;

  return (
    <div>
      <div className="flex items-end justify-between mb-8 flex-wrap gap-4">
        <div>
          <h1 className="font-display font-black text-3xl tracking-tight">Inbox</h1>
          <p className="text-muted-foreground text-sm mt-1">
            {unread > 0 ? `${unread} unread message${unread > 1 ? "s" : ""}` : "All caught up"}
          </p>
        </div>
      </div>

      {loading ? (
        <div className="text-muted-foreground">Loading…</div>
      ) : items.length === 0 ? (
        <div className="text-muted-foreground text-sm border border-dashed border-border rounded-xl p-10 text-center">
          <Mail className="h-6 w-6 mx-auto mb-3 opacity-50" />
          No messages yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="md:col-span-1 space-y-2 max-h-[70vh] overflow-y-auto">
            {items.map((m) => (
              <button
                key={m.id}
                onClick={() => {
                  setActive(m);
                  if (!m.read) markRead(m.id);
                }}
                data-testid={`inbox-item-${m.id}`}
                className={`w-full text-left border rounded-xl p-4 bg-card transition hover:border-primary/50 ${
                  active?.id === m.id ? "border-primary" : "border-border"
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      {m.read ? (
                        <CheckCircle2 className="h-3 w-3 text-muted-foreground shrink-0" />
                      ) : (
                        <Circle className="h-3 w-3 text-primary fill-primary shrink-0" />
                      )}
                      <div className="font-medium text-sm truncate">{m.name}</div>
                    </div>
                    <div className="text-xs text-muted-foreground truncate mt-0.5">{m.email}</div>
                    <div className="text-xs text-muted-foreground line-clamp-1 mt-1">{m.message}</div>
                  </div>
                </div>
                <div className="overline mt-2 text-[10px]">{new Date(m.created_at).toLocaleString()}</div>
              </button>
            ))}
          </div>
          <div className="md:col-span-2">
            {active ? (
              <div className="border border-border rounded-xl p-6 bg-card" data-testid="inbox-detail">
                <div className="flex items-start justify-between gap-4 mb-4">
                  <div>
                    <div className="font-display font-bold text-xl">{active.name}</div>
                    <a href={`mailto:${active.email}`} className="text-sm text-primary">{active.email}</a>
                    <div className="overline mt-2">{new Date(active.created_at).toLocaleString()}</div>
                  </div>
                  <button onClick={() => onDelete(active.id)} className="p-2 rounded-lg hover:bg-secondary text-destructive" data-testid="inbox-delete-button">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
                <div className="border-t border-border pt-4 whitespace-pre-wrap text-sm leading-relaxed">
                  {active.message}
                </div>
              </div>
            ) : (
              <div className="border border-dashed border-border rounded-xl p-10 text-center text-muted-foreground text-sm">
                Select a message to read.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
