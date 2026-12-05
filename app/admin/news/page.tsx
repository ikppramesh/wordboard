"use client";
import { useEffect, useState } from "react";
import PageFrame from "@/components/PageFrame";
import { todayIST } from "@/lib/dates";
import type { NewsItem } from "@/lib/news";

const blank = (): NewsItem => ({ id: "", date: todayIST(), emoji: "🎬", kind: "reel", title: "", titleTe: "", summary: "", link: "", linkLabel: "" });

export default function NewsAdmin() {
  const [pin, setPin] = useState("");
  const [ok, setOk] = useState(false);
  const [items, setItems] = useState<NewsItem[]>([]);
  const [form, setForm] = useState<NewsItem>(blank());
  const [msg, setMsg] = useState("");

  async function load() {
    const r = await fetch("/api/admin/news");
    setItems((await r.json()).items);
  }
  useEffect(() => { const p = sessionStorage.getItem("wb-pin"); if (p) { setPin(p); setOk(true); } load(); }, []);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    const r = await fetch("/api/admin/news", { method: "POST", headers: { "x-pin": pin, "content-type": "application/json" }, body: JSON.stringify(form) });
    const j = await r.json();
    if (!r.ok) return setMsg("⚠️ " + j.error);
    sessionStorage.setItem("wb-pin", pin);
    setMsg("✅ Saved"); setForm(blank()); load();
  }
  async function remove(it: NewsItem) {
    if (!confirm(`Delete “${it.title}”?`)) return;
    const r = await fetch(`/api/admin/news?id=${encodeURIComponent(it.id)}`, { method: "DELETE", headers: { "x-pin": pin } });
    setMsg(r.ok ? "🗑️ Deleted" : "⚠️ " + (await r.json()).error); load();
  }
  const f = (k: keyof NewsItem, label: string, type = "text", area = false) => (
    <label>{label}
      {area ? <textarea rows={4} value={form[k] || ""} onChange={(e) => setForm({ ...form, [k]: e.target.value })} />
        : <input type={type} value={form[k] || ""} onChange={(e) => setForm({ ...form, [k]: e.target.value })} />}
    </label>
  );

  return (
    <PageFrame title="📰 Manage newsletter / మాస పత్రిక">
      {!ok ? (
        <form className="panel" onSubmit={(e) => { e.preventDefault(); setOk(true); }}>
          <h2>Enter teacher PIN</h2>
          <input type="password" value={pin} onChange={(e) => setPin(e.target.value)} autoFocus /> <button className="btn primary">Open</button>
        </form>
      ) : (
        <>
          <form className="panel" onSubmit={save}>
            <h2>{form.id ? "✏️ Edit story" : "➕ Add a story"}</h2>
            <p className="muted small">Each story appears in that month’s issue. For a reel, paste its Instagram link and write 2–3 lines about what it shows.</p>
            <div className="form-grid">
              {f("date", "Date", "date")}
              <label>Type
                <select value={form.kind} onChange={(e) => setForm({ ...form, kind: e.target.value })}>
                  {["reel", "post", "event", "award", "news", "about"].map((k) => <option key={k}>{k}</option>)}
                </select>
              </label>
              {f("emoji", "Emoji")}
              {f("title", "Headline (English) *")}
              {f("titleTe", "Headline (Telugu)")}
              {f("link", "Link (Instagram reel / YouTube)")}
              {f("linkLabel", "Link button text")}
              {f("summary", "Summary *", "text", true)}
            </div>
            <div className="actions">
              <button className="btn primary">{form.id ? "Save changes" : "Add story"}</button>
              {form.id && <button type="button" className="btn" onClick={() => setForm(blank())}>Cancel</button>}
              <span>{msg}</span>
            </div>
          </form>
          <div className="panel">
            <h2>All stories ({items.length})</h2>
            <table><tbody>
              {items.map((it) => (
                <tr key={it.id}>
                  <td>{it.date}</td><td>{it.emoji} <b>{it.title}</b><div className="muted small">{it.kind}</div></td>
                  <td style={{ whiteSpace: "nowrap" }}>
                    <button className="btn" onClick={() => { setForm({ ...blank(), ...it }); scrollTo({ top: 0, behavior: "smooth" }); }}>Edit</button>{" "}
                    <button className="btn" style={{ color: "var(--bad)" }} onClick={() => remove(it)}>🗑️</button>
                  </td>
                </tr>
              ))}
            </tbody></table>
          </div>
        </>
      )}
    </PageFrame>
  );
}
