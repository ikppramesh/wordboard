"use client";
import { speak } from "./speech";

/* Feedback for "Say it": fireworks and confetti on a correct word, a gentle shake and buzz when it is not. */

const reduced = () => typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
const pick = <T,>(a: T[]) => a[Math.floor(Math.random() * a.length)];
const COLOURS = ["#ff4d6d", "#ffd23f", "#3de0a6", "#2bb8ff", "#a26bff", "#ff8c42", "#ffffff"];

type P = { x: number; y: number; vx: number; vy: number; life: number; max: number; c: string; size: number; spin: number; rot: number; kind: "spark" | "paper" };

/** Full-screen fireworks + confetti for about 3 seconds. Never blocks taps. */
export function celebrate(word?: string) {
  if (typeof document === "undefined") return;
  speak(pick(["Excellent! Chala bagundi!", "Super! Well done ra!", "Wah! Correct ga cheppavu!", "Great job! Keep it up!"]) + (word ? ` ${word}!` : ""), 0.95);
  try { navigator.vibrate?.([40, 60, 40]); } catch { /* not supported */ }
  if (reduced()) return flash("ok");

  const cv = document.createElement("canvas");
  cv.className = "fx-canvas";
  document.body.appendChild(cv);
  const ctx = cv.getContext("2d")!;
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const W = (cv.width = innerWidth * dpr), H = (cv.height = innerHeight * dpr);
  const parts: P[] = [];

  const burst = (x: number, y: number) => {
    const c = pick(COLOURS);
    for (let i = 0; i < 60; i++) {
      const a = (Math.PI * 2 * i) / 60, s = (2 + Math.random() * 4) * dpr;
      parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 0, max: 50 + Math.random() * 30, c: Math.random() < 0.3 ? pick(COLOURS) : c, size: 2.2 * dpr, spin: 0, rot: 0, kind: "spark" });
    }
  };
  const confetti = () => {
    for (let i = 0; i < 140; i++)
      parts.push({ x: Math.random() * W, y: -20 * dpr - Math.random() * H * 0.3, vx: (Math.random() - 0.5) * 2 * dpr, vy: (2 + Math.random() * 3) * dpr, life: 0, max: 170, c: pick(COLOURS), size: (5 + Math.random() * 5) * dpr, spin: (Math.random() - 0.5) * 0.3, rot: Math.random() * 6, kind: "paper" });
  };

  // Pops at random spots, then a shower of paper
  [0, 250, 500, 800, 1100].forEach((t) => setTimeout(() => burst(W * (0.15 + Math.random() * 0.7), H * (0.15 + Math.random() * 0.4)), t));
  confetti();

  let frame = 0;
  const tick = () => {
    frame++;
    ctx.clearRect(0, 0, W, H);
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i];
      p.life++;
      if (p.kind === "spark") { p.vx *= 0.96; p.vy = p.vy * 0.96 + 0.08 * dpr; } else { p.vx += Math.sin((frame + i) / 20) * 0.03 * dpr; p.rot += p.spin; }
      p.x += p.vx; p.y += p.vy;
      const alpha = Math.max(0, 1 - p.life / p.max);
      if (alpha <= 0 || p.y > H + 40) { parts.splice(i, 1); continue; }
      ctx.globalAlpha = alpha;
      ctx.fillStyle = p.c;
      if (p.kind === "spark") { ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, 7); ctx.fill(); }
      else { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2); ctx.restore(); }
    }
    if (frame < 260 && (parts.length || frame < 80)) requestAnimationFrame(tick);
    else cv.remove();
  };
  requestAnimationFrame(tick);
  flash("ok");
}

/** Not quite right: buzz the phone, shake the board softly, and kindly ask again. */
export function tryAgain(heardSomething: boolean) {
  if (typeof document === "undefined") return;
  try { navigator.vibrate?.([120, 80, 120]); } catch { /* not supported */ }
  speak(heardSomething
    ? pick(["Almost! Parvaledu, once more cheppu.", "Nice try! Listen once more and say it again, ok?", "So close! One more time try cheyyi."])
    : pick(["Konchem gattiga cheppu, I couldn't hear you.", "Phone daggara ga cheppu, once more please."]), 0.9);
  flash("bad");
  if (reduced()) return;
  const b = document.querySelector(".board");
  if (b) { b.classList.remove("fx-shake"); void (b as HTMLElement).offsetWidth; b.classList.add("fx-shake"); setTimeout(() => b.classList.remove("fx-shake"), 700); }
}

/** A soft coloured glow around the screen edge: green for right, warm orange for try again. */
function flash(kind: "ok" | "bad") {
  const d = document.createElement("div");
  d.className = `fx-flash ${kind}`;
  document.body.appendChild(d);
  setTimeout(() => d.remove(), 1200);
}
