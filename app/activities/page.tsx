import Contact from "@/components/Contact";
import Tabs from "@/components/Tabs";
import SiteHeader from "@/components/SiteHeader";
import { prettyDate } from "@/lib/dates";
import { platformOf, youtubeId, type Activity } from "@/lib/activities";
import { getActivities } from "@/lib/store";

export const dynamic = "force-dynamic";
export const metadata = { title: "Children Activities · పిల్లల కార్యకలాపాలు" };

export default async function Activities() {
  const items = await getActivities();

  return (
    <main className="main act-main">
      <SiteHeader />
      <Tabs active="activities" />
      <h1 className="act-title"><span className="a">Children</span> <span className="b">Activities</span> <span className="te">పిల్లల కార్యకలాపాలు</span></h1>
      <p className="muted small act-intro">Activities from our Instagram and YouTube, for learning English at home and in class. Tap a card to open it.</p>

      {items.length ? (
        <div className="act-grid">
          {items.map((it) => <ActivityCard key={it.id} item={it} />)}
        </div>
      ) : (
        <p className="muted">No activities posted yet. Check back soon.</p>
      )}

      <footer className="paper-foot">
        <span>Have an activity to share? Write to us:</span>
        <Contact compact />
      </footer>
    </main>
  );
}

function ActivityCard({ item }: { item: Activity }) {
  const p = platformOf(item.link);
  const yt = youtubeId(item.link);
  return (
    <article className={`act-card ${p.key}`}>
      {yt && (
        <div className="embed">
          <iframe src={`https://www.youtube-nocookie.com/embed/${yt}`} title={item.title} loading="lazy" allowFullScreen
            allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture" />
        </div>
      )}
      <div className="act-meta">
        <span className={`act-badge ${p.key}`}>{p.icon} {p.name}</span>
        <span className="act-date">{prettyDate(item.date, { day: "numeric", month: "short", year: "numeric" })}</span>
      </div>
      <h2>{item.title}</h2>
      {item.summary && <p>{item.summary}</p>}
      <a className="act-link" href={item.link} target="_blank" rel="noreferrer">Open on {p.name} ↗</a>
    </article>
  );
}
