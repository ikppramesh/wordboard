"use client";
import type { DayWord } from "@/lib/types";
import { AUTHOR, prettyDate } from "@/lib/dates";
import { LEVELS } from "@/lib/levels";

declare global {
  interface Window { NBSAndroid?: { saveFile?: (base64: string, name: string, mime: string, share: boolean) => boolean } }
}

/** Downloads the chalkboard flyer: PNG (for WhatsApp / Instagram) or PDF (for printing).
 *  share = false: saved to the device (Android app: Downloads folder; browsers: normal download).
 *  share = true: the share sheet opens to send it (the Android app also keeps a copy in Downloads). */
export async function downloadCard(w: DayWord, format: "png" | "pdf" = "png", share = false) {
  const c = await drawCard(w);
  const name = `word-of-the-day-${w.date}-${w.word}`;
  const blob = format === "png"
    ? await new Promise<Blob>((ok) => c.toBlob((b) => ok(b!), "image/png"))
    : jpegToPdf(Uint8Array.from(atob(c.toDataURL("image/jpeg", 0.92).split(",")[1]), (ch) => ch.charCodeAt(0)), c.width, c.height);
  await deliver(blob, `${name}.${format}`, format === "png" ? "image/png" : "application/pdf", share, `📘 Word of the Day: ${w.word.toUpperCase()} — ${w.meaning}`);
}

export async function deliver(blob: Blob, file: string, mime: string, share: boolean, text: string) {
  // 1. Our Android app: hand the file to the app (WebViews cannot download blobs).
  if (window.NBSAndroid?.saveFile) {
    const b64 = await new Promise<string>((ok) => { const r = new FileReader(); r.onload = () => ok(String(r.result).split(",")[1]); r.readAsDataURL(blob); });
    if (window.NBSAndroid.saveFile(b64, file, mime, share)) return;
  }
  // 2. Share: the phone's share sheet (WhatsApp, Instagram, Save Image, …).
  const f = new File([blob], file, { type: mime });
  if (share && navigator.canShare?.({ files: [f] })) {
    try {
      await navigator.share({ files: [f], title: file, text });
      return;
    } catch (e) {
      if ((e as DOMException)?.name === "AbortError") return; // the user closed the sheet
    }
  }
  if (share) alert("Sharing is not supported on this browser, so the card will be downloaded. You can send it from your Downloads.");
  // 3. Download link (works on iPhone Safari, Android Chrome and computers).
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = file;
  a.rel = "noopener";
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

async function drawCard(w: DayWord) {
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
  row("Level:", "#79f07c", `${w.level} · ${LEVELS[w.level].en} · ${LEVELS[w.level].te}`);

  g.font = `30px ${chalk}`; g.fillStyle = "#9aa0b5"; g.textAlign = "center";
  g.fillText(`AI Smart Learning Assistant · by ${AUTHOR} · Day ${w.day} · ${prettyDate(w.date)}`, W / 2, H - 70);

  return c;
}

/** A one-page PDF that holds the JPEG flyer at full size (no library needed). */
export function jpegToPdf(jpeg: Uint8Array, W: number, H: number): Blob {
  const enc = new TextEncoder();
  const parts: BlobPart[] = [];
  const offsets: number[] = [];
  let size = 0;
  const push = (x: string | Uint8Array) => {
    const b = typeof x === "string" ? enc.encode(x) : x;
    parts.push(b as BlobPart);
    size += b.length;
  };
  const obj = (n: number, body: string) => { offsets[n] = size; push(`${n} 0 obj\n${body}\nendobj\n`); };

  push("%PDF-1.4\n");
  obj(1, "<< /Type /Catalog /Pages 2 0 R >>");
  obj(2, "<< /Type /Pages /Kids [3 0 R] /Count 1 >>");
  obj(3, `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${W} ${H}] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>`);
  offsets[4] = size;
  push(`4 0 obj\n<< /Type /XObject /Subtype /Image /Width ${W} /Height ${H} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpeg.length} >>\nstream\n`);
  push(jpeg);
  push("\nendstream\nendobj\n");
  const content = `q ${W} 0 0 ${H} 0 0 cm /Im0 Do Q`;
  obj(5, `<< /Length ${content.length} >>\nstream\n${content}\nendstream`);

  const xref = size;
  let table = "xref\n0 6\n0000000000 65535 f \n";
  for (let i = 1; i <= 5; i++) table += String(offsets[i]).padStart(10, "0") + " 00000 n \n";
  push(table + `trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`);
  return new Blob(parts, { type: "application/pdf" });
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
