"use client";
import { useEffect, useState } from "react";
import PageFrame from "@/components/PageFrame";
import { prettyDate } from "@/lib/dates";
import type { Stats } from "@/lib/analytics";

const SESSION_KEY = "nbs-analytics-pin";

export default function AnalyticsAdmin() {
  const [pin, setPin] = useState("");
  const [stats, setStats] = useState<Stats | null>(null);
  const [msg, setMsg] = useState("");

  async function load(p: string) {
    const r = await fetch("/api/admin/analytics", { headers: { "x-pin": p }, cache: "no-store" });
    const j = await r.json();
    if (!r.ok) return setMsg(j.error || "Could not load");
    sessionStorage.setItem(SESSION_KEY, p);
    setPin(p);
    setStats(j);
    setMsg("");
  }
  useEffect(() => { const p = sessionStorage.getItem(SESSION_KEY); if (p) load(p); }, []);

  if (!stats)
    return (
      <PageFrame title="📊 Analytics">
        <form className="panel" onSubmit={(e) => { e.preventDefault(); load(pin); }}>
          <h2>Enter analytics PIN</h2>
          <p className="muted small">Only the teacher can see these numbers. No personal details are stored.</p>
          <input type="password" inputMode="numeric" value={pin} onChange={(e) => setPin(e.target.value)} autoFocus /> <button className="btn primary">Open</button>
          {msg && <p className="bad-msg">⚠️ {msg}</p>}
        </form>
      </PageFrame>
    );

  const t = stats.totals;
  const cards: [string, number, string][] = [
    ["👀", t.visitors, "Total visitors"],
    ["📅", t.today, "Visitors today"],
    ["🗓️", t.week, "Last 7 days"],
    ["📆", t.month, "Last 30 days"],
    ["📄", t.views, "Page views"],
    ["📘", t.wordViews, "Word-of-the-day views"],
    ["📝", t.quizzes, "Quiz attempts"],
    ["💬", stats.chats.answered + stats.chats.refused, "Helper questions"],
    ["🚫", stats.chats.refused, "Helper: off-topic / refused"],
  ];

  return (
    <PageFrame title="📊 Analytics">
      <div className="an-top">
        <button className="btn" onClick={() => load(pin)}>🔄 Refresh</button>
        <span className="muted small">Counts are kept per day in India time. Visitors are unique browsers, not people.</span>
      </div>

      <div className="an-cards">
        {cards.map(([ico, n, label]) => (
          <div className="an-card" key={label}>
            <span aria-hidden>{ico}</span>
            <b>{n.toLocaleString("en-IN")}</b>
            <small>{label}</small>
          </div>
        ))}
      </div>

      <section className="panel">
        <h2>Daily visits · last 30 days</h2>
        <DailyChart daily={stats.daily} />
        <div className="legend"><span className="lg-views">Page views</span><span className="lg-visitors">Visitors</span></div>
      </section>

      <div className="an-two">
        <section className="panel">
          <h2>Page views per page</h2>
          <Bars rows={stats.pages.map((p) => ({ key: p.page, label: p.label, n: p.views }))} empty="No page views yet" />
        </section>
        <section className="panel">
          <h2>Device type</h2>
          <Bars rows={stats.devices.map((d) => ({ key: d.device, label: d.label, n: d.views }))} empty="No visits yet" />
          <h2 className="sub-h">Referrers</h2>
          <Bars rows={stats.referrers.map((r) => ({ key: r.ref, label: refLabel(r.ref), n: r.views }))} empty="No referrers yet" />
        </section>
      </div>
    </PageFrame>
  );
}

function refLabel(ref: string) {
  return ref === "direct" ? "Typed the address / app" : ref === "internal" ? "Inside this website" : ref;
}

function Bars({ rows, empty }: { rows: { key: string; label: string; n: number }[]; empty: string }) {
  if (!rows.length) return <p className="muted">{empty}</p>;
  const max = Math.max(1, ...rows.map((r) => r.n));
  return (
    <ul className="bars">
      {rows.map((r) => (
        <li key={r.key}>
          <div className="bar-head"><span>{r.label}</span><b>{r.n.toLocaleString("en-IN")}</b></div>
          <div className="bar-track"><div className="bar-fill" style={{ width: `${(r.n / max) * 100}%` }} /></div>
        </li>
      ))}
    </ul>
  );
}

function DailyChart({ daily }: { daily: Stats["daily"] }) {
  const W = 600, H = 220, PAD = 26;
  const max = Math.max(1, ...daily.map((d) => Math.max(d.views, d.visitors)));
  const step = (W - PAD * 2) / daily.length;
  const y = (n: number) => H - PAD - (n / max) * (H - PAD * 2);
  return (
    <div className="chart-wrap">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Daily page views and visitors for the last 30 days">
        {[0, 0.5, 1].map((f) => (
          <g key={f}>
            <line x1={PAD} x2={W - PAD} y1={y(max * f)} y2={y(max * f)} className="grid" />
            <text x={PAD - 4} y={y(max * f) + 4} textAnchor="end" className="axis">{Math.round(max * f)}</text>
          </g>
        ))}
        {daily.map((d, i) => {
          const x = PAD + i * step;
          const bw = Math.max(2, step / 2 - 1);
          return (
            <g key={d.day}>
              <rect x={x} y={y(d.views)} width={bw} height={H - PAD - y(d.views)} className="bar-views"><title>{`${prettyDate(d.day, { day: "numeric", month: "short" })}: ${d.views} views`}</title></rect>
              <rect x={x + bw} y={y(d.visitors)} width={bw} height={H - PAD - y(d.visitors)} className="bar-visitors"><title>{`${prettyDate(d.day, { day: "numeric", month: "short" })}: ${d.visitors} visitors`}</title></rect>
              {i % 5 === 0 && <text x={x} y={H - 6} className="axis">{prettyDate(d.day, { day: "numeric", month: "short" })}</text>}
            </g>
          );
        })}
      </svg>
    </div>
  );
}
