"use client";

import pixelArt from "@/data/pixel-emblems.json";
import { useDesign } from "@/lib/useDesign";
import type { Sign } from "@/lib/zodiac";

/**
 * Illustrated emblems for the 12 signs (a ram, a bull, the twins...), drawn on a 64×64 grid.
 * Outlines use the text colour; `--em-fill` and `--em-face` colour the shapes, so each design
 * can paint them its own way. The tiny inline symbols stay in SignIcon.
 */
const F = "var(--em-fill)";
const FACE = "var(--em-face)";
const INK = "currentColor";

function mane() {
  // Scalloped lion's mane: 14 bumps around the head.
  const n = 14;
  let d = "";
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * Math.PI * 2 - Math.PI / 2;
    const mid = ((i - 0.5) / n) * Math.PI * 2 - Math.PI / 2;
    const x = 32 + 21 * Math.cos(a);
    const y = 33 + 21 * Math.sin(a);
    if (i === 0) d += `M${x.toFixed(1)} ${y.toFixed(1)}`;
    else d += `Q${(32 + 28 * Math.cos(mid)).toFixed(1)} ${(33 + 28 * Math.sin(mid)).toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)}`;
  }
  return d + "Z";
}

const ART: Array<() => React.ReactNode> = [
  // Aries: ram with spiral horns
  () => (
    <>
      <path d="M24 26Q32 21 40 26L38.5 45Q32 53 25.5 45Z" fill={F} />
      <path d="M26 26C21 13 6 14 7 27c1 9 12 9 12 2 0-5-6-5-6-1" fill="none" strokeWidth="4.5" />
      <path d="M38 26c5-13 20-12 19 1-1 9-12 9-12 2 0-5 6-5 6-1" fill="none" strokeWidth="4.5" />
      <circle cx="28.5" cy="34" r="1.8" fill={INK} stroke="none" />
      <circle cx="35.5" cy="34" r="1.8" fill={INK} stroke="none" />
      <path d="M29.5 44.5q2.5 2 5 0" fill="none" />
    </>
  ),
  // Taurus: bull's head with a nose ring
  () => (
    <>
      <path d="M21 29C12 27 7 19 9 9c4 8 9 11 16 13M43 29c9-2 14-10 12-20-4 8-9 11-16 13" fill={FACE} />
      <path d="M20 31l-9 1.5 8.5 4.5M44 31l9 1.5-8.5 4.5" fill={F} />
      <path d="M20 26Q32 19 44 26q2.5 15-4 23-8 6-16 0-6.5-8-4-23Z" fill={F} />
      <ellipse cx="32" cy="45" rx="8.5" ry="5.5" fill={FACE} />
      <circle cx="29" cy="45" r="1.3" fill={INK} stroke="none" />
      <circle cx="35" cy="45" r="1.3" fill={INK} stroke="none" />
      <circle cx="26.5" cy="34" r="1.8" fill={INK} stroke="none" />
      <circle cx="37.5" cy="34" r="1.8" fill={INK} stroke="none" />
      <circle cx="32" cy="52.5" r="3.2" fill="none" />
    </>
  ),
  // Gemini: twins holding hands under a star
  () => (
    <>
      <path d="M32 4.5l1.6 3.4 3.7.5-2.7 2.6.7 3.7-3.3-1.8-3.3 1.8.7-3.7-2.7-2.6 3.7-.5z" fill={FACE} />
      <path d="M19 47v9M25 47v9M39 47v9M45 47v9" fill="none" />
      <path d="M13.5 47l2.5-15q6-5 12 0l2.5 15ZM33.5 47l2.5-15q6-5 12 0l2.5 15Z" fill={F} />
      <path d="M28 37h8" fill="none" />
      <circle cx="22" cy="21" r="6.5" fill={FACE} />
      <circle cx="42" cy="21" r="6.5" fill={FACE} />
      <circle cx="20" cy="21" r="1.1" fill={INK} stroke="none" />
      <circle cx="24" cy="21" r="1.1" fill={INK} stroke="none" />
      <circle cx="40" cy="21" r="1.1" fill={INK} stroke="none" />
      <circle cx="44" cy="21" r="1.1" fill={INK} stroke="none" />
    </>
  ),
  // Cancer: crab with raised claws
  () => (
    <>
      <path d="M19 41l-9 3.5M20 45l-7.5 6M23.5 48l-5 6.5M45 41l9 3.5M44 45l7.5 6M40.5 48l5 6.5" fill="none" />
      <path d="M20 36q-9-4-8-15M44 36q9-4 8-15M27 30l-2-8M37 30l2-8" fill="none" />
      <path d="M12 21c-6.5-1.5-7-10-.5-12-.5 4 2 6.5 5.5 5.5.5 4-1.5 6.5-5 6.5ZM52 21c6.5-1.5 7-10 .5-12 .5 4-2 6.5-5.5 5.5-.5 4 1.5 6.5 5 6.5Z" fill={F} />
      <ellipse cx="32" cy="39" rx="15" ry="10" fill={F} />
      <circle cx="25" cy="21.5" r="3" fill={FACE} />
      <circle cx="39" cy="21.5" r="3" fill={FACE} />
      <path d="M28 41q4 3 8 0" fill="none" />
    </>
  ),
  // Leo: lion's face in a scalloped mane
  () => (
    <>
      <path d={mane()} fill={F} />
      <circle cx="22.5" cy="24" r="4" fill={FACE} />
      <circle cx="41.5" cy="24" r="4" fill={FACE} />
      <circle cx="32" cy="35" r="12.5" fill={FACE} />
      <circle cx="27.5" cy="32.5" r="1.8" fill={INK} stroke="none" />
      <circle cx="36.5" cy="32.5" r="1.8" fill={INK} stroke="none" />
      <path d="M29.5 37.5h5L32 40.5Z" fill={INK} />
      <path d="M32 40.5q-2.5 3.5-5 1.5M32 40.5q2.5 3.5 5 1.5" fill="none" />
    </>
  ),
  // Virgo: wheat sheaf tied with a ribbon
  () => (
    <>
      <path d="M32 58V16M32 58Q30 40 18 22M32 58Q34 40 46 22" fill="none" />
      {[
        [32, 12, 0],
        [32, 20, 0],
        [32, 28, 0],
        [17, 18, -38],
        [21, 25, -38],
        [47, 18, 38],
        [43, 25, 38],
      ].map(([x, y, r], i) => (
        <g key={i} transform={`translate(${x} ${y}) rotate(${r})`}>
          <path d="M0 0q-6-1-7-7 6 0 7 7ZM0 0q6-1 7-7-6 0-7 7Z" fill={F} />
        </g>
      ))}
      <path d="M25 44h14v5H25Z" fill={FACE} />
    </>
  ),
  // Libra: balance scales
  () => (
    <>
      <path d="M32 15v35M11 21h42M11 21 5 37M11 21l6 16M53 21l-6 16M53 21l6 16" fill="none" />
      <path d="M4 37q7 10 14 0ZM46 37q7 10 14 0Z" fill={F} />
      <path d="M21 57h22l-5-7H26Z" fill={F} />
      <circle cx="32" cy="12" r="3.5" fill={FACE} />
    </>
  ),
  // Scorpio: scorpion with a curled tail
  () => (
    <>
      <path d="M22 47l-4 6M26 48.5l-2 7M30 47.5l1 7M18 40q-8-2-9-8M19 44q-8 3-10 9" fill="none" />
      <path d="M9 32c-5-2-5-8 0-9.5 0 3 2 5 4 4 0 3.5-1 5.5-4 5.5ZM9 53c-5 2-6-4-2-6 1 3 3 3 5 2 0 3-1 4-3 4Z" fill={F} />
      {[
        [36, 44, 4.2],
        [43, 42, 4],
        [48.5, 37, 3.7],
        [50.5, 30, 3.4],
        [48.5, 23.5, 3.1],
        [43.5, 19.5, 2.9],
      ].map(([x, y, r], i) => (
        <circle key={i} cx={x} cy={y} r={r} fill={F} />
      ))}
      <path d="M40.5 20q-5 1-4.5 7l4.5-3.5Z" fill={FACE} />
      <ellipse cx="25" cy="42" rx="10" ry="6.5" fill={F} />
      <circle cx="18.5" cy="40" r="1.4" fill={INK} stroke="none" />
    </>
  ),
  // Sagittarius: drawn bow and arrow
  () => (
    <>
      <path d="M11 27q28-3 25 28" fill="none" strokeWidth="4.5" />
      <path d="M11 27l9 18 16 10" fill="none" strokeWidth="1.8" />
      <path d="M20 45 53 12" fill="none" />
      <path d="M54 11 42 13.5l8.5 8.5Z" fill={FACE} />
      <path d="M20 45l-8 1 3-5 5 4-1 8-5-3Z" fill={F} />
    </>
  ),
  // Capricorn: sea-goat with swept-back horns over waves
  () => (
    <>
      <path d="M8 59q4-4 8 0t8 0 8 0 8 0 8 0 8 0" fill="none" />
      <path d="M27.5 25C23 13 19 8 11 6c6 6 8 12 10 21M36.5 25C41 13 45 8 53 6c-6 6-8 12-10 21" fill={FACE} />
      <path d="M26 31H15q4 5 11 4.5M38 31h11q-4 5-11 4.5" fill={F} />
      <path d="M25 26q7-5 14 0l-2 20q-5 5-10 0Z" fill={F} />
      <path d="M28.5 47 32 55l3.5-8" fill={FACE} />
      <circle cx="28.5" cy="33" r="1.7" fill={INK} stroke="none" />
      <circle cx="35.5" cy="33" r="1.7" fill={INK} stroke="none" />
    </>
  ),
  // Aquarius: tipped pitcher pouring into waves
  () => (
    <>
      <path d="M8 51l5-4 5 4 5-4 5 4 5-4 5 4 5-4 5 4 5-4 5 4M8 59l5-4 5 4 5-4 5 4 5-4 5 4 5-4 5 4 5-4 5 4" fill="none" />
      <path d="M34 13q13 3 11 31" fill="none" strokeWidth="3.5" />
      <g transform="translate(0 -6) rotate(35 22 32)">
        <path d="M12.5 24q-6 1-4.5 8 1 3 4.5 3" fill="none" />
        <path d="M17 17h10l-1 4q7 5 6.5 13-1 10-10.5 11-9.5-1-10.5-11-.5-8 6.5-13Z" fill={F} />
        <path d="M14.5 13.5h15v3.5h-15Z" fill={FACE} />
      </g>
    </>
  ),
  // Pisces: two fish swimming in a circle, tied together
  () => (
    <>
      <path d="M47 18c11 4 12 18 3 25M17 46C6 42 5 28 14 21" fill="none" strokeDasharray="3 3.5" strokeWidth="2" />
      <path d="M12 20q12-11 25 0-13 11-25 0Z" fill={F} />
      <path d="M37 20l8-7v14Z" fill={FACE} />
      <path d="M52 44q-12-11-25 0 13 11 25 0Z" fill={F} />
      <path d="M27 44l-8-7v14Z" fill={FACE} />
      <circle cx="18" cy="19" r="1.7" fill={INK} stroke="none" />
      <circle cx="46" cy="43" r="1.7" fill={INK} stroke="none" />
    </>
  ),
];

