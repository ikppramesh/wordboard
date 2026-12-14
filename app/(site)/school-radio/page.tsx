import Link from "next/link";
import { headers } from "next/headers";
import { sessionValid } from "@/lib/session";
import SiteHeader from "@/components/SiteHeader";
import ScheduleTable, { type DayPlan } from "@/components/ScheduleTable";
import { RadioListen, ReadAloud, SuggestForm } from "@/components/RadioListen";
import { pageAlternates } from "@/lib/seo";
import { getRadioItems, wordForDate } from "@/lib/store";
import { todayIST } from "@/lib/dates";
import {
  AUDIO_LIBRARY, BEHAVIOUR_LINKS, BEHAVIOUR_TOPICS, COLLECTIONS, COMMITTEE, COPYRIGHT, JANA_GANA_MANA, LUNCH_SEQUENCE, OFFICIAL, OPENING, ORGANISATION,
  PROGRAMME, PURPOSE, LUNCH_PRAYERS, SLOT_LANG, HELLO, CHANNELS, LANG_FLAG, RECURRING, SETUP_NOTES, SHLOKAS, SPORTS_LINKS, SPORTS_TOPICS, STORIES, STORY_NOTE, TAGLINE, TIMETABLE, TIP, VANDE_MATARAM, WEEK, type Link as L,
} from "@/lib/radio";

export const metadata = { title: "Neti Bala Siksha School Radio", description: `${TAGLINE}: a daily school radio programme for values, knowledge, English, health and life skills.`, alternates: pageAlternates("/school-radio"), openGraph: { title: "📻 Neti Bala Siksha School Radio", description: `${TAGLINE} · Daily programmes in English, Hindi and Telugu.`, url: "/school-radio" }, twitter: { card: "summary_large_image" as const, title: "📻 Neti Bala Siksha School Radio", description: `${TAGLINE} · Daily programmes in English, Hindi and Telugu.` } };
export const dynamic = "force-dynamic";
/** Set to true to let only Control Center teachers tune, skip and test the radio (visitors then only get the power button). */
const RADIO_CONTROLS_ADMIN_ONLY = false;

function Table({ head, rows }: { head: string[]; rows: React.ReactNode[][] }) {
  return (
    <div className="grid-wrap"><table>
      <thead><tr>{head.map((h) => <th key={h}>{h}</th>)}</tr></thead>
      <tbody>{rows.map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j}>{j === 0 ? <b>{c}</b> : c}</td>)}</tr>)}</tbody>
    </table></div>
  );
}
const Links = ({ links }: { links: L[] }) => <p className="rep-btns">{links.map(([t, u]) => <a key={u} className="btn" href={u} target="_blank" rel="noreferrer">▶ {t}</a>)}</p>;

