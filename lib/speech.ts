"use client";
// Browser text-to-speech and speech recognition (free, no API key).

/* Inside the Android app, the page gets window.NBSAndroid (Android TTS + speech recogniser). */
type NBSBridge = { speak(t: string, r: number, l: string): boolean; canSpeak(): boolean; listen(): void; speakQueue?(json: string): boolean; stopSpeaking?(): void; hasVoice?(lang: string): boolean };
function androidBridge(): NBSBridge | null {
  return typeof window !== "undefined" ? ((window as unknown as { NBSAndroid?: NBSBridge }).NBSAndroid ?? null) : null;
}
export const inAndroidApp = () => Boolean(androidBridge());

// Preferred British English voices (Edge, Chrome/Android, Apple devices), best first.
const UK_VOICE_NAMES = ["Alex", "Billie", "Libby", "Sonia", "Ryan", "Google UK English Female", "Google UK English Male", "Daniel", "Kate", "Serena", "Martha", "Arthur", "Oliver", "Hazel", "George"];
// Indian English voices, for the 🇮🇳 button.
const INDIAN_VOICE_NAMES = ["Neerja", "Prabhat", "Google English (India)", "English India", "Isha", "Rishi", "Veena", "Sangeeta", "Heera", "Ravi"];

let voiceCache: SpeechSynthesisVoice[] = [];
function voices(): SpeechSynthesisVoice[] {
  if (typeof window === "undefined" || !window.speechSynthesis) return [];
  const v = window.speechSynthesis.getVoices();
  if (v.length) voiceCache = v;
  return voiceCache;
}
if (typeof window !== "undefined" && window.speechSynthesis) {
  voices();
  window.speechSynthesis.addEventListener?.("voiceschanged", voices);
}

// American voices for the 🗣️ US button. Without this list a Mac picks "Albert", a joke voice, because it is first in the alphabet.
const US_VOICE_NAMES = ["Ava", "Samantha", "Allison", "Jenny", "Aria", "Google US English", "Zira", "David", "Mark"];

const norm = (lang: string) => lang.replace("_", "-").toLowerCase();

// Indian female voices (Mac, Windows, Chrome, Android) for the School Radio anchor.
const INDIAN_FEMALE = ["Tara", "Neerja", "Isha", "Veena", "Sangeeta", "Heera", "Kalpana", "Swara", "Lekha", "Shruti", "Chitra", "Vani", "Google English (India)", "Google हिन्दी", "Google తెలుగు"];
const MALE = /prabhat|rishi|ravi|aman|madhur|hemant|mohan|valluvar|\bmale\b/i;

/** An Indian female voice for "en-IN", "hi-IN" or "te-IN" (any female voice of that language if no known name). */
export function indianFemaleVoice(lang = "en-IN"): SpeechSynthesisVoice | undefined {
  const all = voices();
  const want = norm(lang);
  const sameLang = all.filter((v) => norm(v.lang) === want);
  for (const name of INDIAN_FEMALE) { const v = sameLang.find((x) => x.name.includes(name)); if (v) return v; }
  const f = sameLang.find((v) => /female/i.test(v.name)) || sameLang.find((v) => !MALE.test(v.name));
  if (f) return f;
  // No female Indian English voice: a Hindi female voice reads English with an Indian accent.
  if (want === "en-in") return indianFemaleVoice("hi-IN");
  return sameLang[0];
}

/** Picks the best voice for a language; for "en-GB" (the default) and "en-IN" prefers natural voices of that accent. */
export function pickVoice(lang = "en-GB"): SpeechSynthesisVoice | undefined {
  const all = voices();
  const want = norm(lang);
  const sameLang = all.filter((v) => norm(v.lang) === want);
  if (want === "en-in" || want === "en-gb" || want === "en-us") {
    // Alex is always preferred for British English, wherever the device has it.
    if (want === "en-gb") {
      const alex = all.find((x) => x.name.includes("Alex") && norm(x.lang).startsWith("en"));
      if (alex) return alex;
    }
    const names = want === "en-gb" ? UK_VOICE_NAMES : want === "en-us" ? US_VOICE_NAMES : INDIAN_VOICE_NAMES;
    // Natural / neural Indian voices sound far less robotic: use one if the device has it.
    // Only voices stored on the device: online voices sound nice but take seconds to start on phones.
    const natural = sameLang.find((v) => v.localService && /natural|neural|enhanced|premium/i.test(v.name));
    if (natural) return natural;
    for (const name of names) {
      const v = sameLang.find((x) => x.name.includes(name)) || (want === "en-us" ? undefined : all.find((x) => x.name.includes(name) && norm(x.lang).startsWith("en")));
      if (v) return v;
    }
  }
  return sameLang.find((v) => /natural|online|enhanced|premium/i.test(v.name)) || sameLang[0];
}

