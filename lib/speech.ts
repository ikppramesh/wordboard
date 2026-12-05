"use client";
// Browser text-to-speech and speech recognition (free, no API key).

export function speak(text: string, rate = 0.9, lang = "en-IN") {
  if (typeof window === "undefined" || !window.speechSynthesis) return;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  const voices = window.speechSynthesis.getVoices();
  const voice =
    voices.find((v) => v.lang === lang) ||
    voices.find((v) => v.lang.startsWith("en-GB")) ||
    voices.find((v) => v.lang.startsWith("en"));
  if (voice) u.voice = voice;
  u.lang = voice?.lang || lang;
  u.rate = rate;
  window.speechSynthesis.speak(u);
}

export function speechRecognitionSupported() {
  if (typeof window === "undefined") return false;
  const w = window as unknown as Record<string, unknown>;
  return Boolean(w.SpeechRecognition || w.webkitSpeechRecognition);
}

/** Listens once and resolves with what the browser heard (lower-case alternatives). */
export function listenOnce(): Promise<string[]> {
  return new Promise((resolve, reject) => {
    const w = window as unknown as Record<string, new () => any>;
    const SR = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!SR) return reject(new Error("Speech recognition is not supported in this browser. Try Chrome."));
    const rec = new SR();
    rec.lang = "en-IN";
    rec.maxAlternatives = 5;
    rec.interimResults = false;
    rec.onresult = (e: any) => {
      const alts: string[] = [];
      for (const alt of e.results[0]) alts.push(String(alt.transcript).toLowerCase().trim());
      resolve(alts);
    };
    rec.onerror = (e: any) => reject(new Error(e.error === "not-allowed" ? "Please allow microphone access." : "Could not hear you. Try again."));
    rec.onnomatch = () => resolve([]);
    rec.start();
  });
}
