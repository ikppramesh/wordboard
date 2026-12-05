import { prettyDate } from "@/lib/dates";
import { platformOf, youtubeId, type Activity } from "@/lib/activities";

/** One Children Activity: a YouTube video plays inside the card; other links open in a new tab. */
export default function ActivityCard({ item }: { item: Activity }) {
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