/** Name of the British English voice in use, or null if this device has none installed. */
export function ukVoiceName(): string | null {
  if (androidBridge()) return "Android (UK)";
  const v = pickVoice("en-GB");
  return v ? v.name : null;
}

/** Turns written text into words a voice can read: "wise + -dom = ?" → "wise plus dom, equals what?". */
export function forSpeech(text: string): string {
  return text
    .replace(/\s\/[^/]*[^\x00-\x7f/][^/]*\/(?=[\s?.,]|$)/g, " written in the phonetic letters on the screen") // no voice can read /ɑːmənd/
    .replace(/_+/g, " blank ")
    .replace(/\s*=\s*\?/g, ", equals what?")
    .replace(/\s*=\s*/g, " equals ")
    .replace(/\s*\+\s*-?/g, " plus ")
    .replace(/(^|\s)-(?=[a-z])/gi, "$1").replace(/([a-z])-(?=\s|$)/gi, "$1") // prefixes and suffixes: "un-", "-ness"
    .replace(/\s*\/\s*/g, " or ")
    .replace(/[“”[\]()*#]/g, " ")
    .replace(/\.\s*,/g, ",")
    .replace(/\s+([,.?!])/g, "$1").replace(/\s+/g, " ").trim();
}

/** Short pieces, cut at sentence ends or spaces: Chrome's online voices go silent after about 15 seconds of one text. */
function pieces(text: string, max = 180): string[] {
  const out: string[] = [];
  let rest = text.trim();
  while (rest.length > max) {
    const head = rest.slice(0, max);
    const stop = Math.max(...[". ", "? ", "! ", "… ", "। "].map((x) => head.lastIndexOf(x)));
    const at = stop > 40 ? stop + 1 : head.lastIndexOf(", ") > 40 ? head.lastIndexOf(", ") + 1 : head.lastIndexOf(" ") > 0 ? head.lastIndexOf(" ") : max;
    out.push(rest.slice(0, at).trim());
    rest = rest.slice(at).trim();
  }
  if (rest) out.push(rest);
  return out;
}

type Piece = { text: string; line: number; lang: string; rate: number };
/** What is being read now. Only one thing speaks at a time: starting another ends this one and tells its owner. */
let reading: { end: () => void } | null = null;
let lastCancel = 0;

function silence(synth: SpeechSynthesis) {
  if (!synth.speaking && !synth.pending) return; // cancelling when idle delays the next start on phones
  synth.cancel();
  lastCancel = Date.now();
}

/** Reads the pieces in order in the browser. Each one starts when the last has ended, so nothing is lost or left hanging. */
function readInBrowser(list: Piece[], voiceFor: (lang: string) => SpeechSynthesisVoice | undefined, onLine: (i: number) => void, onEnd: () => void): () => void {
  const synth = window.speechSynthesis;
  reading?.end();
  silence(synth);
  let over = false;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let current: SpeechSynthesisUtterance | null = null; // held here: Chrome drops the "end" event of a voice nobody holds
  let line = -1;
  const session = {
    end: () => {
      if (over) return;
      over = true;
      clearTimeout(timer);
      current = null;
      if (reading === session) reading = null;
      onEnd();
    },
  };
  reading = session;
  const say = (k: number, retry = false) => {
    if (over) return;
    if (k >= list.length) return session.end();
    const { text, lang, rate, line: i } = list[k];
    const u = new SpeechSynthesisUtterance(text);
    const best = voiceFor(lang);
    // Second try: a voice stored on the device (an online voice fails without internet).
    const voice = retry ? voices().find((v) => v.localService && v !== best && norm(v.lang) === norm(lang)) || best : best;
    if (voice) u.voice = voice;
    u.lang = lang; // even without an installed voice, ask the engine for this language
    u.rate = rate;
    current = u;
    const mine = () => !over && current === u;
    const go = (next: number, again = false) => { if (!mine()) return; clearTimeout(timer); current = null; say(next, again); };
    const failed = () => { if (!mine()) return; if (retry) go(k + 1); else go(k, true); };
    u.onstart = () => {
      if (!mine()) return;
      clearTimeout(timer);
      if (i !== line) { line = i; onLine(i); }
      // Some phones never report the end: move on well after the text must be finished.
      timer = setTimeout(() => { silence(synth); go(k + 1); }, 6000 + (text.length * 200) / rate);
    };
    u.onend = () => go(k + 1);
    u.onerror = (e) => {
      if (!mine()) return;
      if (e.error === "not-allowed") return session.end(); // the browser wants a tap first
      if (e.error === "canceled" || e.error === "interrupted") return session.end();
      failed();
    };
    timer = setTimeout(() => { synth.cancel(); lastCancel = Date.now(); failed(); }, 5000); // it never started
    try {
      if (synth.paused) synth.resume(); // iOS and Chrome can leave the queue paused
      synth.speak(u);
    } catch { session.end(); }
  };
  // Right after a cancel some browsers swallow the next text, so leave a short gap. Otherwise start inside the tap (iPhones need that).
  const gap = 80 - (Date.now() - lastCancel);
  if (gap > 0) timer = setTimeout(() => say(0), gap); else say(0);
  return () => {
    if (over) return; // already finished: do not cut off whatever is speaking now
    session.end();
    silence(synth);
  };
}

/** Stops every voice at once. Called before the microphone opens and when a page closes. */
export function stopSpeaking() {
  const app = androidBridge();
  if (app) { try { if (app.stopSpeaking) app.stopSpeaking(); else app.speak(" ", 1, "en-GB"); } catch { /* ignore */ } }
  reading?.end();
  if (typeof window !== "undefined" && window.speechSynthesis) silence(window.speechSynthesis);
}

export function speak(raw: string, rate = 0.9, lang = "en-GB") {
  const text = forSpeech(raw);
  if (!text) return;
  const app = androidBridge();
  if (app) {
    reading?.end(); // Word Buddy or the radio was reading
    try { if (app.speak(text, rate * 1.05, lang)) return; } catch { /* fall through to the browser voice */ }
  }
  if (typeof window === "undefined" || !window.speechSynthesis) return;
  try {
    readInBrowser(
      pieces(text).map((t) => ({ text: t, line: 0, lang, rate })),
      (l) => pickVoice(l) || pickVoice("en-GB") || voices().find((v) => norm(v.lang).startsWith("en")),
      () => {}, () => {},
    );
  } catch {
    /* speech is a nice-to-have: never let it break the page */
  }
}

export function speechRecognitionSupported() {
  if (typeof window === "undefined") return false;
  if (androidBridge()) return true;
  const w = window as unknown as Record<string, unknown>;
  return Boolean(w.SpeechRecognition || w.webkitSpeechRecognition);
}

const LISTEN_TIMEOUT_MS = 8000; // the page never waits longer than this for the mic
const ANDROID_LISTEN_TIMEOUT_MS = 15000; // the system listening dialog takes a little longer

/** The one listening session that may be running. A new session or an unmounted page stops it. */
let active: { stop: () => void } | null = null;

/** Stops any listening in progress at once (no result is sent). */
export function stopListening() {
  active?.stop();
}

const MIC_ERRORS: Record<string, string> = {
  "not-allowed": "Microphone is blocked. Allow the microphone for this site in your browser settings, then try again. 🔊 Listen still works.",
  "service-not-allowed": "Microphone is blocked. Allow the microphone for this site in your browser settings, then try again. 🔊 Listen still works.",
  "audio-capture": "No microphone was found on this device. 🔊 Listen still works.",
  network: "Speech check needs an internet connection. 🔊 Listen still works offline.",
  "language-not-supported": "Speech check is not available for Indian English on this device. 🔊 Listen still works.",
};

/**
 * Listens in Indian English (en-IN) and resolves with everything the browser heard
 * (all alternatives, lower-case). Stops early as soon as `isMatch` succeeds, and always
 * stops by `timeoutMs`, so the page never waits on the mic forever.
 */
export function listenOnce(isMatch?: (heard: string) => boolean, timeoutMs = LISTEN_TIMEOUT_MS): Promise<string[]> {
  stopListening();
  stopSpeaking(); // or the microphone hears the site's own voice saying the answer
  const app = androidBridge();
  if (app)
    return new Promise((resolve) => {
      const w = window as unknown as { __nbsSpeechResult?: (r: string[]) => void };
      const done = (r: string[]) => {
        clearTimeout(timer);
        w.__nbsSpeechResult = undefined;
        if (active?.stop === stop) active = null;
        resolve(r);
      };
      const stop = () => done([]);
      const timer = setTimeout(() => done([]), ANDROID_LISTEN_TIMEOUT_MS);
      active = { stop };
      w.__nbsSpeechResult = (r) => done(r.map((x) => String(x).toLowerCase().trim()));
      try {
        app.listen();
      } catch {
        done([]);
      }
    });
  return new Promise((resolve, reject) => {
    const w = window as unknown as Record<string, new () => any>;
    const SR = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!SR) return reject(new Error("Speech check is not available in this browser. 🔊 Listen still works."));
    let rec: any;
    try {
      rec = new SR();
    } catch {
      return reject(new Error("Speech check is not available in this browser. 🔊 Listen still works."));
    }
    rec.lang = "en-IN"; // Indian English
    rec.maxAlternatives = 10;
    rec.interimResults = true;
    rec.continuous = false;
    const heard = new Set<string>();
    let done = false;
    const cleanup = () => {
      done = true;
      clearTimeout(timer);
      rec.onresult = rec.onerror = rec.onend = null; // a stopped recognizer must not call back
      if (active?.stop === stop) active = null;
    };
    const finish = () => {
      if (done) return;
      cleanup();
      try { rec.stop(); } catch { /* already ended */ }
      resolve([...heard]);
    };
    const stop = () => {
      if (done) return;
      cleanup();
      try { rec.abort(); } catch { /* already ended */ }
      resolve([...heard]);
    };
    const fail = (msg: string) => {
      if (done) return;
      cleanup();
      try { rec.abort(); } catch { /* already ended */ }
      reject(new Error(msg));
    };
    const timer = setTimeout(finish, timeoutMs);
    active = { stop };
    rec.onresult = (e: any) => {
      for (let i = e.resultIndex; i < e.results.length; i++)
        for (const alt of e.results[i]) {
          const t = String(alt.transcript).toLowerCase().trim();
          if (t) heard.add(t);
          if (isMatch?.(t)) return finish();
        }
    };
    rec.onerror = (e: any) => {
      if (e.error === "no-speech" || e.error === "aborted") return finish();
      fail(MIC_ERRORS[e.error] || "Could not hear you clearly. Try again.");
    };
    rec.onend = finish;
    try {
      rec.start();
    } catch {
      fail("Could not start the microphone. Tap “Say it” again.");
    }
  });
}

/* ---------- lenient matching for Indian English pronunciation ---------- */

function editDistance(a: string, b: string) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++)
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[a.length][b.length];
}

