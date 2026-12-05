"use client";
// Browser text-to-speech and speech recognition (free, no API key).

/* Inside the Android app, the page gets window.NBSAndroid (Android TTS + speech recogniser). */
type NBSBridge = { speak(t: string, r: number, l: string): boolean; canSpeak(): boolean; listen(): void };
function androidBridge(): NBSBridge | null {
  return typeof window !== "undefined" ? ((window as unknown as { NBSAndroid?: NBSBridge }).NBSAndroid ?? null) : null;
}
export const inAndroidApp = () => Boolean(androidBridge());

// Preferred Indian English voices (Edge, Chrome/Android, Apple devices), best first.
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

const norm = (lang: string) => lang.replace("_", "-").toLowerCase();

/** Picks the best voice for a language; for "en-IN" prefers natural Indian English voices. */
export function pickVoice(lang = "en-IN"): SpeechSynthesisVoice | undefined {
  const all = voices();
  const want = norm(lang);
  const sameLang = all.filter((v) => norm(v.lang) === want);
  if (want === "en-in") {
    for (const name of INDIAN_VOICE_NAMES) {
      const v = sameLang.find((x) => x.name.includes(name)) || all.find((x) => x.name.includes(name) && norm(x.lang).startsWith("en"));
      if (v) return v;
    }
  }
  return sameLang.find((v) => /natural|online|enhanced|premium/i.test(v.name)) || sameLang[0];
}

/** Name of the Indian English voice in use, or null if this device has none installed. */
export function indianVoiceName(): string | null {
  if (androidBridge()) return "Android (India)";
  const v = pickVoice("en-IN");
  return v && norm(v.lang) === "en-in" ? v.name : null;
}

export function speak(text: string, rate = 0.9, lang = "en-IN") {
  const app = androidBridge();
  if (app && app.speak(text, rate * 1.05, lang)) return;
  if (typeof window === "undefined" || !window.speechSynthesis) return;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  const voice = pickVoice(lang) || pickVoice("en-GB") || voices().find((v) => norm(v.lang).startsWith("en"));
  if (voice) u.voice = voice;
  u.lang = lang; // even without an installed voice, ask the engine for Indian English
  u.rate = rate;
  window.speechSynthesis.speak(u);
}

export function speechRecognitionSupported() {
  if (typeof window === "undefined") return false;
  if (androidBridge()) return true;
  const w = window as unknown as Record<string, unknown>;
  return Boolean(w.SpeechRecognition || w.webkitSpeechRecognition);
}

/**
 * Listens in Indian English (en-IN) and resolves with everything the browser heard
 * (all alternatives, lower-case). Stops early as soon as `isMatch` succeeds.
 */
export function listenOnce(isMatch?: (heard: string) => boolean, timeoutMs = 7000): Promise<string[]> {
  const app = androidBridge();
  if (app)
    return new Promise((resolve) => {
      (window as unknown as { __nbsSpeechResult?: (r: string[]) => void }).__nbsSpeechResult = (r) => resolve(r.map((x) => String(x).toLowerCase().trim()));
      app.listen();
    });
  return new Promise((resolve, reject) => {
    const w = window as unknown as Record<string, new () => any>;
    const SR = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!SR) return reject(new Error("Speech check works in Chrome or Edge. Please open the site there."));
    const rec = new SR();
    rec.lang = "en-IN"; // Indian English
    rec.maxAlternatives = 10;
    rec.interimResults = true;
    rec.continuous = false;
    const heard = new Set<string>();
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      clearTimeout(timer);
      try { rec.stop(); } catch {}
      resolve([...heard]);
    };
    const timer = setTimeout(finish, timeoutMs);
    rec.onresult = (e: any) => {
      for (let i = e.resultIndex; i < e.results.length; i++)
        for (const alt of e.results[i]) {
          const t = String(alt.transcript).toLowerCase().trim();
          if (t) heard.add(t);
          if (isMatch?.(t)) return finish();
        }
    };
    rec.onerror = (e: any) => {
      if (done) return;
      done = true;
      clearTimeout(timer);
      if (e.error === "no-speech") return resolve([]);
      reject(new Error(e.error === "not-allowed" ? "Please allow microphone access, then try again." : "Could not hear you clearly. Try again."));
    };
    rec.onend = finish;
    rec.start();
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
