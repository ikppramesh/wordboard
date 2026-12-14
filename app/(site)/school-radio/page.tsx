import Link from "next/link";
import SiteHeader from "@/components/SiteHeader";
import { RadioListen, ReadAloud, SuggestForm } from "@/components/RadioListen";
import { pageAlternates } from "@/lib/seo";
import { getRadioItems } from "@/lib/store";
import { CATEGORIES, RESOURCES, ROLES, SAFETY, SCRIPT, SCRIPT_TITLE, SEGMENTS, SETUP_NOTES, SPEAKERS, TOPICS, WEEK_THEMES, topicFor } from "@/lib/radio";
import { istDate } from "@/lib/weekly";

export const metadata = { title: "Neti Bala School Radio", description: "Listen • Learn • Laugh • Lead: school radio programmes, daily schedule, stories, expert talks and more.", alternates: pageAlternates("/school-radio") };
export const dynamic = "force-dynamic";

function Table({ head, rows }: { head: string[]; rows: string[][] }) {
  return (
    <div className="grid-wrap"><table>
      <thead><tr>{head.map((h) => <th key={h}>{h}</th>)}</tr></thead>
      <tbody>{rows.map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j}>{j === 0 ? <b>{c}</b> : c}</td>)}</tr>)}</tbody>
    </table></div>
  );
}

export default async function Page() {
  const items = await getRadioItems();
  const today = new Date(istDate(Date.now()) + "T00:00:00Z");
  const weekday = today.getUTCDay(); // 0 = Sunday
  const theme = WEEK_THEMES[(weekday + 6) % 7 % 6];
  const [tTheme, tTopic, tQ] = topicFor(today.getUTCDate());
  const nav: [string, string][] = [["listen", "Listen"], ["today", "Today"], ["schedule", "Schedule"], ["themes", "Weekly themes"], ["plan", "30-day plan"], ["talks", "Expert talks"], ["club", "Radio club"], ["resources", "Resources"], ["notes", "Teacher notes"], ["suggest", "Suggest"]];
  return (
    <div className="main sec-main">
      <SiteHeader />
      <h1>📻 NETI BALA SCHOOL RADIO</h1>
      <p className="muted"><b>Listen • Learn • Laugh • Lead</b></p>
      <p className="rep-btns">{nav.map(([id, t]) => <a key={id} className="btn" href={`#${id}`}>{t}</a>)}</p>

      <section id="listen" className="panel">
        <h2>🎧 Listen live &amp; listen again</h2>
        <RadioListen items={items} />
      </section>

      <section id="today" className="panel">
        <h2>📅 Today on the radio</h2>
        <p><b>Theme:</b> {weekday === 0 ? "Sunday: rest day. Catch up with Listen Again." : `${theme[0]} — ${theme[1]}`}</p>
        <p className="muted">{weekday === 0 ? "" : theme[2]}</p>
        <p><b>Topic of the day ({tTheme}):</b> {tTopic}</p>
        <p><b>Reflection question:</b> {tQ}</p>
        <ReadAloud text={`Today's topic: ${tTopic}. Reflection question: ${tQ}`} />
      </section>

      <section id="schedule" className="panel">
        <h2>🕘 Daily broadcasting schedule</h2>
        {(["morning", "afternoon", "lunch"] as const).map((k) => (
          <div key={k}>
            <h3>{SEGMENTS[k].title}</h3>
            <p className="muted small">{SEGMENTS[k].length}</p>
            <Table head={["Time", "Segment", "What happens"]} rows={SEGMENTS[k].rows} />
          </div>
        ))}
      </section>

      <section id="themes" className="panel">
        <h2>🗓️ Weekly theme schedule</h2>
        <Table head={["Day", "Theme", "Content"]} rows={WEEK_THEMES} />
        <h3>Programme categories</h3>
        <div className="radio-cats">{CATEGORIES.map(([i, t, d]) => <div key={t} className="panel"><b>{i} {t}</b><div className="muted small">{d}</div></div>)}</div>
      </section>

      <section id="plan" className="panel">
        <h2>📚 30-day content plan</h2>
        <Table head={["Day", "Theme", "Topic", "Reflection question"]} rows={TOPICS.map((t, i) => [String(i + 1), ...t])} />
      </section>

      <section id="talks" className="panel">
        <h2>🎤 Expert talks &amp; suggested speakers</h2>
        <ul>{SPEAKERS.map((s) => <li key={s}>{s}</li>)}</ul>
        <details><summary><b>{SCRIPT_TITLE}</b></summary>
          {SCRIPT.map(([who, line], i) => <p key={i}><b>{who}:</b> {line}</p>)}
          <ReadAloud text={SCRIPT.map(([, l]) => l).join(" ")} label="🔊 Read the script aloud" />
        </details>
      </section>

      <section id="club" className="panel">
        <h2>🧑‍🎓 Student radio club roles</h2>
        <Table head={["Role", "Job"]} rows={ROLES} />
      </section>

      <section id="resources" className="panel">
        <h2>🔗 Resources</h2>
        <ul>{RESOURCES.map(([n, d, u]) => <li key={n}><a href={u} target="_blank" rel="noreferrer"><b>{n}</b></a>: {d}</li>)}</ul>
      </section>

      <section id="notes" className="panel">
        <h2>🛠️ Teacher notes</h2>
        <h3>Setup</h3>
        <ul>{SETUP_NOTES.map((s) => <li key={s}>{s}</li>)}</ul>
        <h3>Copyright &amp; child-safety checklist</h3>
        <ul>{SAFETY.map((s) => <li key={s}>☑️ {s}</li>)}</ul>
      </section>

      <section id="suggest"><SuggestForm /></section>
      <Link className="btn" href="/">← Home</Link>
    </div>
  );
}