/** Folds sounds that Indian English speakers (and speech engines) commonly swap: v/w, z/j, th/t/d, ph/f, double letters, vowels. */
export function soundKey(word: string) {
  let s = word.toLowerCase().replace(/[^a-z]/g, "");
  s = s
    .replace(/ph/g, "f").replace(/th/g, "t").replace(/dh/g, "d").replace(/ck/g, "k").replace(/q/g, "k")
    .replace(/w/g, "v").replace(/z/g, "j").replace(/x/g, "ks").replace(/c(?=[eiy])/g, "s").replace(/c/g, "k")
    .replace(/sh/g, "s").replace(/ch/g, "s").replace(/h/g, "")
    .replace(/(.)\1+/g, "$1");
  return s[0] + s.slice(1).replace(/[aeiouy]/g, "");
}

/** True if what was heard is close enough to the target word. */
export function heardWord(heard: string, target: string): boolean {
  const t = target.toLowerCase().replace(/[^a-z]/g, "");
  const words = heard.toLowerCase().split(/\s+/).map((x) => x.replace(/[^a-z]/g, "")).filter(Boolean);
  const candidates = [...words, words.join("")]; // "opu lent" → "opulent"
  for (let i = 0; i < words.length - 1; i++) candidates.push(words[i] + words[i + 1]);
  const allowed = t.length <= 4 ? 1 : t.length <= 7 ? 2 : 3;
  return candidates.some(
    (c) => c === t || editDistance(c, t) <= allowed || (c.length > 2 && soundKey(c) === soundKey(t)) || (c.startsWith(t) && c.length - t.length <= 2),
  );
}

