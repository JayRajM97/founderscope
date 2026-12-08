import { readFile } from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";
import { ADVISORS } from "@/lib/advisors";
import { getReading, MOOD_LABEL, formatDateKey, rolledSeat } from "@/lib/reading";
import { isDateKey, utcDateKey } from "@/lib/sky";
import { signBySlug } from "@/lib/zodiac";

export const runtime = "nodejs";

const BG = "#0b0a09";
const AMBER = "#ffb238";
const CREAM = "#f3ece0";
const MUTED = "#8a8174";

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
  const lead = council.find((c) => c.quote.text.length <= 120) ?? null;
  const out = { ...size, headers: { ...headers } as Record<string, string> };
  if (searchParams.get("download")) out.headers["Content-Disposition"] = `attachment; filename="founderscope-${sign.slug}-${dateKey}.png"`;

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", background: BG, display: "flex", padding: "52px 64px", gap: 48 }}>
        <div style={{ flex: 1, display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", gap: 18, color: MUTED, fontSize: 22, letterSpacing: 4 }}>
            <span style={{ color: AMBER }}>FOUNDERSCOPE</span>
            <span>{formatDateKey(dateKey, { weekday: "short", month: "short", day: "numeric" }).toUpperCase()}</span>
          </div>
          <div style={{ display: "flex", color: AMBER, fontSize: 30, marginTop: 34, letterSpacing: 2 }}>{`${sign.name.toUpperCase()} · ${MOOD_LABEL[r.mood].toUpperCase()}`}</div>
          <div style={{ display: "flex", color: CREAM, fontSize: 60, lineHeight: 1.05, marginTop: 14 }}>{`${r.verdict}.`}</div>
          <div style={{ display: "flex", color: MUTED, fontSize: 24, lineHeight: 1.35, marginTop: 16 }}>{`Because ${r.because}.`}</div>
          {lead && (
            <div style={{ display: "flex", flexDirection: "column", marginTop: "auto", borderLeft: `4px solid ${AMBER}`, paddingLeft: 20 }}>
              <div style={{ display: "flex", color: CREAM, fontSize: 24, lineHeight: 1.35 }}>{`“${lead.quote.text}”`}</div>
              <div style={{ display: "flex", color: MUTED, fontSize: 20, marginTop: 8 }}>{`— ${lead.advisor.name}`}</div>
            </div>
          )}
        </div>
        <div style={{ width: 330, display: "flex", flexDirection: "column", background: "#141210", borderRadius: 24, padding: 28 }}>
          <div style={{ display: "flex", color: MUTED, fontSize: 18, letterSpacing: 4 }}>THE COUNCIL</div>
          {council.map((seat, i) => (
            <div key={seat.advisor.id} style={{ display: "flex", alignItems: "center", gap: 16, marginTop: i === 0 ? 22 : 18 }}>
              {photos[i] ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={photos[i]!}
                  width={88}
                  height={88}
                  style={{ borderRadius: 999, border: `3px solid ${i === 0 ? AMBER : "#2a2622"}`, objectFit: "cover" }}
                  alt=""
                />
              ) : (
                <div style={{ width: 88, height: 88, borderRadius: 999, background: "#2a2622", display: "flex" }} />
              )}
              <div style={{ display: "flex", flexDirection: "column" }}>
                <div style={{ display: "flex", color: i === 0 ? AMBER : MUTED, fontSize: 16, letterSpacing: 3 }}>{i === 0 ? "PATRON" : `GUEST ${i}`}</div>
                <div style={{ display: "flex", color: CREAM, fontSize: 26, marginTop: 4 }}>{seat.advisor.name}</div>
              </div>
            </div>
          ))}
          <div style={{ display: "flex", color: MUTED, fontSize: 17, marginTop: "auto" }}>{`${origin.replace(/^https?:\/\//, "")}/${sign.slug}`}</div>
        </div>
      </div>
    ),
    out
  );
}
