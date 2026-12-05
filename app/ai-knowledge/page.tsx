import Link from "next/link";
import Contact from "@/components/Contact";
import SiteHeader from "@/components/SiteHeader";
import { AUTHOR } from "@/lib/dates";

export const metadata = { title: "AI Knowledge Center · AI నాలెడ్జ్ సెంటర్" };

const BUILD_STEPS = [
  ["📝", "Content", "366 English words, each with IPA, easy spelling, Telugu meaning, Telugu-script pronunciation, synonyms, antonyms, sentences and a memory trick (data/words.json)."],
  ["⚛️", "Website", "Next.js 16 and React 19 with TypeScript. Pages are rendered on the server, so each day’s word is always current."],
  ["🗄️", "Data", "Neon Postgres on Vercel through @neondatabase/serverless. On a computer, the same app runs from local JSON files."],
  ["🚀", "Hosting", "The code lives on GitHub. Every push to the main branch is deployed automatically by Vercel."],
  ["🔊", "Voice", "The browser’s speech engine (Web Speech API) reads words aloud and checks “Say it”. In the Android app, Android’s own text-to-speech and speech recogniser are used."],
  ["📱", "Android app", "A Java WebView wrapper (android-app/) built with the Android SDK command-line tools, signed and offered from the website’s download button."],
  ["🖼️", "Flyers", "The word flyer is drawn on a canvas and saved as a PNG for WhatsApp or as a PDF for printing."],
  ["🎨", "Design", "Plain CSS with chalkboard cards and the Fredoka, Nunito and Noto Sans Telugu fonts."],
] as const;

const FEATURES = [
  ["⏰", "A new word every day", "Appears automatically at 12:00 AM India time. Past days stay in the menu, so absent students can catch up."],
  ["🇮🇳", "Telugu support", "Telugu meaning, pronunciation in Telugu script and an Indian-English voice."],
  ["👩‍🏫", "Two modes", "Teacher-led smart-board view that reveals one step at a time, and student-led self-study."],
  ["🎤", "Say it", "A pronunciation check that listens and marks the word as learned when it is said correctly."],
  ["📝", "Quiz and streaks", "A five-question quiz after each word, with a daily streak."],
  ["🏫", "Class codes", "Students join with a class code. The teacher dashboard shows who learned, missed or scored."],
  ["🧭", "Catch-up and WhatsApp", "Missed days can be opened one by one, and a missed list can be sent to a student on WhatsApp."],
  ["🖨️", "Printables", "A weekly worksheet to print or save as PDF, and PNG or PDF flyers for each word."],
  ["📶", "Works on any phone", "Install it on the home screen, or use the Android app with its own voice."],
  ["🟢", "Three levels", "Every word is Level 1 Easy, Level 2 Medium or Level 3 Higher, and can be filtered in the menu."],
] as const;

const TEACHER_BENEFITS = [
  ["📚", "Lesson preparation", "Draft example sentences, quiz questions, worksheets and a lesson plan in minutes."],
  ["🎯", "Differentiation", "Adapt one word or passage for Easy, Medium or Higher learners."],
  ["✅", "Quick feedback", "Turn a student’s answer into clear, kind feedback and a next step."],
  ["🗣️", "Language practice", "Role-play conversations, word games and short reading passages at a chosen level."],
  ["♿", "Accessibility", "Read-aloud, simpler wording, and Telugu explanations for first-language support."],
  ["⏳", "Time", "Less paperwork means more time for speaking and listening in class."],
] as const;

const RESPONSIBLE = [
  "Check every AI output before students see it, especially the Telugu.",
  "Never type student names, photos or other personal details into an AI tool.",
  "The teacher stays in charge: AI suggests, the teacher decides.",
  "Follow each tool’s age rules and your school’s policy. Use school accounts where they are provided.",
  "Say when AI helped make a material, so students learn to use it honestly.",
] as const;