export default async function Page() {
  // Teacher-only sections are rendered only for a signed-in Control Center session.
  const admin = sessionValid(new Request("https://local/", { headers: { cookie: (await headers()).get("cookie") ?? "" } }));
  const date = todayIST();
  const [items, w] = await Promise.all([getRadioItems(), wordForDate(date).catch(() => null)]);
  const weekday = new Date(date + "T00:00:00Z").getUTCDay(); // 0 = Sunday
  const initial = weekday === 0 ? 0 : weekday - 1;
  const wordSay = w
    ? `Today's English word is ${w.word}. ${w.word}. It is spelt ${w.word.toUpperCase().split("").join(", ")}. It is ${/^[aeiou]/i.test(w.pos) ? "an" : "a"} ${w.pos.toLowerCase()}. It means: ${w.meaning.replace(/\.+$/, "")}.${w.synonyms.length ? ` Synonyms: ${w.synonyms.slice(0, 3).join(", ")}.` : ""}${w.sentences[0] ? ` Example: ${w.sentences[0]}` : ""} Once more: ${w.word}.`
    : "Open the Word of the Day page to learn today's word.";

  const days: DayPlan[] = WEEK.map((d) => {
    const p = PROGRAMME[d.day];
    const L = SLOT_LANG[d.day];
    const lang = (l: keyof typeof L) => ({ hello: HELLO[L[l]], lang: LANG_FLAG[L[l]] });
    return {
      day: d.day, theme: d.theme,
      slots: [
        { time: TIMETABLE[0][0], title: "Vande Mataram", duration: "5 min", content: "National song", open: true, say: "Please stand for our national song.", videos: VANDE_MATARAM },
        { time: TIMETABLE[1][0], title: "English Word of the Day", duration: "5 min", content: w ? `${w.word} – ${w.meaning}` : "Today’s word", say: wordSay, videos: [] },
        { time: TIMETABLE[2][0], title: "Morning Learning Hour", duration: "15 min", content: d.morning, say: `${d.morning}.`, videos: p.morning, ...lang("morning") },
        { time: TIMETABLE[3][0], title: "Lunch with Learning", duration: "45 min", content: `🙏 ${LUNCH_PRAYERS.map((x) => x.title).join(" · then ")} · then: ${d.lunch.replace(/^(Anna Prarthana|Food gratitude prayer|Food prayer|Prayer); /, "")}`, say: "Let us begin with our prayers before food.", videos: [...LUNCH_PRAYERS, ...p.lunch], ...lang("lunch") },
        { time: TIMETABLE[4][0], title: "Life Skills & Sports Hour", duration: "10 min", content: d.afternoon, say: `${d.afternoon}.`, videos: p.afternoon, ...lang("afternoon") },
        { time: TIMETABLE[5][0], title: "National Anthem", duration: "4 min", content: "National anthem", say: "Thank you for listening today. Please stand for our national anthem.", videos: JANA_GANA_MANA },
      ],
    };
  });

  const nav: [string, string][] = [["today", "▶ Today’s broadcast"], ["week", "Weekly plan"], ["stories", "Stories"], ["lunch", "Shlokas"], ["afternoon", "Life skills & sports"], ["resources", "Resources"], ["students", "Students"], ["listen", "Our recordings"], ["notes", "Teacher notes"], ["suggest", "Suggest"]];
  const shown = nav.filter(([id]) => admin || !["stories", "lunch", "afternoon", "resources", "students", "listen", "notes"].includes(id));
  return (
    <div className="main sec-main radio-page">
      <SiteHeader />
      <h1>📻 NETI BALA SIKSHA SCHOOL RADIO</h1>
      <p><b>{TAGLINE}</b></p>
      <p className="muted">{PURPOSE}</p>
      <p className="rep-btns">{shown.map(([id, t]) => <a key={id} className="btn" href={`#${id}`}>{t}</a>)}</p>

      <section id="today" className="panel">
        <h2>🎙️ Daily broadcast</h2>
        <p className="muted small">{admin || !RADIO_CONTROLS_ADMIN_ONLY ? <>Press <b>▶ Play now</b> to test any programme.</> : <>Press <b>⏻</b> on the radio: it plays each programme at its time (India time), Monday to Saturday.</>} {weekday === 0 && "Today is Sunday (no broadcast), so Monday’s plan is shown."}</p>
        <ScheduleTable days={days} initial={initial} admin={admin || !RADIO_CONTROLS_ADMIN_ONLY} />
        <p className="muted small">💡 {TIP}</p>
        <p className="muted small">📺 All programmes come from {CHANNELS.map(([n, u], i) => <span key={u}>{i ? " and " : ""}<a href={u} target="_blank" rel="noreferrer">{n}</a></span>)}, in English, Hindi and Telugu by turns.</p>
      </section>

      <section id="week" className="panel">
        <h2>🗓️ Weekly theme schedule</h2>
        <Table head={["Day", "Theme", "Main focus"]} rows={WEEK.map((d) => [d.day, d.theme, d.focus])} />
        <h3>Detailed weekly programme</h3>
        <Table head={["Day", "10:40–10:55 AM Morning", "12:15–1:00 PM Lunch", "2:30–2:40 PM Afternoon"]} rows={WEEK.map((d) => [d.day, d.morning, d.lunch, d.afternoon])} />
        <p className="muted small">Daily fixed programmes: Vande Mataram and Word of the Day in the morning; the National Anthem at the end of the school day.</p>
      </section>

      {admin && (
      <section id="stories" className="panel">
        <p className="muted small">🔒 Teachers only: the sections below are hidden from visitors (you are signed in to the Control Center).</p>
        <h2>📖 Story library</h2>
        {STORIES.map((s) => <div key={s.title}><p><b>{s.title}:</b> {s.episodes}</p><Links links={s.links} /></div>)}
        <p className="muted small">{STORY_NOTE}</p>
      </section>
      )}

      {admin && (
      <section id="lunch" className="panel">
        <h2>🍱 Lunch-time Anna Prarthana and shlokas</h2>
        <Table head={["Shloka / prayer", "Purpose", "Audio"]} rows={SHLOKAS.map(([n, p, u]) => [n, p, <a key={u} href={u} target="_blank" rel="noreferrer">Listen / search</a>])} />
        <h3>🙏 Prayers before food (every day at 12:15 PM)</h3>
        <Links links={LUNCH_PRAYERS.map((x) => [`${x.title} · ${x.channel}`, `https://www.youtube.com/shorts/${x.id}`] as L)} />
        <h3>Suggested lunch sequence</h3>
        <Table head={["Time", "Programme"]} rows={LUNCH_SEQUENCE} />
      </section>
      )}

      {admin && (
      <section id="afternoon" className="panel">
        <h2>🏃 Afternoon: behavioural talks and sports</h2>
        <p><b>Behavioural topics:</b> {BEHAVIOUR_TOPICS.join(" • ")}</p>
        <Links links={BEHAVIOUR_LINKS} />
        <p><b>Sports and motivation:</b> {SPORTS_TOPICS.join(" • ")}</p>
        <Links links={SPORTS_LINKS} />
      </section>
      )}

      {admin && (
      <section id="resources" className="panel">
        <h2>🔗 Official educational websites</h2>
        <Table head={["Resource", "Link", "Useful content"]} rows={OFFICIAL.map(([r, t, u, c]) => [r, <a key={u} href={u} target="_blank" rel="noreferrer">{t}</a>, c])} />
        <h3>YouTube collections</h3>
        <Table head={["Category", "Link"]} rows={COLLECTIONS.map(([c, t, u]) => [c, <a key={u} href={u} target="_blank" rel="noreferrer">{t}</a>])} />
      </section>
      )}

      {admin && (
      <section id="students" className="panel">
        <h2>🧑‍🎓 Student participation</h2>
        <Table head={["Day", "Student contribution"]} rows={WEEK.map((d) => [d.day, d.student])} />
        <p><b>Recurring features:</b> {RECURRING.join(" • ")}</p>
        <h3>Radio opening announcement</h3>
        <div className="radio-opening">{OPENING.map((l) => <p key={l}><b>{l}</b></p>)}</div>
        <ReadAloud text={OPENING.join(" ")} label="🔊 Play the opening announcement" />
      </section>
      )}

      {admin && (
      <section id="listen" className="panel">
        <h2>🎧 Our school recordings</h2>
        <RadioListen items={items} />
      </section>
      )}

      {admin && (
      <section id="notes" className="panel">
        <h2>🛠️ Teacher notes</h2>
        <h3>Radio committee</h3>
        <Table head={["Role", "Responsibility"]} rows={COMMITTEE} />
        <p className="muted">{ORGANISATION}</p>
        <ul>{SETUP_NOTES.map((s) => <li key={s}>{s}</li>)}</ul>
        <h3>Copyright and safe-use guidelines</h3>
        <ul>{COPYRIGHT.map((s) => <li key={s}>☑️ {s}</li>)}</ul>
        <p><a href={AUDIO_LIBRARY} target="_blank" rel="noreferrer">YouTube Audio Library / YouTube Studio</a></p>
      </section>
      )}

      <section id="suggest"><SuggestForm /></section>
      <Link className="btn" href="/">← Home</Link>
    </div>
  );
}
