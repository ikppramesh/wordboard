"use client";
import { useEffect, useState } from "react";
import PageFrame from "@/components/PageFrame";
import AdminGate from "@/components/AdminGate";
import ChalkLoader from "@/components/ChalkLoader";
import { todayIST } from "@/lib/dates";
import { platformOf, type Activity } from "@/lib/activities";

const blank = (): Activity => ({ id: "", date: todayIST(), title: "", summary: "", link: "" });

function ActivitiesAdmin() {
  const [items, setItems] = useState<Activity[]>([]);
  const [form, setForm] = useState<Activity>(blank());
  const [msg, setMsg] = useState("");
  const [loaded, setLoaded] = useState(false);

  async function load() {
    const r = await fetch("/api/admin/activities");
    setItems((await r.json()).items);
    setLoaded(true);
  }
  useEffect(() => { load(); }, []);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    const r = await fetch("/api/admin/activities", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(form) });
    const j = await r.json();
    if (!r.ok) return setMsg("⚠️ " + j.error);
    setMsg("✅ Saved"); setForm(blank()); load();
  }
  async function remove(it: Activity) {
    if (!confirm(`Delete “${it.title}”?`)) return;
    const r = await fetch(`/api/admin/activities?id=${encodeURIComponent(it.id)}`, { method: "DELETE" });
    setMsg(r.ok ? "🗑️ Deleted" : "⚠️ " + (await r.json()).error); load();
  }

  if (!loaded) return <PageFrame title="🎨 Manage children activities" back><ChalkLoader full /></PageFrame>;

  return (
    <PageFrame title="🎨 Manage children activities" back>
        <>
          <form className="panel" onSubmit={save}>
            <h2>{form.id ? "✏️ Edit activity" : "➕ Add an activity"}</h2>
            <p className="muted small">Paste the Instagram, YouTube or any other https:// link. The card shows the platform icon automatically.</p>
            <div className="form-grid">
              <label>Date
                <input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
              </label>
              <label>Title *
                <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
              </label>
              <label>Link * (Instagram / YouTube / other)
                <input type="url" placeholder="https://" value={form.link} onChange={(e) => setForm({ ...form, link: e.target.value })} />
              </label>
              <label>Short description
                <textarea rows={3} maxLength={400} value={form.summary} onChange={(e) => setForm({ ...form, summary: e.target.value })} />
              </label>
            </div>
            <div className="actions">
              <button className="btn primary">{form.id ? "Save changes" : "Add activity"}</button>
              {form.id && <button type="button" className="btn" onClick={() => setForm(blank())}>Cancel</button>}
              <span>{msg}</span>
            </div>
          </form>
          <div className="panel">
            <h2>All activities ({items.length})</h2>
            <table><tbody>
              {items.map((it) => (
                <tr key={it.id}>
                  <td style={{ whiteSpace: "nowrap" }}>{it.date}</td>
                  <td><b>{it.title}</b><div className="muted small">{platformOf(it.link).icon} {platformOf(it.link).name} · <a href={it.link} target="_blank" rel="noreferrer">open link</a></div></td>
                  <td style={{ whiteSpace: "nowrap" }}>
                    <button className="btn" onClick={() => { setForm({ ...blank(), ...it }); scrollTo({ top: 0, behavior: "smooth" }); }}>Edit</button>{" "}
                    <button className="btn" style={{ color: "var(--bad)" }} onClick={() => remove(it)}>🗑️</button>
                  </td>
                </tr>
              ))}
            </tbody></table>
          </div>
        </>
    </PageFrame>
  );
}

export default function ActivitiesAdminPage() {
  return (
    <AdminGate title="🎨 Manage children activities">
      <ActivitiesAdmin />
    </AdminGate>
  );
}