/**
 * Reads several lines one after another (the Word Buddy). `onLine(i)` fires as each line starts,
 * `onEnd` when all are read or stopped. Returns a stop function.
 */
export function speakAll(lines: { text: string; lang?: string; rate?: number }[], onLine: (i: number) => void, onEnd: () => void, opts: { indianFemale?: boolean } = {}): () => void {
  const app = androidBridge();
  if (app) {
    reading?.end();
    let over = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const w = window as unknown as { __nbsLine?: (i: number) => void; __nbsDone?: () => void };
    const session = {
      end: () => {
        if (over) return;
        over = true;
        clearTimeout(timer);
        if (reading === session) { reading = null; w.__nbsLine = w.__nbsDone = undefined; }
        onEnd();
      },
    };
    reading = session;
    if (app.speakQueue) {
      // App 1.3+: Android reads the lines in order and tells us when each starts and when all are done.
      w.__nbsLine = (i) => { if (!over) onLine(i); };
      w.__nbsDone = session.end;
      let ok = false;
      try { ok = app.speakQueue(JSON.stringify(lines.map((l) => ({ text: forSpeech(l.text), lang: l.lang ?? "en-GB", rate: l.rate ?? 0.9 })))); } catch { /* not ready */ }
      if (!ok) { session.end(); return () => {}; }
      return () => { if (over) return; try { app.stopSpeaking?.(); } catch { /* ignore */ } session.end(); };
    }
    // Older app: it reads one text at a time, so wait long enough for each line (commas are pauses).
    const en = lines.filter((l) => !(l.lang ?? "en-GB").startsWith("te")); // old app has no Telugu check: skip Telugu
    let i = 0;
    const next = () => {
      if (over) return;
      if (i >= en.length) return session.end();
      const l = en[i++];
      onLine(lines.indexOf(l));
      try { app.speak(forSpeech(l.text), (l.rate ?? 0.9) * 1.05, "en-GB"); } catch { /* ignore */ }
      const commas = (l.text.match(/[,.…!?]/g) ?? []).length;
      timer = setTimeout(next, 700 + (l.text.length * 85 + commas * 380) / (l.rate ?? 0.9));
    };
    next();
    return () => { if (over) return; session.end(); try { app.speak(" ", 1, "en-GB"); } catch { /* ignore */ } };
  }
  if (typeof window === "undefined" || !window.speechSynthesis) { onEnd(); return () => {}; }
  const known = voices();
  // Skip Telugu only when we know this device has no Telugu voice (the list can still be loading).
  const hasTe = !known.length || known.some((v) => norm(v.lang).startsWith("te"));
  const list = lines.flatMap((l, line) => {
    const lang = l.lang ?? "en-GB";
    if (lang.startsWith("te") && !hasTe) return [];
    return pieces(forSpeech(l.text)).map((text) => ({ text, line, lang, rate: l.rate ?? 0.9 }));
  });
  return readInBrowser(
    list,
    (lang) => (opts.indianFemale && indianFemaleVoice(lang)) || pickVoice(lang) || (lang.startsWith("en") ? pickVoice("en-GB") : undefined),
    onLine, onEnd,
  );
}

/** Wakes the speech engine up (silently) so the first real line starts at once. Call when a voice panel opens. */
export function warmUpSpeech() {
  const synth = typeof window !== "undefined" ? window.speechSynthesis : undefined;
  if (!synth || androidBridge() || synth.speaking || reading) return;
  try {
    voices();
    const u = new SpeechSynthesisUtterance(" ");
    u.volume = 0;
    const v = pickVoice("en-GB");
    if (v) u.voice = v;
    u.lang = "en-GB";
    synth.speak(u);
  } catch { /* ignore */ }
}
