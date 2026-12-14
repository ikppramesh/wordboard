import { deliver, jpegToPdf } from "./shareCard";
import type { WrongAnswer } from "@/lib/spellbee";

export type Report = { name: string; title: string; sub: string; scoreText: string; total: number; answered: number; right: number; wrong: WrongAnswer[] };

function draw(r: Report): HTMLCanvasElement {
  const W = 1000, pad = 50;
  const c = document.createElement("canvas");
  const measure = c.getContext("2d")!;
  const wrap = (ctx: CanvasRenderingContext2D, t: string, w: number) => {
    const out: string[] = []; let line = "";
    for (const word of t.split(/\s+/)) { const x = line ? line + " " + word : word; if (ctx.measureText(x).width > w && line) { out.push(line); line = word; } else line = x; }
    if (line) out.push(line); return out;
  };
  measure.font = "26px sans-serif";
  const blocks = r.wrong.map((w) => ({ q: wrap(measure, w.q, W - 2 * pad - 40), a: `✔ ${w.a}   ✘ ${w.given}` }));
  const H = 520 + blocks.reduce((h, b) => h + b.q.length * 34 + 46, 0) + (r.wrong.length ? 60 : 40);
  c.width = W; c.height = H;
  const x = c.getContext("2d")!;
  x.fillStyle = "#fff"; x.fillRect(0, 0, W, H);
  x.fillStyle = "#1f3a2e"; x.fillRect(0, 0, W, 150);
  x.fillStyle = "#fff"; x.font = "bold 40px sans-serif"; x.fillText("Neti Bala Siksha", pad, 70);
  x.font = "26px sans-serif"; x.fillText(r.title, pad, 115);
  x.fillStyle = "#222"; x.font = "bold 38px sans-serif"; x.fillText(r.name, pad, 220);
  x.fillStyle = "#555"; x.font = "26px sans-serif"; x.fillText(r.sub, pad, 262);
  x.fillStyle = "#f4f0e2"; x.fillRect(pad, 290, W - 2 * pad, 130);
  x.fillStyle = "#1f3a2e"; x.font = "bold 64px sans-serif"; x.fillText(`${r.scoreText} / ${r.total}`, pad + 30, 375);
  x.fillStyle = "#333"; x.font = "26px sans-serif";
  x.fillText(`${r.answered} answered · ${r.right} right · ${r.wrong.length} wrong`, pad, 465);
  let y = 520;
  if (r.wrong.length) {
    x.font = "bold 28px sans-serif"; x.fillStyle = "#b3261e"; x.fillText("Words to practise", pad, y); y += 20;
    for (const b of blocks) {
      x.font = "26px sans-serif"; x.fillStyle = "#222";
      for (const l of b.q) { y += 34; x.fillText(l, pad + 20, y); }
      y += 36; x.fillStyle = "#555"; x.fillText(b.a, pad + 20, y); y += 10;
    }
  } else { x.fillStyle = "#1f7a3a"; x.font = "bold 28px sans-serif"; x.fillText("🎉 No wrong answers. Well done!", pad, y); }
  x.fillStyle = "#888"; x.font = "20px sans-serif"; x.fillText("netibalasiksha.vercel.app", pad, H - 24);
  return c;
}

export async function saveReport(r: Report, share: boolean) {
  const c = draw(r);
  const jpeg = Uint8Array.from(atob(c.toDataURL("image/jpeg", 0.92).split(",")[1]), (ch) => ch.charCodeAt(0));
  const file = `weekly-test-report-${r.name.replace(/\W+/g, "-").toLowerCase()}.pdf`;
  await deliver(jpegToPdf(jpeg, c.width, c.height), file, "application/pdf", share, `📝 ${r.title}: ${r.name} scored ${r.scoreText} / ${r.total}`);
}
