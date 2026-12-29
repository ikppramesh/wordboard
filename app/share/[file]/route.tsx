import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import sharp from "sharp";
import { AUTHOR, SITE_NAME_TE, isValidDate, prettyDate } from "@/lib/dates";
import { LEVELS, LEVEL_LIST } from "@/lib/levels";
import { courseToday, wordsForDate } from "@/lib/store";
import type { DayWord } from "@/lib/types";

/*
 * Pictures of a day's three words, with the logo.
 *   /share/2026-12-29.jpg        1200×630: the preview WhatsApp shows for a link
 *   /share/2026-12-29-photo.jpg  1080×1350: the Instagram-size photo people send
 *   /share/today.jpg             today's preview, used by pages without a picture of their own
 */
export const dynamic = "force-dynamic";

const TELUGU_FONT = join(process.cwd(), "assets/fonts/Mandali-Regular.ttf");
const CARD = { 1: ["#1f8f4e", "#12603a"], 2: ["#e68a00", "#a85b00"], 3: ["#d63a9a", "#8c1f66"] } as const;
const RAINBOW = "linear-gradient(90deg, #ff5f6d, #ffc371, #79f07c, #35d0e6, #b18cff, #ff5fc8)";

type Pic = { src: string; width: number; height: number };
const dataUrl = (b: Buffer) => `data:image/png;base64,${b.toString("base64")}`;

let assets: Promise<{ font: Buffer; logo: string }> | undefined;
const loadAssets = () =>
  (assets ??= (async () => ({
    font: await readFile(join(process.cwd(), "assets/fonts/Fredoka-SemiBold.ttf")),
    logo: dataUrl(await sharp(join(process.cwd(), "public/logo.png")).resize(480).png().toBuffer()),
  }))().catch((e) => { assets = undefined; throw e; }));

/** Telugu text as a picture: ImageResponse cannot join Telugu letters, sharp (Pango) can. */
async function telugu(text: string, height: number, maxWidth: number, color: string): Promise<Pic | null> {
  try {
    const safe = text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    const { data, info } = await sharp({ text: { text: `<span foreground="${color}">${safe}</span>`, font: "Mandali 40", fontfile: TELUGU_FONT, rgba: true, dpi: 144 } }).png().toBuffer({ resolveWithObject: true });
    const k = Math.min(height / 98, maxWidth / info.width); // 98px is a normal line at this size
    return { src: dataUrl(data), width: Math.round(info.width * k), height: Math.round(info.height * k) };
  } catch (e) {
    console.error("share picture: Telugu text failed", e);
    return null;
  }
}

const Img = ({ p }: { p: Pic | null }) => (p ? <img src={p.src} width={p.width} height={p.height} /> : null);
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
/** Longer words get smaller letters, so every word fits on one line. */
const fit = (word: string, width: number, max: number) => Math.min(max, Math.floor(width / (word.length * 0.6)));

