import Link from "next/link";
import Contact from "@/components/Contact";
import MadeBy from "@/components/MadeBy";
import SiteHeader from "@/components/SiteHeader";
import { AUTHOR } from "@/lib/dates";
import { AI_JOURNEY, AI_TOOLS_USED, CHANGES_BY_TOOL, CONCEPT, BUILD_STEPS, FEATURES, RESPONSIBLE, TEACHER_BENEFITS, TOOLS } from "@/lib/aiKnowledge";
import { pageAlternates } from "@/lib/seo";
import { getWords } from "@/lib/store";

export const dynamic = "force-dynamic";

export const metadata = { title: "AI Knowledge Center · AI నాలెడ్జ్ సెంటర్", alternates: pageAlternates("/ai-knowledge") };

function Bars({ title, te, rows }: { title: string; te: string; rows: [string, number][] }) {
  const max = Math.max(...rows.map((r) => r[1]));
  return (
    <figure className="kc-chart">
      <figcaption><b>{title}</b><span className="te">{te}</span></figcaption>
      {rows.map(([label, n]) => (
        <div className="kc-row" key={label}>
          <span className="kc-lbl">{label}</span>
          <span className="kc-track"><span className="kc-bar" style={{ width: `${(n / max) * 100}%` }} /></span>
          <span className="kc-val">{n.toLocaleString("en-IN")}</span>
        </div>
      ))}
    </figure>
  );
}

function Cards({ items }: { items: readonly (readonly [string, string, string])[] }) {
  return (
    <ul className="bul icons">
      {items.map(([ico, t, d]) => <li key={t}><span aria-hidden>{ico}</span><div><b>{t}.</b> {d}</div></li>)}
    </ul>
  );
}

export default async function AiKnowledge() {
  const words = await getWords(3);
  const sum = (f: (w: (typeof words)[number]) => number) => words.reduce((a, w) => a + f(w), 0);
  const content: [string, number][] = [
    ["Words", words.length],
    ["Telugu meanings", sum((w) => (w.telugu ? 1 : 0))],
    ["Example sentences", sum((w) => w.sentences.length)],
    ["Similar words", sum((w) => w.synonyms.length)],
    ["Opposite words", sum((w) => w.antonyms.length)],
  ];
  return (
    <div className="main ai-main">
      <SiteHeader />
      <h1 className="ai-title">
        <span className="a">AI</span> <span className="b">Knowledge</span> <span className="c">Center</span>
        <span className="te">AI నాలెడ్జ్ సెంటర్</span>
      </h1>
      <p className="ai-intro">How this website was made, how AI helps teachers, and the tools worth trying. By {AUTHOR}.</p>

      <section className="ai-grid">
        <article className="flyer f-feat">
          <h2>Our idea in simple words</h2>
          <div className="te-h">మా ఆలోచన, సులభంగా</div>
          <Cards items={CONCEPT} />
        </article>
        <article className="flyer f-ai">
          <h2>AI tools we used</h2>
          <div className="te-h">మేము వాడిన AI ఉపకరణాలు</div>
          <Cards items={AI_TOOLS_USED} />
          <p className="kc-note">AI did the hard technical work. People gave the idea, checked the Telugu and approved every change.</p>
        </article>
      </section>

      <article className="flyer kc-journey">
        <h2>How AI helped us build it, step by step</h2>
        <div className="te-h">AI సహాయంతో ఎలా తయారు చేశాం — దశలవారీగా</div>
        <ol className="kc-steps">
          {AI_JOURNEY.map(([ico, t, d], i) => (
            <li key={t}><span className="kc-num">{i + 1}</span><span aria-hidden className="kc-ico">{ico}</span><div><b>{t}.</b> {d}</div></li>
          ))}
        </ol>
      </article>

      <h2 className="ai-sec">In numbers · సంఖ్యల్లో</h2>
      <section className="kc-charts">
        <Bars title="What is inside the website" te="వెబ్‌సైట్‌లో ఏముంది" rows={content} />
        <Bars title="Changes made by each AI helper (Dec 2026)" te="ఏ AI ఎన్ని మార్పులు చేసింది" rows={CHANGES_BY_TOOL.map(([a, b]) => [a, b])} />
      </section>

      <h2 className="ai-sec">For the curious: the technical parts · సాంకేతిక వివరాలు</h2>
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
        <MadeBy />
      </footer>
    </div>
  );
}
