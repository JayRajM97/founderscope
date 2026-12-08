import type { Mood } from "./advisors";
import type { CouncilSeat, Reading } from "./reading";
import { formatDateKey, MOOD_LABEL } from "./reading";

/**
 * Draws the shareable reading card (1200×630, the size X and LinkedIn expect) in the browser,
 * in the Storybook look: cream paper, ink type, flat primary accents.
 * Drawing it client-side means it works anywhere the page runs and always matches a rerolled council.
 */
export const SHARE_W = 1200;
export const SHARE_H = 630;

const INK = "#121212";
const BODY = "#474645";
const MUTED = "#7e7e7d";
const PAPER = "#fbfaf9";
const HAIR = "#f2f0ed";
const ORANGE = "#ff3e00";
const MOOD_BG: Record<Mood, string> = {
  caution: "#ffbb26",
  opportunity: "#64c6ff",
  go: "#00ca48",
  focus: "#ffcd6c",
  people: "#ff9fd0",
  reset: "#f2f0ed",
};
const RINGS = ["#ffbb26", "#64c6ff", "#ff58ae"];

function cssFont(name: string, fallback: string) {
  const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return v ? `${v}, ${fallback}` : fallback;
}

function wrap(ctx: CanvasRenderingContext2D, text: string, width: number, maxLines: number): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let line = "";
  for (const w of words) {
    const next = line ? `${line} ${w}` : w;
    if (ctx.measureText(next).width <= width || !line) line = next;
    else {
      lines.push(line);
      line = w;
    }
  }
  if (line) lines.push(line);
  if (lines.length > maxLines) {
    const kept = lines.slice(0, maxLines);
    let last = kept[maxLines - 1];
    while (ctx.measureText(`${last}…`).width > width && last.includes(" ")) last = last.slice(0, last.lastIndexOf(" "));
    kept[maxLines - 1] = `${last}…`;
    return kept;
  }
  return lines;
}

function rr(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function star(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number, color: string) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rad = i % 2 ? r * 0.45 : r;
    ctx.lineTo(cx + rad * Math.cos(a), cy + rad * Math.sin(a));
  }
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.5;
  ctx.lineJoin = "round";
  ctx.stroke();
}

