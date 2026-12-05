import Link from "next/link";
import Contact from "@/components/Contact";
import SiteHeader from "@/components/SiteHeader";
import TodayFlyer from "@/components/TodayFlyer";
import Chatbot from "@/components/Chatbot";
import { platformOf } from "@/lib/activities";
import { todayIST } from "@/lib/dates";
import { LEVELS } from "@/lib/levels";
import { getActivities, wordForDate } from "@/lib/store";

export const dynamic = "force-dynamic";

/** Home page: three tiles — today's word, language activities, and the educational magazine (coming soon). */
export default async function Home() {
  const today = todayIST();
  const [w, activities] = await Promise.all([wordForDate(today), getActivities()]);
  const latest = activities[0];
  const latestPlatform = latest && platformOf(latest.link);

  return (
    <main className="main home-main">
      <SiteHeader />
      <h1 className="sr-only">Neti Bala Siksha · నేటి బాల శిక్ష</h1>

      <section className="home-tiles" aria-label="Sections">
        <article className="home-tile t-word">
          <div className="ht-head">
            <span className="ht-ico" aria-hidden>📘</span>
            <div>
              <h2>English Word of the Day</h2>
              <div className="ht-te">రోజుకో పదం</div>
            </div>
          </div>
          {w ? (
            <>
              <p className="ht-main">
                Today: <b className="ht-word">{w.word}</b>{" "}
                <span className={`level-badge inline ${LEVELS[w.level].cls}`}>L{w.level} · {LEVELS[w.level].en}</span>
              </p>
              <p className="ht-desc">{w.meaning}</p>
              <div className="ht-actions">
                <Link className="btn primary" href={`/day/${today}`}>Open today’s word ▶</Link>
              </div>
              <TodayFlyer w={w} />
            </>
          ) : (
            <p className="ht-desc">Today’s word will appear soon.</p>
          )}
        </article>

        <article className="home-tile t-act">
          <div className="ht-head">
            <span className="ht-ico" aria-hidden>🎨</span>
            <div>
              <h2>Language Activities</h2>
              <div className="ht-te">భాషా కార్యకలాపాలు</div>
            </div>
          </div>
          <p className="ht-desc">Activities from our Instagram and YouTube for learning English in class and at home. Each card links to the original post.</p>
          {latest && latestPlatform && (
            <a className="ht-latest" href={latest.link} target="_blank" rel="noreferrer">
              <span className={`act-badge ${latestPlatform.key}`}>{latestPlatform.icon} {latestPlatform.name}</span>
              <b>{latest.title}</b> <span aria-hidden>↗</span>
            </a>
          )}
          <div className="ht-actions">
            <Link className="btn primary" href="/activities">All activities ▶</Link>
          </div>
        </article>

        <article className="home-tile t-news">
          <span className="soon-ribbon">త్వరలో · Coming soon</span>
          <div className="ht-head">
            <span className="ht-ico" aria-hidden>📰</span>
            <div>
              <h2>నేటి బాల శిక్ష – విద్యా వికాస మాస పత్రిక</h2>
              <div className="ht-te">Educational Magazine</div>
            </div>
          </div>
          <p className="ht-desc">Our educational magazine with stories, reels and events from the Neti Bala Siksha family.</p>
          <div className="ht-actions">
            <Link className="btn" href="/newsletter">Preview the magazine ▶</Link>
          </div>
        </article>
      </section>

      <Link className="ai-banner" href="/ai-knowledge">
        <span aria-hidden>🧠</span>
        <span><b>AI Knowledge Center</b> <span className="te">AI నాలెడ్జ్ సెంటర్</span> — how this site was built, AI for teachers and AI tools</span>
        <span aria-hidden>→</span>
      </Link>

      <footer className="paper-foot">
        <span>Questions or ideas? Write to us:</span>
        <Contact compact />
      </footer>
      <Chatbot />
    </main>
  );
}