const PIXEL = pixelArt as Record<string, string[]>;
const PIXEL_FILL: Record<string, string> = { o: INK, f: F, w: FACE };

/** 8-bit version for the Pixel design: one rect per run of same-coloured cells. */
function PixelEmblem({ sign, className }: { sign: Sign; className: string }) {
  const rows = PIXEL[sign.slug];
  const rects: React.ReactNode[] = [];
  rows.forEach((row, y) => {
    let x = 0;
    while (x < row.length) {
      const c = row[x];
      let w = 1;
      while (row[x + w] === c) w++;
      if (c !== ".") rects.push(<rect key={`${x}-${y}`} x={x} y={y} width={w} height={1} fill={PIXEL_FILL[c]} />);
      x += w;
    }
  });
  return (
    <svg className={`sign-emblem is-pixel ${className}`} viewBox="0 0 24 24" aria-hidden="true" focusable="false" shapeRendering="crispEdges">
      {rects}
    </svg>
  );
}

export default function SignEmblem({ sign, className = "" }: { sign: Sign; className?: string }) {
  const pixel = useDesign() === "pixel";
  if (pixel) return <PixelEmblem sign={sign} className={className} />;
  const Art = ART[sign.index];
  return (
    <svg
      className={`sign-emblem ${className}`}
      viewBox="0 0 64 64"
      aria-hidden="true"
      focusable="false"
      stroke={INK}
      strokeWidth="3"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <Art />
    </svg>
  );
}
