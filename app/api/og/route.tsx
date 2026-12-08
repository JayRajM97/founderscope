import { readFile } from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";
import { ADVISORS } from "@/lib/advisors";
import { getReading, MOOD_LABEL, formatDateKey, rolledSeat } from "@/lib/reading";
import { isDateKey, utcDateKey } from "@/lib/sky";
import { signBySlug } from "@/lib/zodiac";

export const runtime = "nodejs";

const BG = "#fbfaf9";
const AMBER = "#ff3e00";
const CREAM = "#121212";
const MUTED = "#7e7e7d";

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
  // ?c=id,id,id: a council the visitor rerolled, so the image matches what they saw.
  const ids = (searchParams.get("c") ?? "").split(",");
  const council = r.council.map((seat, i) => {
    const a = ADVISORS.find((x) => x.id === ids[i]);
    return a && a.id !== seat.advisor.id ? rolledSeat(r, i, a) : seat;
  });
  const origin = new URL(req.url).origin;
  const photos = await Promise.all(
    council.map((seat) =>
      readFile(path.join(process.cwd(), "public", "advisors", `${seat.advisor.id}.jpg`))
        .then((b) => `data:image/jpeg;base64,${b.toString("base64")}`)
        .catch(() => null),
    ),
  );
  const lead = [...council].sort((x, z) => x.quote.text.length - z.quote.text.length)[0] ?? null;
  const out = { ...size, headers: { ...headers } as Record<string, string> };
  if (searchParams.get("download")) out.headers["Content-Disposition"] = `attachment; filename="founderscope-${sign.slug}-${dateKey}.png"`;

  const PAPER = "#fbfaf9";
  const INK = "#121212";
  const BODY = "#474645";
  const GREY = "#7e7e7d";
  const MOOD_BG: Record<string, string> = { caution: "#ffbb26", opportunity: "#64c6ff", go: "#00ca48", focus: "#ffcd6c", people: "#ff9fd0", reset: "#f2f0ed" };
  const RINGS = ["#ffbb26", "#64c6ff", "#ff58ae"];

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", background: PAPER, display: "flex", padding: "48px 48px 48px 64px", gap: 44 }}>
        <div style={{ flex: 1, display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", gap: 14, fontSize: 18 }}>
            <span style={{ color: INK, fontWeight: 700, letterSpacing: 1 }}>FOUNDERSCOPE</span>
            <span style={{ color: GREY }}>{`·  ${formatDateKey(dateKey, { weekday: "long", month: "long", day: "numeric" })}`}</span>
          </div>
          <div style={{ display: "flex", marginTop: 26 }}>
            <div style={{ display: "flex", background: MOOD_BG[r.mood], color: INK, fontSize: 22, padding: "8px 18px", borderRadius: 999 }}>
              {`${sign.name} · ${MOOD_LABEL[r.mood]}`}
            </div>
          </div>
          <div style={{ display: "flex", color: INK, fontSize: 66, lineHeight: 1.05, marginTop: 24, letterSpacing: -1.5 }}>{`${r.verdict}.`}</div>
          {lead && (
            <div style={{ display: "flex", flexDirection: "column", marginTop: "auto", background: "#fff4d6", borderRadius: 18, padding: "20px 24px" }}>
              <div style={{ display: "flex", color: INK, fontSize: 22, lineHeight: 1.35 }}>{`“${lead.quote.text.length > 170 ? `${lead.quote.text.slice(0, 165).replace(/\s+\S*$/, "")}…` : lead.quote.text}”`}</div>
              <div style={{ display: "flex", color: BODY, fontSize: 17, marginTop: 8 }}>{`— ${lead.advisor.name}`}</div>
            </div>
          )}
        </div>
        <div style={{ width: 380, display: "flex", flexDirection: "column", background: "#fff", border: "2px solid #f2f0ed", borderRadius: 24, padding: 28 }}>
          <div style={{ display: "flex", color: INK, fontSize: 22 }}>{council.some((c) => c.rolled) ? "My rolled council" : "My council"}</div>
          {council.map((seat, i) => (
            <div key={seat.advisor.id} style={{ display: "flex", alignItems: "center", gap: 20, marginTop: i === 0 ? 24 : 30 }}>
              {photos[i] ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={photos[i]!}
                  width={88}
                  height={88}
                  style={{ borderRadius: 999, border: `4px solid ${RINGS[i]}`, objectFit: "cover" }}
                  alt=""
                />
              ) : (
                <div style={{ width: 88, height: 88, borderRadius: 999, background: "#f2f0ed", display: "flex" }} />
              )}
              <div style={{ display: "flex", flexDirection: "column" }}>
                <div style={{ display: "flex", color: "#ff3e00", fontSize: 14, letterSpacing: 1.5 }}>{i === 0 ? "PATRON" : `GUEST ${i}`}</div>
                <div style={{ display: "flex", color: INK, fontSize: 25, marginTop: 4 }}>{seat.advisor.name}</div>
                <div style={{ display: "flex", color: GREY, fontSize: 16, marginTop: 2 }}>{seat.advisor.role}</div>
              </div>
            </div>
          ))}
          <div style={{ display: "flex", flexDirection: "column", marginTop: "auto", borderTop: "2px solid #f2f0ed", paddingTop: 14 }}>
            <div style={{ display: "flex", color: GREY, fontSize: 15 }}>Get your own reading</div>
            <div style={{ display: "flex", color: INK, fontSize: 18, marginTop: 4 }}>founderscope-psi.vercel.app</div>
          </div>
        </div>
      </div>
    ),
    out
  );
}
