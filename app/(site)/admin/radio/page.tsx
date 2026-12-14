"use client";
import { useEffect, useState } from "react";
import PageFrame from "@/components/PageFrame";
import AdminGate from "@/components/AdminGate";
import ChalkLoader from "@/components/ChalkLoader";
import { todayIST } from "@/lib/dates";
import { PLAYLISTS, type RadioItem, type RadioSuggestion } from "@/lib/radio";

const blank = (): RadioItem => ({ id: "", date: todayIST(), title: "", topic: "", speaker: "", language: "English", playlist: "Morning", url: "" });

function RadioAdmin() {
  const [items, setItems] = useState<RadioItem[]>([]);
  const [sugg, setSugg] = useState<RadioSuggestion[]>([]);
  const [form, setForm] = useState<RadioItem>(blank());
  const [msg, setMsg] = useState("");
  const [loaded, setLoaded] = useState(false);

  async function load() {
    const j = await (await fetch("/api/admin/radio", { cache: "no-store" })).json();
    setItems(j.items ?? []); setSugg(j.suggestions ?? []); setLoaded(true);
  }
  useEffect(() => { load(); }, []);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    const r = await fetch("/api/admin/radio", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(form) });
    const j = await r.json();
    if (!r.ok) return setMsg("⚠️ " + j.error);
    setMsg("✅ Saved"); setForm(blank()); load();
  }
  async function remove(id: string, label: string, kind = "") {
    if (!confirm(`Delete “${label}”?`)) return;
    const r = await fetch(`/api/admin/radio?id=${encodeURIComponent(id)}${kind ? "&kind=" + kind : ""}`, { method: "DELETE" });
    setMsg(r.ok ? "🗑️ Deleted" : "⚠️ Could not delete"); load();
  }
  const set = (k: keyof RadioItem) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => setForm({ ...form, [k]: e.target.value });

  if (!loaded) return <PageFrame title="📻 Manage School Radio" back><ChalkLoader full /></PageFrame>;
  return (
    <PageFrame title="📻 Manage School Radio" back>
      <form className="panel" onSubmit={save}>
        <h2>{form.id ? "✏️ Edit programme" : "➕ Add a programme"}</h2>
        <p className="muted small">Paste an https:// link to an audio file (.mp3, .m4a), a YouTube video, or any page. Audio files play on the radio page itself. Please check copyright and child safety first.</p>
        <div className="form-grid">
          <label>Date<input type="date" value={form.date} onChange={set("date")} /></label>
          <label>Playlist<select value={form.playlist} onChange={set("playlist")}>{PLAYLISTS.map((p) => <option key={p}>{p}</option>)}</select></label>
          <label>Title *<input value={form.title} onChange={set("title")} /></label>
          <label>Link * (audio, YouTube or other)<input type="url" placeholder="https://" value={form.url} onChange={set("url")} /></label>
          <label>Speaker / host<input value={form.speaker} onChange={set("speaker")} /></label>
          <label>Language<select value={form.language} onChange={set("language")}>{["English", "Telugu", "Hindi", "Bilingual"].map((l) => <option key={l}>{l}</option>)}</select></label>
          <label>Topic / short description<textarea rows={3} maxLength={300} value={form.topic} onChange={set("topic")} /></label>
        </div>
        <div className="actions">
          <button className="btn primary">{form.id ? "Save changes" : "Add programme"}</button>
          {form.id && <button type="button" className="btn" onClick={() => setForm(blank())}>Cancel</button>}
          <span>{msg}</span>
        </div>
      </form>
      <div className="panel">
        <h2>All programmes ({items.length})</h2>
        <table><tbody>
          {items.map((it) => (
            <tr key={it.id}>
              <td style={{ whiteSpace: "nowrap" }}>{it.date}</td>
              <td><b>{it.title}</b><div className="muted small">{it.playlist} · {it.language} · <a href={it.url} target="_blank" rel="noreferrer">open</a></div></td>
              <td style={{ whiteSpace: "nowrap" }}>
                <button className="btn" onClick={() => { setForm({ ...blank(), ...it }); scrollTo({ top: 0, behavior: "smooth" }); }}>Edit</button>{" "}
                <button className="btn" style={{ color: "var(--bad)" }} onClick={() => remove(it.id, it.title)}>🗑️</button>
              </td>
            </tr>
          ))}
        </tbody></table>
      </div>
      <div className="panel">
        <h2>💡 Topic suggestions ({sugg.length})</h2>
        {!sugg.length && <p className="muted">No suggestions yet.</p>}
        <table><tbody>
          {sugg.map((s) => (
            <tr key={s.id}>
              <td style={{ whiteSpace: "nowrap" }}>{s.at.slice(0, 10)}</td>
              <td>{s.text}<div className="muted small">{s.name || "anonymous"}</div></td>
              <td><button className="btn" style={{ color: "var(--bad)" }} onClick={() => remove(s.id, s.text.slice(0, 40), "suggestion")}>🗑️</button></td>
            </tr>
          ))}
        </tbody></table>
      </div>
    </PageFrame>
  );
}

export default function RadioAdminPage() {
  return <AdminGate title="📻 Manage School Radio"><RadioAdmin /></AdminGate>;
}
