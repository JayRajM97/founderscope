import { ImageResponse } from "next/og";
import { getReading, MOOD_LABEL, formatDateKey } from "@/lib/reading";
import { isDateKey, utcDateKey } from "@/lib/sky";
import { signBySlug } from "@/lib/zodiac";

export const runtime = "nodejs";

const BG = "#0b0a09";
const AMBER = "#ffb238";
const CREAM = "#f3ece0";
const MUTED = "#8a8174";

function Flap({ text, cells, color }: { text: string; cells: number; color: string }) {
  const chars = text.toUpperCase().padEnd(cells, " ").slice(0, cells).split("");
  return (
    <div style={{ display: "flex", gap: 6 }}>
      {chars.map((c, i) => (
        <div
          key={i}
          style={{
            width: 50,
            height: 72,
            borderRadius: 6,
            background: "linear-gradient(#1f1b17 50%, #171411 50%)",
            color,
            fontSize: 46,
            fontWeight: 700,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          {c === " " ? "" : c}
        </div>
      ))}
    </div>
  );
}

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const sign = signBySlug(searchParams.get("sign") ?? "");
  const d = searchParams.get("d");
  const dateKey = isDateKey(d) ? d : utcDateKey();
  const size = { width: 1200, height: 630 };
  const headers = { "Cache-Control": "public, max-age=3600, s-maxage=3600" };

  if (!sign) {
    return new ImageResponse(
      (
        <div style={{ width: "100%", height: "100%", background: BG, display: "flex", flexDirection: "column", justifyContent: "center", padding: 80 }}>
          <div style={{ color: AMBER, fontSize: 30, letterSpacing: 8 }}>FOUNDERSCOPE</div>
          <div style={{ color: CREAM, fontSize: 76, marginTop: 24, lineHeight: 1.05 }}>Your daily horoscope, read by the people who built Silicon Valley.</div>
          <div style={{ color: MUTED, fontSize: 30, marginTop: 36 }}>Real planet positions · Real quotes · Real sources</div>
        </div>
      ),
      { ...size, headers }
    );
  }

  const r = getReading(sign, dateKey);
  const names = r.council.map((c) => c.advisor.short);

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", background: BG, display: "flex", flexDirection: "column", padding: "56px 72px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", color: MUTED, fontSize: 26, letterSpacing: 4 }}>
          <span style={{ color: AMBER }}>FOUNDERSCOPE</span>
          <span>{formatDateKey(dateKey, { month: "short", day: "numeric", year: "numeric" }).toUpperCase()}</span>
        </div>
        <div style={{ color: CREAM, fontSize: 64, marginTop: 28 }}>{`${sign.name}: ${MOOD_LABEL[r.mood]}`}</div>
        <div style={{ color: MUTED, fontSize: 28, marginTop: 6 }}>{`${r.headline} · ${r.sky.moonPhaseName}`}</div>
        <div style={{ display: "flex", flexDirection: "column", gap: 12, marginTop: 40 }}>
          {names.map((n, i) => (
            <div key={n} style={{ display: "flex", alignItems: "center", gap: 20 }}>
              <div style={{ width: 120, color: MUTED, fontSize: 22, letterSpacing: 3 }}>{i === 0 ? "PATRON" : "GUEST"}</div>
              <Flap text={n} cells={16} color={i === 0 ? AMBER : CREAM} />
            </div>
          ))}
        </div>
      </div>
    ),
    { ...size, headers }
  );
}
