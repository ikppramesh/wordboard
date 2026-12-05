import Link from "next/link";
import Contact from "@/components/Contact";
import Tabs from "@/components/Tabs";
import SiteHeader from "@/components/SiteHeader";
import ActivityCard from "@/components/ActivityCard";
import { AUTHOR, SITE_NAME_EN, todayIST } from "@/lib/dates";
import { youtubeId } from "@/lib/activities";
import { LEVELS } from "@/lib/levels";
import { monthOf, monthTitle, monthsBetween, sectionFor, TE_MONTHS } from "@/lib/magazine";
import type { NewsItem } from "@/lib/news";
import { START_DATE, getActivities, getIssueIntros, getNews, wordsInMonth } from "@/lib/store";

export const dynamic = "force-dynamic";
export const metadata = { title: "Educational Magazine · విద్యా వికాస పత్రిక" };

export default async function Magazine({ searchParams }: { searchParams: Promise<{ month?: string }> }) {
  const [news, activities, intros] = await Promise.all([getNews(), getActivities(), getIssueIntros()]);
  const shown = news.filter((n) => !n.hidden);
  const today = todayIST();

  // Every month that has something: magazine items, activities, words of the day, and this month.
  const months = [...new Set([...shown.map((n) => monthOf(n.date)), ...activities.map((a) => monthOf(a.date)), ...monthsBetween(START_DATE, today)])]
    .filter((m) => m <= monthOf(today))
    .sort()
    .reverse();
  const { month } = await searchParams;
  const current = month && months.includes(month) ? month : months[0];

  const acts = activities.filter((a) => monthOf(a.date) === current);
  const words = current ? await wordsInMonth(current) : [];
  const items = shown.filter((n) => monthOf(n.date) === current);
  const intro = (current && intros[current]) || { cover: "", intro: "" };
  const title = current ? monthTitle(current) : null;
  const issueNo = months.length - months.indexOf(current ?? "") || 1;

  // Items grouped by section, in the order they first appear (the manager sets that order).
  const sections = new Map<string, NewsItem[]>();
  for (const n of items) {
    const s = n.section || sectionFor(n.kind);
    if (!sections.has(s)) sections.set(s, []);
    sections.get(s)!.push(n);
  }

  return (
    <main className="main news-main">
      <SiteHeader />
      <Tabs active="news" />
      <article className="paper">
        <header className="masthead">
          <div className="mast-top">
            <span>Vol. 1 · Issue {issueNo}</span>
            <span>{title ? `${TE_MONTHS[Number(current!.slice(5, 7)) - 1]} ${current!.slice(0, 4)}` : ""}</span>
            <span>by {AUTHOR}</span>
          </div>
          <h1 className="mast-title">Educational Magazine</h1>
          <div className="mast-te">విద్యా వికాస పత్రిక</div>
          <div className="mast-sub">{SITE_NAME_EN} · {title?.en ?? ""}</div>
        </header>

        {months.length > 1 && (
          <nav className="issues" aria-label="Past issues">
            {months.map((m) => (
              <Link key={m} href={`/newsletter?month=${m}`} className={m === current ? "on" : ""}>{monthTitle(m).en}</Link>
            ))}
          </nav>
        )}

        {!current ? (
          <p className="muted">No issue yet.</p>
        ) : (
          <>
            {intro.cover && <h2 className="mag-cover">{intro.cover}</h2>}
            {intro.intro && <p className="mag-intro">{intro.intro}</p>}

            {acts.length > 0 && (
              <section className="mag-sec">
                <h3 className="mag-sec-h">Children Activities <span className="te">పిల్లల కార్యకలాపాలు</span></h3>
                <div className="act-grid">
                  {acts.map((a) => <ActivityCard key={a.id} item={a} />)}
                </div>
              </section>
            )}

            {words.length > 0 && (
              <section className="mag-sec">
                <h3 className="mag-sec-h">Words this month <span className="te">ఈ నెల పదాలు</span></h3>
                <ul className="mag-words">
                  {words.map(({ w, date, day }) => (
                    <li key={date}>
                      <Link href={`/day/${date}`}>
                        <b>{w.word}</b>
                        <span className={`level-badge inline ${LEVELS[w.level].cls}`}>L{w.level} · {LEVELS[w.level].en}</span>
                        <span className="mag-word-m">{w.meaning}</span>
                        <span className="mag-word-t te">{w.telugu}</span>
                        <small>Day {day}</small>
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {[...sections.entries()].map(([s, list]) => (
              <section className="mag-sec" key={s}>
                <h3 className="mag-sec-h">{s}</h3>
                <div className="columns">
                  {list.map((n) => <Story key={n.id} item={n} />)}
                </div>
              </section>
            ))}

            {!acts.length && !words.length && !items.length && (
              <p className="muted">Nothing in this issue yet.</p>
            )}
          </>
        )}

        <footer className="paper-foot">
          <span>Have news for the next issue? Write to us:</span>
          <Contact compact />
        </footer>
      </article>
    </main>
  );
}

function Story({ item }: { item: NewsItem }) {
  const yt = item.link ? youtubeId(item.link) : null;
  const day = new Date(item.date + "T00:00:00Z").toLocaleDateString("en-IN", { day: "numeric", month: "short", timeZone: "UTC" });
  return (
    <section className="story">
      <div className="story-meta">{item.emoji} {item.kind.toUpperCase()} · {day}</div>
      <h2>{item.title}</h2>
      {item.titleTe && <h3 className="te">{item.titleTe}</h3>}
      {item.image && <img className="story-img" src={item.image} alt="" loading="lazy" />}
      {yt && (
        <div className="embed">
          <iframe src={`https://www.youtube-nocookie.com/embed/${yt}`} title={item.title} loading="lazy" allowFullScreen
            allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture" />
        </div>
      )}
      {item.summary && <p>{item.summary}</p>}
      {item.link && !yt && <a className="story-link" href={item.link} target="_blank" rel="noreferrer">{item.linkLabel || "Open the link"} ↗</a>}
    </section>
  );
}