const TOOLS = [
  ["ChatGPT", "OpenAI", "💬", "Draft practice sentences, quiz questions and a lesson plan from one topic.", "https://chatgpt.com"],
  ["Google Gemini", "Google", "✨", "Explain a grammar point in simple English, or write a reading passage at a set level.", "https://gemini.google.com"],
  ["Claude", "Anthropic", "🧩", "Give detailed, kind feedback on a student’s paragraph and make easier or harder versions of a text.", "https://claude.ai"],
  ["Microsoft Copilot", "Microsoft", "🪟", "Turn a topic into a slide deck or a marking rubric inside Word and PowerPoint.", "https://copilot.microsoft.com"],
  ["Perplexity", "Perplexity AI", "🔎", "Find current facts with sources for a science or social studies project.", "https://www.perplexity.ai"],
  ["NotebookLM", "Google", "📓", "Upload your own notes and get a summary, study guide or quiz from only those sources.", "https://notebooklm.google.com"],
  ["Canva Magic Studio", "Canva", "🎨", "Make posters, flashcards and social-media visuals quickly, then share them with students.", "https://www.canva.com"],
  ["Khanmigo", "Khan Academy", "🌱", "A tutor that guides students with hints and questions instead of giving answers.", "https://www.khanmigo.ai"],
  ["DIKSHA", "Government of India", "🇮🇳", "Free national learning platform with teacher resources, videos and quizzes in Indian languages.", "https://diksha.gov.in"],
  ["SWAYAM", "Government of India", "🎓", "Free online courses for teacher training and professional development.", "https://swayam.gov.in"],
] as const;

export default function AiKnowledge() {
  return (
    <main className="main ai-main">
      <SiteHeader />
      <Link className="ai-back" href="/">← Home · హోమ్</Link>
      <h1 className="ai-title">
        <span className="a">AI</span> <span className="b">Knowledge</span> <span className="c">Center</span>
        <span className="te">AI నాలెడ్జ్ సెంటర్</span>
      </h1>
      <p className="ai-intro">How this website was made, how AI helps teachers, and the tools worth trying. By {AUTHOR}.</p>

      <section className="ai-grid">
        <article className="flyer f-build">
          <h2>How this website was built</h2>
          <div className="te-h">ఈ వెబ్‌సైట్ ఎలా తయారైంది</div>
          <ol className="steps">
            {BUILD_STEPS.map(([ico, t, d]) => (
              <li key={t}><span aria-hidden>{ico}</span><div><b>{t}.</b> {d}</div></li>
            ))}
          </ol>
        </article>

        <article className="flyer f-ai">
          <h2>AI tools used to build the interface</h2>
          <div className="te-h">ఇంటర్‌ఫేస్ తయారీకి ఉపయోగించిన AI</div>
          <ul className="bul">
            <li><b>Claude Code</b> (by Anthropic) — an AI coding assistant. It wrote and changed the screens, admin tools, API routes and the Android wrapper, then ran the build and checked the pages.</li>
            <li>Every change was built and checked before it went live. The teacher reviews all words and content.</li>
          </ul>
        </article>

        <article className="flyer f-feat">
          <h2>What makes this site special</h2>
          <div className="te-h">ఈ సైట్ ప్రత్యేకతలు</div>
          <ul className="bul icons">
            {FEATURES.map(([ico, t, d]) => (
              <li key={t}><span aria-hidden>{ico}</span><div><b>{t}.</b> {d}</div></li>
            ))}
          </ul>
        </article>

        <article className="flyer f-teach">
          <h2>How AI helps educators</h2>
          <div className="te-h">ఉపాధ్యాయులకు AI ఎలా సహాయపడుతుంది</div>
          <ul className="bul icons">
            {TEACHER_BENEFITS.map(([ico, t, d]) => (
              <li key={t}><span aria-hidden>{ico}</span><div><b>{t}.</b> {d}</div></li>
            ))}
          </ul>
          <h3 className="resp-h">Use it responsibly · బాధ్యతతో వాడండి</h3>
          <ul className="bul">
            {RESPONSIBLE.map((r) => <li key={r}>{r}</li>)}
          </ul>
        </article>
      </section>

      <h2 className="ai-sec">AI tools for educators · ఉపాధ్యాయుల కోసం AI ఉపకరణాలు</h2>
      <section className="tool-grid">
        {TOOLS.map(([name, by, ico, use, url]) => (
          <article className="tool-card" key={name}>
            <div className="tool-head"><span className="tool-ico" aria-hidden>{ico}</span><div><b>{name}</b><small>{by}</small></div></div>
            <p>{use}</p>
            <a className="tool-link" href={url} target="_blank" rel="noreferrer">Official site ↗</a>
          </article>
        ))}
      </section>
      <p className="muted small ai-note">Tools and their terms change often. Check each official site for current features, prices and age rules before using it with students.</p>

      <footer className="paper-foot">
        <span>Want another tool added? Write to us:</span>
        <Contact compact />
      </footer>
    </main>
  );
}
