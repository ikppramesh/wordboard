"use client";
import { useEffect, useMemo, useState } from "react";
import PageFrame from "@/components/PageFrame";
import { todayIST } from "@/lib/dates";
import type { NewsItem } from "@/lib/news";
import { ITEM_KINDS, monthOf, monthTitle, type IssueIntro } from "@/lib/magazine";

const KEY = "wb-pin";
const blank = (): NewsItem => ({ id: "", date: todayIST(), emoji: "✍️", kind: "article", section: "", title: "", titleTe: "", summary: "", link: "", linkLabel: "", image: "", hidden: false });
const kindOf = (k: string) => ITEM_KINDS.find((x) => x.key === k);

/** Magazine manager: add, edit, hide, reorder and remove items, and write each month's cover and intro. */
export default function MagazineManager() {
  const [pin, setPin] = useState("");
  const [ok, setOk] = useState(false);
  const [items, setItems] = useState<NewsItem[]>([]);
  const [intros, setIntros] = useState<Record<string, IssueIntro>>({});
  const [form, setForm] = useState<NewsItem>(blank());
  const [month, setMonth] = useState(todayIST().slice(0, 7));
  const [cover, setCover] = useState("");
  const [intro, setIntro] = useState("");
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");

  async function load() {
    const r = await fetch("/api/admin/news", { cache: "no-store" });
    const j = await r.json();
    setItems(j.items);
    setIntros(j.intros);
  }
  useEffect(() => {
    const p = sessionStorage.getItem(KEY);
    if (p) { setPin(p); setOk(true); load(); }
  }, []);

  const headers = (json = true) => ({ "x-pin": pin, ...(json ? { "content-type": "application/json" } : {}) });
  async function send(method: string, url: string, body?: object) {
    setErr("");
    const r = await fetch(url, { method, headers: headers(!!body), body: body ? JSON.stringify(body) : undefined });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) { setErr(j.error || "Could not save"); return false; }
    return true;
  }

  async function open(e: React.FormEvent) {
    e.preventDefault();
    sessionStorage.setItem(KEY, pin);
    setOk(true);
    load();
  }
  async function saveItem(e: React.FormEvent) {
    e.preventDefault();
    if (await send("POST", "/api/admin/news", form)) {
      sessionStorage.setItem(KEY, pin);
      setMsg("✅ Saved"); setForm(blank()); load();
    }
  }
  async function saveIntro() {
    if (await send("PATCH", "/api/admin/news", { month, cover, intro })) { setMsg("✅ Issue saved"); load(); }
  }
  async function move(it: NewsItem, dir: "up" | "down") {
    if (await send("PUT", "/api/admin/news", { id: it.id, move: dir })) load();
  }
  async function toggleHide(it: NewsItem) {
    if (await send("POST", "/api/admin/news", { ...it, hidden: !it.hidden })) load();
  }
  async function remove(it: NewsItem) {
    if (!confirm(`Delete “${it.title}”?`)) return;
    if (await send("DELETE", `/api/admin/news?id=${encodeURIComponent(it.id)}`)) load();
  }
  function editIntro(m: string) {
    setMonth(m);
    setCover(intros[m]?.cover ?? "");
    setIntro(intros[m]?.intro ?? "");
  }

  const groups = useMemo(() => {
    const m = new Map<string, NewsItem[]>();
    for (const it of items) {
      const k = monthOf(it.date);
      if (!m.has(k)) m.set(k, []);
      m.get(k)!.push(it);
    }
    return [...m.entries()].sort((a, b) => b[0].localeCompare(a[0]));
  }, [items]);

  if (!ok)
    return (
      <PageFrame title="📰 Magazine manager" back>
        <form className="panel" onSubmit={open}>
          <h2>Enter PIN</h2>
          <input type="password" value={pin} onChange={(e) => setPin(e.target.value)} autoFocus /> <button className="btn primary">Open</button>
        </form>
      </PageFrame>
    );

  const sel = kindOf(form.kind);
  return (
    <PageFrame title="📰 Magazine manager · పత్రిక నిర్వహణ" back>
      <p className="muted small">Children Activities and the words of the month appear in each issue automatically, from the Control Center’s activity and word lists. Use this page for everything else.</p>

      <section className="panel">
        <h2>🗞️ Issue cover & intro · సంచిక ముఖపత్రం</h2>
        <div className="form-grid">
          <label>Month
            <input type="month" value={month} onChange={(e) => editIntro(e.target.value)} />
          </label>
          <label>Cover headline (optional)
            <input value={cover} onChange={(e) => setCover(e.target.value)} maxLength={140} />
          </label>
          <label>Intro text (optional)
            <textarea rows={3} value={intro} onChange={(e) => setIntro(e.target.value)} maxLength={1200} />
          </label>
        </div>
        <div className="actions">
          <button className="btn primary" onClick={saveIntro} disabled={!/^\d{4}-\d{2}$/.test(month)}>Save issue {monthTitle(month).en}</button>
        </div>
      </section>

      <form className="panel" onSubmit={saveItem}>
        <h2>{form.id ? "✏️ Edit item" : "➕ Add an item · అంశం జోడించండి"}</h2>
        <div className="form-grid">
          <label>Type
            <select value={form.kind} onChange={(e) => setForm({ ...form, kind: e.target.value, emoji: kindOf(e.target.value)?.emoji ?? form.emoji })}>
              {ITEM_KINDS.map((k) => <option key={k.key} value={k.key}>{k.emoji} {k.en} · {k.te}</option>)}
            </select>
          </label>
          <label>Date (sets the issue)
            <input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
          </label>
          <label>Section heading (optional)
            <input value={form.section ?? ""} placeholder={sel?.section} onChange={(e) => setForm({ ...form, section: e.target.value })} />
          </label>
          <label>Title *
            <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          </label>
          <label>Title in Telugu (optional)
            <input value={form.titleTe ?? ""} onChange={(e) => setForm({ ...form, titleTe: e.target.value })} />
          </label>
          <label>Link (https://, Instagram, YouTube, Facebook or other)
            <input type="url" placeholder="https://" value={form.link ?? ""} onChange={(e) => setForm({ ...form, link: e.target.value })} />
          </label>
          <label>Link button text (optional)
            <input value={form.linkLabel ?? ""} onChange={(e) => setForm({ ...form, linkLabel: e.target.value })} />
          </label>
          <label>Picture link (https://, optional)
            <input type="url" placeholder="https://" value={form.image ?? ""} onChange={(e) => setForm({ ...form, image: e.target.value })} />
          </label>
          <label className="check">
            <input type="checkbox" checked={!!form.hidden} onChange={(e) => setForm({ ...form, hidden: e.target.checked })} /> Hidden (not shown in the magazine)
          </label>
          <label className="check">
            <input type="checkbox" checked={!!form.pinned} onChange={(e) => setForm({ ...form, pinned: e.target.checked })} /> Lead story of this issue (★ one per month)
          </label>
          <label style={{ gridColumn: "1 / -1" }}>Description
            <textarea rows={3} value={form.summary} onChange={(e) => setForm({ ...form, summary: e.target.value })} maxLength={2000} />
          </label>
        </div>
        <div className="actions">
          <button className="btn primary">{form.id ? "Save changes" : "Add item"}</button>
          {form.id && <button type="button" className="btn" onClick={() => setForm(blank())}>Cancel</button>}
          <span>{msg}</span>
          {err && <span className="bad-msg">⚠️ {err}</span>}
        </div>
      </form>

      {groups.map(([ym, list]) => (
        <section className="panel" key={ym}>
          <div className="mg-head">
            <h2>{monthTitle(ym).en} <span className="te">{monthTitle(ym).te}</span></h2>
            <button className="btn" onClick={() => editIntro(ym)}>Edit this issue’s cover</button>
          </div>
          <div className="mg-list">
            {list.map((it, i) => (
              <div className={`mg-row ${it.hidden ? "is-hidden" : ""}`} key={it.id}>
                <div className="mg-main">
                  <b>{it.pinned ? "★ " : ""}{it.emoji} {it.title}</b>
                  <div className="muted small">{kindOf(it.kind)?.en ?? it.kind} · {it.section || kindOf(it.kind)?.section} · {it.date}{it.hidden ? " · hidden" : ""}</div>
                </div>
                <div className="mg-btns">
                  <button className="btn" onClick={() => move(it, "up")} disabled={i === 0} aria-label="Move up">↑</button>
                  <button className="btn" onClick={() => move(it, "down")} disabled={i === list.length - 1} aria-label="Move down">↓</button>
                  <button className="btn" onClick={() => toggleHide(it)}>{it.hidden ? "Show" : "Hide"}</button>
                  <button className="btn" onClick={() => { setForm({ ...blank(), ...it, section: it.section ?? "", titleTe: it.titleTe ?? "", link: it.link ?? "", linkLabel: it.linkLabel ?? "", image: it.image ?? "" }); scrollTo({ top: 0, behavior: "smooth" }); }}>Edit</button>
                  <button className="btn" style={{ color: "var(--bad)" }} onClick={() => remove(it)} aria-label="Delete">🗑️</button>
                </div>
              </div>
            ))}
          </div>
        </section>
      ))}
      {!groups.length && <p className="muted">No items yet.</p>}
    </PageFrame>
  );
}
