import type { Metadata } from "next";
import AppShell from "@/components/AppShell";
import DayView from "@/components/DayView";
import MadeBy from "@/components/MadeBy";
import { SITE_URL, pageAlternates } from "@/lib/seo";
import { courseToday, publishedDays, publishToday, wordsForDate } from "@/lib/store";

export const dynamic = "force-dynamic";

const DESCRIPTION = "A daily Telugu-English word learning tool with vocabulary, synonyms, antonyms, and example sentences. Perfect for language learners and educators.";

export const metadata: Metadata = {
  title: { absolute: "Neti Bala Siksha - Telugu-English Vocabulary" },
  description: DESCRIPTION,
  openGraph: {
    title: "Neti Bala Siksha - Telugu-English Vocabulary",
    description: DESCRIPTION,
    url: SITE_URL,
    siteName: "Neti Bala Siksha",
    images: [{ url: `${SITE_URL}/logo.png`, width: 893, height: 714, alt: "Neti Bala Siksha logo" }],
    type: "website",
  },
  alternates: pageAlternates("/"),
};

// The questions people ask about this kind of tool. Each answer only states what the site does.
const FAQ = [
  {
    question: "What is Neti Bala Siksha?",
    answer: "Neti Bala Siksha is a website that teaches students one new English word every day, with the Telugu meaning, pronunciation, synonyms, antonyms and example sentences.",
  },
  {
    question: "When does the new word appear?",
    answer: "A new word appears automatically at 6:00 AM India time (IST) every day. Past days stay in the History menu, so a student who was absent can go back and learn a missed word.",
  },
  {
    question: "Does it help with pronunciation?",
    answer: "Yes. Each word has audio in normal and slow speed, with US and UK voices, plus the pronunciation written in Telugu script. Students can also practise saying the word with the 🎤 \"Say it\" check.",
  },
  {
    question: "Is there a quiz?",
    answer: "Yes. Each day has a quiz, and students who study on their own can see their streaks and download a share card.",
  },
  {
    question: "Can I use it on a phone or a tablet?",
    answer: "Yes. It works on phones, tablets and desktops, and phones and tablets can add it to the home screen as an app.",
  },
  {
    question: "Can teachers use it in class?",
    answer: "Yes. In teacher-led mode the teacher reveals one section at a time, with a full-screen view for a smart board. The teacher dashboard shows who learned or missed each day and their quiz scores.",
  },
];

export default async function Home() {
  const today = courseToday();
  await publishToday();
  const words = await wordsForDate(today);
  const days = await publishedDays();
  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQ.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: { "@type": "Answer", text: item.answer },
    })),
  };

  return (
    <AppShell days={days}>
      <script
        type="application/ld+json"
        // Escaping "<" keeps the constant FAQ text from closing the script tag early.
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd).replace(/</g, "\\u003c") }}
      />
      {words[1] || words[2] || words[3] ? (
        <DayView words={words} days={days} display={false} />
      ) : (
        <div className="panel">
          <h2>✍️ Word not added yet</h2>
          <p>Today&apos;s word has not been added yet. Please check back later.</p>
        </div>
      )}
      <div className="main">
        <section className="panel" aria-labelledby="faq-heading">
          <h2 id="faq-heading">Frequently asked questions</h2>
          {FAQ.map((item) => (
            <div key={item.question}>
              <h3>{item.question}</h3>
              <p>{item.answer}</p>
            </div>
          ))}
        </section>
        <footer className="muted small" style={{ marginTop: 24 }}>
          <MadeBy />
        </footer>
      </div>
    </AppShell>
  );
}
