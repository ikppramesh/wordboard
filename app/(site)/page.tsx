import Link from "next/link";
import type { Metadata } from "next";
import Contact from "@/components/Contact";
import SiteHeader from "@/components/SiteHeader";
import TodayFlyer from "@/components/TodayFlyer";
import ChatbotLoader from "@/components/ChatbotLoader";
import NextWord from "@/components/NextWord";
import CallLink from "@/components/CallLink";
import { platformOf } from "@/lib/activities";
import { LEVELS } from "@/lib/levels";
import { courseToday, getActivities, wordsForDate } from "@/lib/store";
import { pageAlternates } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: { absolute: "English Word of the Day in Telugu | Neti Bala Siksha" },
  alternates: pageAlternates("/"),
};

/** Home page: three tiles — today's word, children activities, and the Educational Magazine. */
export default async function Home() {
  const today = courseToday();
  const [words, activities] = await Promise.all([wordsForDate(today), getActivities()]);
  const anyWord = words[1] ?? words[2] ?? words[3];
  const latest = activities[0];
  const latestPlatform = latest && platformOf(latest.link);

  return (
    <div className="main home-main">
      <SiteHeader />
      <h1 className="sr-only">Neti Bala Siksha · నేటి బాల శిక్ష</h1>

      <section className="home-tiles" aria-label="Sections">
        <article className="home-tile t-word">
          <div className="ht-head">
            <span className="ht-ico" aria-hidden>📘</span>
            <div>
              <h2>English Word of the Day</h2>
              <div className="ht-te">నేటి ఆంగ్ల పదం</div>
            </div>
          </div>
          {anyWord ? (
            <>
              <ul className="ht-levels" aria-label="Today’s words">
                {([1, 2, 3] as const).map((lv) => words[lv] && (
                  <li key={lv}>
                    <span className={`level-badge inline ${LEVELS[lv].cls}`}>L{lv} · {LEVELS[lv].en}</span>{" "}
                    <b className="ht-word">{words[lv]!.word}</b>
                  </li>
                ))}
              </ul>
              <p className="ht-desc"><NextWord /></p>
              <div className="ht-actions">
                <Link className="btn primary" href="/day/today">Open today’s word ▶</Link>
              </div>
              <TodayFlyer words={words} />
            </>
          ) : (
            <p className="ht-desc">Today’s word will appear soon.</p>
          )}
        </article>

        <article className="home-tile t-act">
          <div className="ht-head">
            <span className="ht-ico" aria-hidden>🎨</span>
            <div>
              <h2>Children Activities</h2>
              <div className="ht-te">పిల్లల కార్యకలాపాలు</div>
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

        <Link href="/newsletter" className="home-tile t-news home-tile-link" aria-label="Educational Magazine: open the magazine">
          <div className="ht-head">
            <span className="ht-ico" aria-hidden>📰</span>
            <div>
              <h2>Educational Magazine</h2>
              <div className="ht-te">విద్యా వికాస పత్రిక</div>
            </div>
          </div>
          <p className="ht-desc">Our educational magazine with stories, reels and events from the Neti Bala Siksha family.</p>
          <span className="ht-actions"><span className="btn primary">Open the magazine ▶</span></span>
        </Link>
      </section>

      <Link className="ai-banner" href="/ai-knowledge">
        <span aria-hidden>🧠</span>
        <span>
          <b>AI Knowledge Center</b>
          <span className="ht-te ai-te">AI జ్ఞాన కేంద్రం</span>
          <small>How this site was built, AI for teachers and AI tools</small>
        </span>
        <span aria-hidden>→</span>
      </Link>

      <footer className="paper-foot">
        <CallLink />
        <span>Questions or ideas? Write to us:</span>
        <Contact compact />
      </footer>
      <ChatbotLoader />
    </div>
  );
}