export async function drawShareImage(
  reading: Reading,
  council: CouncilSeat[],
  photoSrc: (id: string) => string,
  site: string,
): Promise<Blob> {
  const display = cssFont("--font-display", "Arial Narrow, Arial, sans-serif");
  const sans = cssFont("--font-sans", "Inter, Helvetica, Arial, sans-serif");
  await Promise.all(
    [`500 64px ${display}`, `400 24px ${sans}`, `600 24px ${sans}`, `700 16px ${sans}`].map((f) => document.fonts?.load(f).catch(() => null)),
  );
  const photos = await Promise.all(council.map((s) => loadImage(photoSrc(s.advisor.id))));

  const canvas = document.createElement("canvas");
  canvas.width = SHARE_W;
  canvas.height = SHARE_H;
  const ctx = canvas.getContext("2d")!;
  ctx.textBaseline = "alphabetic";

  // paper + confetti
  ctx.fillStyle = PAPER;
  ctx.fillRect(0, 0, SHARE_W, SHARE_H);
  for (const [x, y, r, c] of [
    [690, 58, 7, "#ff58ae"],
    [40, 600, 9, "#64c6ff"],
    [716, 600, 6, "#00c978"],
    [24, 40, 5, "#ffbb26"],
  ] as const) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = c;
    ctx.fill();
  }
  star(ctx, 712, 128, 16, "#ffbb26");

  const L = 64;
  const textW = 600;

  // brand + date
  ctx.font = `700 18px ${sans}`;
  ctx.fillStyle = INK;
  ctx.fillText("FOUNDERSCOPE", L, 78);
  const bw = ctx.measureText("FOUNDERSCOPE").width;
  ctx.font = `500 18px ${sans}`;
  ctx.fillStyle = MUTED;
  ctx.fillText(`  ·  ${formatDateKey(reading.dateKey, { weekday: "long", month: "long", day: "numeric" })}`, L + bw, 78);

  // sign + mood pill
  const pill = `${reading.sign.name} · ${MOOD_LABEL[reading.mood]}`;
  ctx.font = `600 22px ${sans}`;
  const pw = ctx.measureText(pill).width + 36;
  rr(ctx, L, 104, pw, 44, 22);
  ctx.fillStyle = MOOD_BG[reading.mood];
  ctx.fill();
  ctx.fillStyle = INK;
  ctx.fillText(pill, L + 18, 134);

  // verdict
  ctx.font = `500 70px ${display}`;
  if ("fontStretch" in ctx) (ctx as CanvasRenderingContext2D & { fontStretch: string }).fontStretch = "semi-condensed";
  ctx.fillStyle = INK;
  let y = 230;
  for (const line of wrap(ctx, `${reading.verdict}.`, textW, 3)) {
    ctx.fillText(line, L, y);
    y += 72;
  }
  if ("fontStretch" in ctx) (ctx as CanvasRenderingContext2D & { fontStretch: string }).fontStretch = "normal";

  // the shortest quote at the table, sitting on the bottom of the left column
  const lead = [...council].sort((x, z) => x.quote.text.length - z.quote.text.length)[0];
  if (lead) {
    ctx.font = `500 24px ${sans}`;
    const room = SHARE_H - 48 - (y + 18); // space left under the headline
    const maxLines = Math.max(2, Math.min(4, Math.floor((room - 74) / 32)));
    const qLines = wrap(ctx, `“${lead.quote.text}”`, textW - 52, maxLines);
    const boxH = 38 + qLines.length * 32 + 34;
    const top = SHARE_H - 48 - boxH;
    rr(ctx, L, top, textW, boxH, 18);
    ctx.fillStyle = "#fff4d6";
    ctx.fill();
    ctx.save();
    rr(ctx, L, top, textW, boxH, 18);
    ctx.clip();
    ctx.fillStyle = "#ffbb26";
    ctx.fillRect(L, top, 8, boxH);
    ctx.restore();
    ctx.fillStyle = INK;
    let qy = top + 46;
    for (const line of qLines) {
      ctx.fillText(line, L + 28, qy);
      qy += 32;
    }
    ctx.font = `600 17px ${sans}`;
    ctx.fillStyle = BODY;
    ctx.fillText(`— ${lead.advisor.name}`, L + 28, qy + 6);
  }

  // council card
  const cx = 772;
  const cy = 48;
  const cw = 380;
  const ch = SHARE_H - 96;
  rr(ctx, cx, cy, cw, ch, 24);
  ctx.fillStyle = "#ffffff";
  ctx.fill();
  ctx.strokeStyle = HAIR;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.font = `600 22px ${sans}`;
  ctx.fillStyle = INK;
  ctx.fillText(council.some((c) => c.rolled) ? "My rolled council" : "My council", cx + 28, cy + 50);

  council.forEach((seat, i) => {
    const rowY = cy + 82 + i * 124;
    const px = cx + 28;
    const size = 84;
    // ring, white gap, photo
    ctx.beginPath();
    ctx.arc(px + size / 2, rowY + size / 2, size / 2 + 5, 0, Math.PI * 2);
    ctx.fillStyle = RINGS[i];
    ctx.fill();
    ctx.beginPath();
    ctx.arc(px + size / 2, rowY + size / 2, size / 2 + 1.5, 0, Math.PI * 2);
    ctx.fillStyle = "#fff";
    ctx.fill();
    ctx.save();
    ctx.beginPath();
    ctx.arc(px + size / 2, rowY + size / 2, size / 2 - 1, 0, Math.PI * 2);
    ctx.clip();
    const img = photos[i];
    if (img) ctx.drawImage(img, px, rowY, size, size);
    else {
      ctx.fillStyle = HAIR;
      ctx.fillRect(px, rowY, size, size);
      ctx.fillStyle = INK;
      ctx.font = `600 30px ${sans}`;
      const ini = seat.advisor.name.split(" ").map((p) => p[0]).slice(0, 2).join("");
      ctx.fillText(ini, px + size / 2 - ctx.measureText(ini).width / 2, rowY + size / 2 + 11);
    }
    ctx.restore();

    const tx = px + size + 22;
    const tw = cw - (tx - cx) - 20;
    ctx.font = `700 14px ${sans}`;
    ctx.fillStyle = ORANGE;
    ctx.fillText(seat.kind === "patron" ? "PATRON" : `GUEST ${i}`, tx, rowY + 26);
    ctx.font = `600 25px ${sans}`;
    ctx.fillStyle = INK;
    ctx.fillText(wrap(ctx, seat.advisor.name, tw, 1)[0], tx, rowY + 56);
    ctx.font = `400 16px ${sans}`;
    ctx.fillStyle = MUTED;
    ctx.fillText(wrap(ctx, seat.advisor.role, tw, 1)[0], tx, rowY + 80);
  });

  // footer: where to get your own
  ctx.strokeStyle = HAIR;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(cx + 28, cy + ch - 74);
  ctx.lineTo(cx + cw - 28, cy + ch - 74);
  ctx.stroke();
  ctx.font = `500 15px ${sans}`;
  ctx.fillStyle = MUTED;
  ctx.fillText("Get your own reading", cx + 28, cy + ch - 46);
  ctx.font = `600 18px ${sans}`;
  ctx.fillStyle = INK;
  ctx.fillText(site, cx + 28, cy + ch - 22);

  return new Promise((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("toBlob"))), "image/png"));
}
