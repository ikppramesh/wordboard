import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

export const alt = "Neti Bala Siksha School Radio – Listen • Learn • Think • Grow";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const TIMES: [string, string][] = [["9:05", "Vande Mataram"], ["9:10", "Word of the Day"], ["10:40", "Learning Hour"], ["12:15", "Lunch"], ["2:30", "Life Skills"], ["3:56", "National Anthem"]];

/** Share card for the School Radio link: a radio set with the school logo. */
export default async function Image() {
  const logo = `data:image/png;base64,${(await readFile(join(process.cwd(), "public/logo.png"))).toString("base64")}`;
  const dots = Array.from({ length: 81 });
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "linear-gradient(135deg, #fdf6e3 0%, #f3e2b3 100%)", fontFamily: "sans-serif" }}>
        {/* antenna */}
        <div style={{ position: "absolute", top: 18, right: 250, width: 8, height: 120, background: "#9a9a9a", borderRadius: 4, transform: "rotate(28deg)", display: "flex" }} />
        <div style={{ display: "flex", flexDirection: "column", width: 1080, height: 560, marginTop: 40, borderRadius: 48, padding: 32, background: "linear-gradient(160deg, #c0392b 0%, #8e1f16 60%, #5e140e 100%)", border: "6px solid #3b0c08", boxShadow: "0 20px 40px rgba(0,0,0,.35)" }}>
          {/* head */}
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
              <img src={logo} width={120} height={99} style={{ background: "#fff", borderRadius: 18, padding: 6 }} />
              <div style={{ display: "flex", flexDirection: "column" }}>
                <div style={{ fontSize: 50, fontWeight: 800, color: "#fff4d6", letterSpacing: 3 }}>NETI BALA SIKSHA</div>
                <div style={{ display: "flex", fontSize: 30, fontWeight: 800, color: "#5e140e", background: "#f6c453", borderRadius: 40, padding: "4px 20px", marginTop: 4, alignSelf: "flex-start" }}>SCHOOL RADIO</div>
              </div>
            </div>
            <div style={{ display: "flex", fontSize: 26, fontWeight: 800, color: "#fff", background: "#e53935", borderRadius: 40, padding: "8px 22px", boxShadow: "0 0 24px #ff5252" }}>● ON AIR</div>
          </div>
          {/* main */}
          <div style={{ display: "flex", gap: 28, marginTop: 26, flex: 1 }}>
            <div style={{ display: "flex", flexWrap: "wrap", width: 300, padding: 22, gap: 14, background: "#2a0906", borderRadius: 30, alignContent: "center", justifyContent: "center" }}>
              {dots.map((_, i) => <div key={i} style={{ width: 14, height: 14, borderRadius: 7, background: "#0d0302", display: "flex" }} />)}
            </div>
            <div style={{ display: "flex", flexDirection: "column", flex: 1, gap: 20 }}>
              <div style={{ display: "flex", flexDirection: "column", background: "#0b160f", border: "5px solid #1d0604", borderRadius: 22, padding: "18px 26px", color: "#7dffb0" }}>
                <div style={{ fontSize: 46, fontWeight: 800 }}>Listen • Learn • Think • Grow</div>
                <div style={{ fontSize: 26, color: "#c9f7d8", marginTop: 8 }}>Daily programmes in English, Hindi & Telugu</div>
                <div style={{ display: "flex", gap: 6, marginTop: 14, alignItems: "flex-end", height: 34 }}>
                  {[12, 26, 18, 32, 10, 22, 30, 14, 24, 34, 16, 28, 12, 20, 30, 18].map((h, i) => <div key={i} style={{ width: 16, height: h, background: "#3dff8a", borderRadius: 3, display: "flex" }} />)}
                </div>
              </div>
              <div style={{ display: "flex", position: "relative", justifyContent: "space-around", background: "#f4e2b2", border: "5px solid #3b0c08", borderRadius: 20, padding: "16px 6px" }}>
                {TIMES.map(([t, n]) => (
                  <div key={t} style={{ display: "flex", flexDirection: "column", alignItems: "center", color: "#4a2c10" }}>
                    <div style={{ fontSize: 30, fontWeight: 800 }}>{t}</div>
                    <div style={{ fontSize: 15 }}>{n}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
          <div style={{ display: "flex", justifyContent: "center", fontSize: 24, color: "#f6e9c8", marginTop: 16 }}>netibalasiksha.vercel.app/school-radio</div>
        </div>
      </div>
    ),
    { ...size },
  );
}