export async function GET(_: Request, { params }: { params: Promise<{ file: string }> }) {
  const m = /^(today|\d{4}-\d{2}-\d{2})(-photo)?\.jpg$/.exec((await params).file);
  const today = courseToday();
  const date = m?.[1] === "today" ? today : m?.[1];
  // Tomorrow's words stay secret until 6:00 AM IST.
  if (!m || !date || !isValidDate(date) || date > today) return new Response("Not found", { status: 404 });
  const all = await wordsForDate(date);
  const words = LEVEL_LIST.map((l) => all[l]).filter((w): w is DayWord => !!w);
  if (!words.length) return new Response("Not found", { status: 404 });

  const photo = !!m[2];
  const { font, logo } = await loadAssets();
  const [W, H] = photo ? [1080, 1350] : [1200, 630];
  const site = await telugu(SITE_NAME_TE, photo ? 76 : 58, 460, "#d81e2c");
  const heading = await telugu("నేటి ఆంగ్ల పదాలు", photo ? 50 : 36, 420, "#ffd2ef");
  const meanings = await Promise.all(words.map((w) => telugu(w.telugu, photo ? 58 : 46, photo ? 860 : 310, "#ffffff")));

  const header = (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", background: "#fff8ec", borderRadius: 28, padding: photo ? "18px 30px" : "10px 26px" }}>
      <div style={{ display: "flex", alignItems: "center" }}>
        <img src={logo} width={photo ? 200 : 140} height={photo ? 160 : 112} />
        <div style={{ display: "flex", flexDirection: "column", marginLeft: 24 }}>
          <Img p={site} />
          <div style={{ fontSize: photo ? 50 : 40, color: "#13235b", marginTop: 4 }}>Neti Bala Siksha</div>
        </div>
      </div>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", color: "#6a3fd1" }}>
        <div style={{ fontSize: photo ? 44 : 38 }}>{`Day ${words[0].day}`}</div>
        <div style={{ fontSize: photo ? 28 : 26, color: "#13235b" }}>{prettyDate(date, { day: "numeric", month: "short", year: "numeric" })}</div>
      </div>
    </div>
  );
  const title = (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", margin: photo ? "20px 0 16px" : "14px 0 12px" }}>
      <div style={{ fontSize: photo ? 62 : 46, color: "#ffe94d", marginRight: 26 }}>Words of the Day</div>
      <Img p={heading} />
    </div>
  );
  const badge = (w: DayWord) => (
    <div style={{ display: "flex", fontSize: photo ? 28 : 24, color: "#13235b", background: "#ffffff", borderRadius: 40, padding: "4px 20px" }}>{`L${w.level} · ${LEVELS[w.level].en}`}</div>
  );

  const png = await new ImageResponse(
    (
      <div style={{ display: "flex", width: "100%", height: "100%", padding: 14, background: RAINBOW, fontFamily: "Fredoka" }}>
        <div style={{ display: "flex", flexDirection: "column", flex: 1, background: "#15171f", borderRadius: 30, padding: photo ? 30 : 20 }}>
          {header}
          {title}
          <div style={{ display: "flex", flexDirection: photo ? "column" : "row", flex: 1, justifyContent: "space-between" }}>
            {words.map((w, i) => (
              <div key={w.level} style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", width: photo ? "100%" : 362, height: photo ? 286 : "100%", borderRadius: 26, padding: photo ? "8px 40px" : "10px 16px", background: `linear-gradient(160deg, ${CARD[w.level][0]}, ${CARD[w.level][1]})`, color: "#ffffff" }}>
                {badge(w)}
                <div style={{ display: "flex", fontSize: fit(w.word, photo ? 880 : 320, photo ? 84 : 68), margin: photo ? "2px 0 10px" : "8px 0 12px" }}>{cap(w.word)}</div>
                <Img p={meanings[i]} />
                {photo && <div style={{ display: "flex", justifyContent: "center", textAlign: "center", fontSize: w.meaning.length > 62 ? 26 : 32, marginTop: 12, color: "#fff4d6" }}>{w.meaning}</div>}
              </div>
            ))}
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: photo ? 29 : 25, color: "#ffffff", marginTop: photo ? 20 : 14 }}>
            <div style={{ display: "flex" }}>{`By ${AUTHOR}`}</div>
            <div style={{ display: "flex", color: "#63e6ff" }}>netibalasiksha.vercel.app</div>
          </div>
        </div>
      </div>
    ),
    { width: W, height: H, fonts: [{ name: "Fredoka", data: font, weight: 600, style: "normal" }] },
  ).arrayBuffer();
  // JPEG keeps it well under the size WhatsApp accepts for a preview.
  const jpg = await sharp(Buffer.from(png)).flatten({ background: "#15171f" }).jpeg({ quality: 86 }).toBuffer();
  return new Response(new Uint8Array(jpg), {
    headers: { "Content-Type": "image/jpeg", "Cache-Control": m[1] === "today" ? "public, max-age=300, s-maxage=300" : "public, max-age=3600, s-maxage=86400" },
  });
}
