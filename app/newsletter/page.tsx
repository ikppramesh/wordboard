import Link from "next/link";
import Contact from "@/components/Contact";
import Tabs from "@/components/Tabs";
import SiteHeader from "@/components/SiteHeader";
import { AUTHOR, SITE_NAME_EN, SITE_NAME_TE, SITE_SUBTITLE } from "@/lib/dates";
import type { NewsItem } from "@/lib/news";
import { getNews } from "@/lib/store";

export const dynamic = "force-dynamic";
export const metadata = { title: "Newsletter · మాస పత్రిక" };

const TE_MONTHS = ["జనవరి", "ఫిబ్రవరి", "మార్చి", "ఏప్రిల్", "మే", "జూన్", "జూలై", "ఆగస్టు", "సెప్టెంబర్", "అక్టోబర్", "నవంబర్", "డిసెంబర్"];
const monthName = (ym: string) => new Date(ym + "-01T00:00:00Z").toLocaleDateString("en-IN", { month: "long", year: "numeric", timeZone: "UTC" });
const day = (d: string) => new Date(d + "T00:00:00Z").toLocaleDateString("en-IN", { day: "numeric", month: "short", timeZone: "UTC" });

export default async function Newsletter({ searchParams }: { searchParams: Promise<{ month?: string }> }) {
  const items = await getNews();
  const months = [...new Set(items.map((i) => i.date.slice(0, 7)))];
  const { month } = await searchParams;
  const current = month && months.includes(month) ? month : months[0];
  const issue = items.filter((i) => i.date.startsWith(current || ""));
  const [lead, ...rest] = issue;
  const issueNo = months.length - months.indexOf(current) || 1;

  return (
    <main className="main news-main">
      <SiteHeader />
      <Tabs active="news" />
      <article className="paper">
        <header className="masthead">
          <div className="mast-top">
            <span>Vol. 1 · Issue {issueNo}</span>
            <span>{current ? `${TE_MONTHS[Number(current.slice(5, 7)) - 1]} ${current.slice(0, 4)}` : ""}</span>
            <span>by {AUTHOR}</span>
          </div>
          <h1 className="mast-title"><span className="te">{SITE_NAME_TE}</span></h1>
          <div className="mast-sub"><span className="te">{SITE_SUBTITLE}</span> · {SITE_NAME_EN} Monthly · {current ? monthName(current) : ""}</div>
        </header>

        {months.length > 1 && (
          <nav className="issues">
            {months.map((m) => (
              <Link key={m} href={`/newsletter?month=${m}`} className={m === current ? "on" : ""}>{monthName(m)}</Link>
            ))}
          </nav>
        )}

        {!lead ? (
          <p className="muted">No stories yet for this month.</p>
        ) : (
          <>
            <Story item={lead} lead />
            <div className="columns">{rest.map((i) => <Story key={i.id} item={i} />)}</div>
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

function Story({ item, lead = false }: { item: NewsItem; lead?: boolean }) {
  return (
    <section className={`story ${lead ? "lead" : ""}`}>
      <div className="story-meta">{item.emoji} {item.kind.toUpperCase()} · {day(item.date)}</div>
      <h2>{item.title}</h2>
      {item.titleTe && <h3 className="te">{item.titleTe}</h3>}
      <p>{item.summary}</p>
      {item.link && <a className="story-link" href={item.link} target="_blank" rel="noreferrer">{item.linkLabel || (item.kind === "reel" ? "▶ Watch the reel" : "Read more")} ↗</a>}
    </section>
  );
}
