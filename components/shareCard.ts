"use client";
import type { DayWord } from "@/lib/types";
import { AUTHOR, ROOM, prettyDate } from "@/lib/dates";

/** Draws the chalkboard card on a canvas and downloads it as a PNG (for WhatsApp / Instagram). */
export async function downloadCard(w: DayWord) {
  const W = 1080, H = 1350;
  const c = document.createElement("canvas");
  c.width = W; c.height = H;
  const g = c.getContext("2d")!;
  await document.fonts?.ready;
  const chalk = '"Chalkboard SE", "Comic Sans MS", cursive';

  g.fillStyle = "#35d0e6"; g.fillRect(0, 0, W, H);
  g.fillStyle = "#15171f"; roundRect(g, 28, 28, W - 56, H - 56, 30); g.fill();

  g.textAlign = "center";
  g.font = `bold 74px ${chalk}`;
  const t = ["Word ", "of the ", "day"], col = ["#ff5fc8", "#63e6ff", "#ffe94d"];
  const total = t.reduce((s, x) => s + g.measureText(x).width, 0);
  let x = W / 2 - total / 2; g.textAlign = "left";
  t.forEach((s, i) => { g.fillStyle = col[i]; g.fillText(s, x, 150); x += g.measureText(s).width; });
  g.strokeStyle = "#ffe94d"; g.lineWidth = 5; roundRect(g, W / 2 - total / 2 - 36, 70, total + 72, 110, 55); g.stroke();

  let y = 300;
  const row = (label: string, color: string, value: string, size = 44, valColor = "#f4f4f0") => {
    g.font = `bold 44px ${chalk}`; g.fillStyle = color; g.fillText(label, 80, y);
    g.font = `${size}px ${chalk}`; g.fillStyle = valColor;
    const lines = wrap(g, value, W - 480);
    lines.forEach((l, i) => g.fillText(l, 420, y + i * (size + 12)));
    y += Math.max(1, lines.length) * (size + 12) + 34;
  };
  row("Word:", "#ff5fc8", cap(w.word), 86, "#ffe94d");
  row("Pronunciation:", "#63e6ff", `${w.ipa}  ${w.easy}`);
  row("Part of Speech:", "#ffa53d", w.pos, 44, "#ff5fc8");
  row("Meaning:", "#79f07c", w.meaning);
  row("తెలుగు:", "#ffd2ef", w.telugu);
  row("Synonyms:", "#ff5fc8", w.synonyms.join(", "));
  row("Antonyms:", "#63e6ff", w.antonyms.join(", "));
  row("Sentence:", "#ffe94d", w.sentences[0]);

  g.font = `30px ${chalk}`; g.fillStyle = "#9aa0b5"; g.textAlign = "center";
  g.fillText(`${ROOM} · AI for Better Life · by ${AUTHOR} · Day ${w.day} · ${prettyDate(w.date)}`, W / 2, H - 70);

  const a = document.createElement("a");
  a.download = `word-of-the-day-${w.date}-${w.word}.png`;
  a.href = c.toDataURL("image/png");
  a.click();
}

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
function wrap(g: CanvasRenderingContext2D, text: string, max: number) {
  const out: string[] = []; let line = "";
  for (const word of text.split(" ")) {
    const t = line ? line + " " + word : word;
    if (g.measureText(t).width > max && line) { out.push(line); line = word; } else line = t;
  }
  if (line) out.push(line);
  return out;
}
function roundRect(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
}
