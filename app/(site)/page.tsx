import Link from "next/link";
import type { Metadata } from "next";
import Contact from "@/components/Contact";
import SiteHeader from "@/components/SiteHeader";
import TodayFlyer from "@/components/TodayFlyer";
import { PanelLink } from "@/components/PanelBoard";
import ShareWhatsApp from "@/components/ShareWhatsApp";
import ChatbotLoader from "@/components/ChatbotLoader";
import NextWord from "@/components/NextWord";
import CallLink from "@/components/CallLink";
import { LEVELS } from "@/lib/levels";
import { courseToday, getReviews, wordsForDate } from "@/lib/store";
import MadeBy from "@/components/MadeBy";
import Reviews from "@/components/Reviews";
import { pageAlternates, wordPreview } from "@/lib/seo";
import HistoryTicker from "@/components/HistoryTicker";
import { todayHighlights } from "@/lib/history";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const today = courseToday();
  const words = Object.values(await wordsForDate(today)).filter((w) => !!w);
  return {
    title: { absolute: "English Word of the Day in Telugu | Neti Bala Siksha" },
    alternates: pageAlternates("/"),
    ...(words.length ? wordPreview("/", today, words) : {}),
  };
}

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
    a: "Teacher-led mode reveals one section at a time with the Space or → key. The Classroom panel view fills an interactive flat panel or smart board: tap a card to reveal it, with no scrolling. The teacher dashboard creates classes, shares a class code and shows who learned each day and their quiz scores.",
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

/** Home page: today's word as the hero, then six section tiles. */
export default async function Home() {
  const today = courseToday();
  const [words, reviews, history] = await Promise.all([wordsForDate(today), getReviews().catch(() => []), todayHighlights()]);
  const anyWord = words[1] ?? words[2] ?? words[3];

  return (
    <div className="main home-main">
      <SiteHeader />
      <h1 className="sr-only">Neti Bala Siksha · నేటి బాల శిక్ష</h1>

      <HistoryTicker label={history.label} items={history.items} />

      <section className="home-hero" aria-label="English Word of the Day">
        <div className="hero-head">
          <span className="hero-ico" aria-hidden>🌟</span>
          <div>
            <h2>English Word of the Day</h2>
            <div className="ht-te">నేటి ఆంగ్ల పదం</div>
          </div>
        </div>
        {anyWord ? (
          <>
            <ul className="hero-words" aria-label="Today’s words">
              {([1, 2, 3] as const).map((lv) => words[lv] && (
                <li key={lv} className={`hw hw-${lv}`}>
                  <span className={`level-badge inline ${LEVELS[lv].cls}`}>L{lv} · {LEVELS[lv].en}</span>
                  <b className="hw-word">{words[lv]!.word}</b>
                </li>
              ))}
            </ul>
            <div className="hero-foot">
              <Link className="btn primary hero-go" href="/day/today">Open today’s word ▶</Link>
              <PanelLink date={today} className="btn panel-link" />
              <ShareWhatsApp date={today} words={([1, 2, 3] as const).flatMap((l) => words[l]?.word ?? [])} />
              <span className="ht-desc"><NextWord /></span>
            </div>
            <TodayFlyer words={words} />
          </>
        ) : (
          <p className="ht-desc">Today’s word will appear soon.</p>
        )}
      </section>

      <section className="home-tiles kid-grid" aria-label="Sections">
        <Link href="/join" className="home-tile t-join home-tile-link kid-tile">
          <img className="kt-ico kt-anim" src="/anim/join.webp" alt="Join your class icon" width={112} height={112} />
          <h2>Join your class</h2>
          <div className="ht-te">మీ తరగతిలో చేరండి</div>
          <p className="ht-desc">Enter your name and class.</p>
          <span className="btn primary">Join ▶</span>
        </Link>
        <Link href="/spell-bee" className="home-tile t-bee home-tile-link kid-tile">
          <img className="kt-ico kt-anim" src="/anim/bee.webp" alt="Spell Bee icon" width={112} height={112} />
          <h2>Spell Bee</h2>
          <div className="ht-te">స్పెల్ బీ</div>
          <p className="ht-desc">Grades 6 to 10 and Junior Inter.</p>
          <span className="btn primary">Practise ▶</span>
        </Link>
        <Link href="/activities" className="home-tile t-act home-tile-link kid-tile">
          <img className="kt-ico kt-anim" src="/anim/activities.webp" alt="Activities icon" width={112} height={112} />
          <h2>Activities</h2>
          <div className="ht-te">పిల్లల కార్యకలాపాలు</div>
          <p className="ht-desc">Fun ways to learn English.</p>
          <span className="btn primary">Play ▶</span>
        </Link>
        <Link href="/newsletter" className="home-tile t-news home-tile-link kid-tile">
          <img className="kt-ico kt-anim" src="/anim/magazine.webp" alt="Magazine icon" width={112} height={112} />
          <h2>Magazine</h2>
          <div className="ht-te">విద్యా వికాస పత్రిక</div>
          <p className="ht-desc">Stories, reels and events.</p>
          <span className="btn primary">Read ▶</span>
        </Link>
        <Link href="/school-radio" className="home-tile t-radio home-tile-link kid-tile">
          <img className="kt-ico kt-anim" src="/anim/radio.webp" alt="School Radio icon" width={112} height={112} />
          <h2>School Radio</h2>
          <div className="ht-te">పాఠశాల రేడియో</div>
          <p className="ht-desc">Listen • Learn • Grow.</p>
          <span className="btn primary">Listen ▶</span>
        </Link>
        <Link href="/library" className="home-tile t-lib home-tile-link kid-tile">
          <img className="kt-ico kt-anim" src="/anim/library.webp" alt="Library icon" width={112} height={112} />
          <h2>Library</h2>
          <div className="ht-te">గ్రంథాలయం</div>
          <p className="ht-desc">Pick a book and read.</p>
          <span className="btn primary">Visit ▶</span>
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
        <p className="muted small">Animated icons: <a href="https://googlefonts.github.io/noto-emoji-animation/" target="_blank" rel="noreferrer">Noto Animated Emoji</a> by Google, CC BY 4.0</p>
      </footer>
      <ChatbotLoader />
    </div>
  );
}
