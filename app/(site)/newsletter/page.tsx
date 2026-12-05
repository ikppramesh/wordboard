import Link from "next/link";
import Contact from "@/components/Contact";
import Tabs from "@/components/Tabs";
import SiteHeader from "@/components/SiteHeader";
import PrintIssue from "@/components/PrintIssue";
import { AUTHOR, SITE_NAME_EN } from "@/lib/dates";
import { platformOf, youtubeId, type Activity } from "@/lib/activities";
import { LEVELS } from "@/lib/levels";
import { monthOf, monthTitle, monthsBetween, sectionFor, TE_MONTHS } from "@/lib/magazine";
import type { NewsItem } from "@/lib/news";
import { START_DATE, courseToday, getActivities, getIssueIntros, getNews, wordsInMonth } from "@/lib/store";

export const dynamic = "force-dynamic";
export const metadata = { title: "Educational Magazine · విద్యా వికాస పత్రిక" };

const shortDate = (d: string) => new Date(d + "T00:00:00Z").toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
/** "Children Activities · పిల్లల కార్యకలాపాలు" -> English and Telugu parts */
const splitSection = (s: string) => { const [en, te] = s.split(" · "); return { en, te }; };

export default async function Magazine({ searchParams }: { searchParams: Promise<{ month?: string }> }) {
  const [news, activities, intros] = await Promise.all([getNews(), getActivities(), getIssueIntros()]);
  const shown = news.filter((n) => !n.hidden);
  const today = courseToday();

  // Every month with something in it, newest first: the issues of the archive.
  const months = [...new Set([...shown.map((n) => monthOf(n.date)), ...activities.map((a) => monthOf(a.date)), ...monthsBetween(START_DATE, today)])]
    .filter((m) => m <= monthOf(today))
    .sort()
    .reverse();
  const { month } = await searchParams;
  const current = month && months.includes(month) ? month : months[0];
  const issueNo = current ? months.length - months.indexOf(current) : 1;

  const acts = activities.filter((a) => monthOf(a.date) === current);
  const words = current ? await wordsInMonth(current) : [];
  const items = shown.filter((n) => monthOf(n.date) === current);
  const intro = (current && intros[current]) || { cover: "", intro: "" };
  const title = current ? monthTitle(current) : null;

  // The lead story: the pinned item, else the first item of the issue, else the first activity.
  const leadNews = items.find((n) => n.pinned) ?? items[0] ?? null;
  const leadAct = !leadNews ? acts[0] ?? null : null;
  const restNews = items.filter((n) => n !== leadNews);
  const restActs = acts.filter((a) => a !== leadAct);

  // Other items grouped by section, in the order the manager set.
  const sections = new Map<string, NewsItem[]>();
  for (const n of restNews) {
    const s = n.section || sectionFor(n.kind);
    if (!sections.has(s)) sections.set(s, []);
    sections.get(s)!.push(n);
  }

  return (
    <div className="main np-wrap">
      <SiteHeader />
      <Tabs active="news" />
      <article className="np">
        <header className="np-mast">
          <div className="np-topline">
            <span>Vol. 1 · Issue {issueNo}</span>
            <span>{title ? `${TE_MONTHS[Number(current!.slice(5, 7)) - 1]} ${current!.slice(0, 4)}` : ""}</span>
            <span>by {AUTHOR}</span>
          </div>
          <h1 className="np-title">
            <span className="np-te te">విద్యా వికాస పత్రిక</span>
            <span className="np-en">Educational Magazine</span>
          </h1>
          <div className="np-dateline">
            <span>{title?.en ?? ""}</span>
            <span className="np-dot">·</span>
            <span>{SITE_NAME_EN}</span>
          </div>
          <div className="np-rule-double" />
          <div className="np-tools no-print">
            <PrintIssue />
          </div>
          {months.length > 1 && (
            <nav className="np-archive no-print" aria-label="Back issues">
              <span className="np-archive-h">Back issues · గత సంచికలు</span>
              {months.map((m) => (
                <Link key={m} href={`/newsletter?month=${m}`} className={m === current ? "on" : ""}>{monthTitle(m).en}</Link>
              ))}
            </nav>
          )}
        </header>

        {!current ? (
          <p className="np-empty">No issue yet.</p>
        ) : (
          <>
            {intro.cover && <h2 className="np-cover">{intro.cover}</h2>}
            {intro.intro && <p className="np-deck">{intro.intro}</p>}

            {(leadNews || leadAct) && (
              <section className="np-lead">
                {leadNews ? <LeadNews item={leadNews} /> : <LeadActivity item={leadAct!} />}
              </section>
            )}

            {restActs.length > 0 && (
              <section className="np-sec">
                <SectionHead label="Children Activities · పిల్లల కార్యకలాపాలు" />
                <div className="np-grid">
                  {restActs.map((a) => <ActivityArticle key={a.id} item={a} />)}
                </div>
              </section>
            )}

            {words.length > 0 && (
              <section className="np-sec">
                <SectionHead label="Words of the Month · ఈ నెల పదాలు" />
                <div className="np-grid">
                  {words.flatMap(({ date, day, words: byLevel }) =>
                    ([1, 2, 3] as const).map((lv) => {
                      const w = byLevel[lv];
                      if (!w) return null;
                      return (
                        <article key={`${date}-${lv}`} className="np-art np-word">
                          <div className="np-by">Day {day} · {shortDate(date)}</div>
                          <h3 className="np-head np-head-word">{w.word}</h3>
                          <span className={`level-badge inline ${LEVELS[lv].cls}`}>L{lv} · {LEVELS[lv].en}</span>
                          <p className="np-body">{w.meaning}</p>
                          <div className="np-te te">{w.telugu}</div>
                          <Link className="np-more" href={`/day/${date}`}>Read more ↗</Link>
                        </article>
                      );
                    }),
                  )}
                </div>
              </section>
            )}

            {[...sections.entries()].map(([s, list]) => (
              <section className="np-sec" key={s}>
                <SectionHead label={s} />
                <div className="np-grid">
                  {list.map((n) => <NewsArticle key={n.id} item={n} />)}
                </div>
              </section>
            ))}

            {!leadNews && !leadAct && !words.length && <p className="np-empty">Nothing in this issue yet.</p>}
          </>
        )}

        <footer className="np-foot">
          <span>Have news for the next issue? Write to us:</span>
          <Contact compact />
        </footer>
      </article>
    </div>
  );
}

