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
import { courseToday, getActivities, getReviews, wordsForDate } from "@/lib/store";
import MadeBy from "@/components/MadeBy";
import Reviews from "@/components/Reviews";
import { pageAlternates } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: { absolute: "English Word of the Day in Telugu | Neti Bala Siksha" },
  alternates: pageAlternates("/"),
};

const FAQ = [
  {
    q: "What is Neti Bala Siksha?",
    a: "A website that teaches students one new English word every day, with its Telugu meaning, pronunciation, synonyms, antonyms, example sentences and a quiz.",
  },
  {
    q: "When does a new word appear?",
    a: "A new word appears at 6:00 AM India time every day. Day 1 started on 5 December 2026, and every past day stays in the left menu so a student who was absent can learn it.",
  },
  {
    q: "How can a teacher use it in class?",
    a: "Teacher-led mode reveals one section at a time with the Space or → key, in a full-screen smart-board view. The teacher dashboard creates classes, shares a class code and shows who learned each day and their quiz scores.",
  },
  {
    q: "Can students learn on their own?",
    a: "Yes. Student-led mode has a quiz, a \"Say it\" pronunciation check, streaks and a downloadable share card.",
  },
  {
    q: "Does it work on a phone?",
    a: "Yes. It works on phones, tablets and desktops, and can be added to the home screen. An Android app can be downloaded from the site.",
  },
];

/** Home page: three tiles — today's word, children activities, and the Educational Magazine. */
export default async function Home() {
  const today = courseToday();
  const [words, activities, reviews] = await Promise.all([wordsForDate(today), getActivities(), getReviews().catch(() => [])]);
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

      <section className="home-tiles more" aria-label="More sections">
        <Link href="/join" className="home-tile t-join home-tile-link">
          <div className="ht-head">
            <span className="ht-ico" aria-hidden>🏫</span>
            <div>
              <h2>Join your class</h2>
              <div className="ht-te">మీ తరగతిలో చేరండి</div>
            </div>
          </div>
          <p className="ht-desc">Enter your name, choose your class and start the activities.</p>
          <span className="ht-actions"><span className="btn primary">Join ▶</span></span>
        </Link>
        <Link href="/spell-bee" className="home-tile t-bee home-tile-link">
          <div className="ht-head">
            <span className="ht-ico" aria-hidden>🐝</span>
            <div>
              <h2>Spell Bee</h2>
              <div className="ht-te">స్పెల్ బీ</div>
            </div>
          </div>
          <p className="ht-desc">Study material for grades 6 to 10.</p>
          <span className="ht-actions"><span className="btn primary">Practise ▶</span></span>
        </Link>
        <Link href="/school-radio" className="home-tile t-radio home-tile-link">
          <div className="ht-head">
            <span className="ht-ico" aria-hidden>📻</span>
            <div>
              <h2>School Radio</h2>
              <div className="ht-te">పాఠశాల రేడియో</div>
            </div>
          </div>
          <p className="ht-desc">Listen • Learn • Think • Grow: daily programmes, stories and shlokas.</p>
          <span className="ht-actions"><span className="btn primary">Listen ▶</span></span>
        </Link>
        <Link href="/library" className="home-tile t-lib home-tile-link">
          <div className="ht-head">
            <span className="ht-ico" aria-hidden>📚</span>
            <div>
              <h2>Library</h2>
              <div className="ht-te">గ్రంథాలయం</div>
            </div>
          </div>
          <p className="ht-desc">Pick a book from the shelf and read it.</p>
          <span className="ht-actions"><span className="btn primary">Visit ▶</span></span>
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

      <Reviews initial={reviews} />

      <section className="home-faq" aria-labelledby="faq-title">
        <h2 id="faq-title">Frequently asked questions</h2>
        {FAQ.map((item) => (
          <div key={item.q}>
            <h3>{item.q}</h3>
            <p>{item.a}</p>
          </div>
        ))}
      </section>
      <script
        type="application/ld+json"
        // Escaping "<" keeps the constant text from closing the script tag early.
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: FAQ.map((item) => ({
              "@type": "Question",
              name: item.q,
              acceptedAnswer: { "@type": "Answer", text: item.a },
            })),
          }).replace(/</g, "\\u003c"),
        }}
      />

      <footer className="paper-foot">
        <CallLink />
        <span>Questions or ideas? Write to us:</span>
        <Contact compact />
        <MadeBy />
      </footer>
      <ChatbotLoader />
    </div>
  );
}