function SectionHead({ label }: { label: string }) {
  const { en, te } = splitSection(label);
  return (
    <h2 className="np-sec-h">
      <span className="np-sec-en">{en}</span>
      {te && <span className="np-sec-te te">{te}</span>}
    </h2>
  );
}

/** Picture for an article: the image if one is set, the YouTube preview, or the platform's icon. */
function Thumb({ image, link, kind }: { image?: string; link?: string; kind?: string }) {
  if (image) return <div className="np-thumb"><img src={image} alt="" loading="lazy" /></div>;
  const yt = link ? youtubeId(link) : null;
  if (yt) return <div className="np-thumb"><img src={`https://i.ytimg.com/vi/${yt}/hqdefault.jpg`} alt="" loading="lazy" /></div>;
  const p = link ? platformOf(link) : null;
  return (
    <div className={`np-thumb np-icon ${p?.key ?? "plain"}`} aria-hidden>
      <span>{p?.icon ?? kind ?? "📰"}</span>
      {p && <small>{p.name}</small>}
    </div>
  );
}

function NewsArticle({ item }: { item: NewsItem }) {
  const yt = item.link ? youtubeId(item.link) : null;
  return (
    <article className="np-art">
      <Thumb image={item.image} link={item.link} kind={item.emoji} />
      <h3 className="np-head">{item.title}</h3>
      {item.titleTe && <div className="np-head-te te">{item.titleTe}</div>}
      <div className="np-by">{item.emoji} {item.kind} · {shortDate(item.date)}</div>
      {item.summary && <p className="np-body">{item.summary}</p>}
      {item.link && <a className="np-more" href={item.link} target="_blank" rel="noreferrer">{yt ? "Watch" : item.linkLabel || "Read more"} ↗</a>}
    </article>
  );
}

function ActivityArticle({ item }: { item: Activity }) {
  const p = platformOf(item.link);
  const yt = youtubeId(item.link);
  return (
    <article className="np-art">
      <Thumb link={item.link} />
      <h3 className="np-head">{item.title}</h3>
      <div className="np-by">Children Activities · {p.name} · {shortDate(item.date)}</div>
      {item.summary && <p className="np-body">{item.summary}</p>}
      <a className="np-more" href={item.link} target="_blank" rel="noreferrer">{yt ? "Watch" : "Read more"} ↗</a>
    </article>
  );
}

function LeadNews({ item }: { item: NewsItem }) {
  const yt = item.link ? youtubeId(item.link) : null;
  return (
    <div className="np-lead-grid">
      <div className="np-lead-media">
        {yt ? (
          <div className="embed">
            <iframe src={`https://www.youtube-nocookie.com/embed/${yt}`} title={item.title} loading="lazy" allowFullScreen
              allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture" />
          </div>
        ) : (
          <Thumb image={item.image} link={item.link} kind={item.emoji} />
        )}
      </div>
      <div className="np-lead-text">
        <div className="np-kicker">Lead story · {item.kind} · {shortDate(item.date)}</div>
        <h2 className="np-lead-head">{item.title}</h2>
        {item.titleTe && <div className="np-head-te te">{item.titleTe}</div>}
        {item.summary && <p className="np-lead-body">{item.summary}</p>}
        {item.link && <a className="np-more" href={item.link} target="_blank" rel="noreferrer">{yt ? "Watch the video" : item.linkLabel || "Read more"} ↗</a>}
      </div>
    </div>
  );
}

function LeadActivity({ item }: { item: Activity }) {
  const p = platformOf(item.link);
  const yt = youtubeId(item.link);
  return (
    <div className="np-lead-grid">
      <div className="np-lead-media">
        {yt ? (
          <div className="embed">
            <iframe src={`https://www.youtube-nocookie.com/embed/${yt}`} title={item.title} loading="lazy" allowFullScreen
              allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture" />
          </div>
        ) : (
          <Thumb link={item.link} />
        )}
      </div>
      <div className="np-lead-text">
        <div className="np-kicker">Lead story · Children Activities · {p.name} · {shortDate(item.date)}</div>
        <h2 className="np-lead-head">{item.title}</h2>
        {item.summary && <p className="np-lead-body">{item.summary}</p>}
        <a className="np-more" href={item.link} target="_blank" rel="noreferrer">{yt ? "Watch the video" : "Read more"} ↗</a>
      </div>
    </div>
  );
}
