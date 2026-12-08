"use client";

import { useState } from "react";
import credits from "@/data/photos.json";
import type { Advisor } from "@/lib/advisors";
import { useDesign } from "@/lib/useDesign";

type Credit = { artist: string; license: string; licenseUrl: string; source: string };
const CREDITS = credits as Record<string, Credit>;

declare global {
  // The single-file preview build injects photos as data URIs here.
  var __FS_PHOTOS: Record<string, string> | undefined;
}

export function photoSrc(id: string, pixel = false): string {
  if (pixel) return globalThis.__FS_PHOTOS?.[`${id}@px`] ?? `/advisors/pixel/${id}.png`;
  return globalThis.__FS_PHOTOS?.[id] ?? `/advisors/${id}.jpg`;
}

export function photoCredit(id: string): Credit | undefined {
  return CREDITS[id];
}

/** Round headshot with an initials fallback if the photo fails to load. */
export default function Avatar({
  advisor,
  size = "md",
  eager = false,
}: {
  advisor: Advisor;
  size?: "sm" | "md" | "lg";
  eager?: boolean;
}) {
  const [failed, setFailed] = useState(false);
  // The Pixel design swaps every headshot for a 32×32 8-bit version.
  const pixel = useDesign() === "pixel";
  if (failed) {
    return (
      <span className={`badge ${size === "sm" ? "sm" : ""}`} aria-hidden="true">
        {advisor.initials}
      </span>
    );
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img className={`avatar avatar-${size} ${pixel ? "is-pixel" : ""}`} src={photoSrc(advisor.id, pixel)} alt={advisor.name} loading={eager ? "eager" : "lazy"} onError={() => setFailed(true)} />
  );
}

export function PhotoCredit({ id }: { id: string }) {
  const c = CREDITS[id];
  if (!c) return null;
  return (
    <a className="photo-credit" href={c.source} target="_blank" rel="noopener noreferrer">
      Photo: {c.artist}, {c.license}
    </a>
  );
}

export type Spin = { strip: Advisor[]; id: number; delay?: number };

/**
 * A headshot that can turn into a slot-machine reel: faces whirl past, slow down,
 * overshoot a touch and settle on the second-to-last face (the last is spare overshoot room).
 */
export function SlotPhoto({ advisor, spin, onLanded }: { advisor: Advisor; spin: Spin | null; onLanded?: () => void }) {
  if (!spin) return <Avatar advisor={advisor} size="lg" />;
  return (
    <span className="slot" aria-hidden="true">
      <span className="slot-strip" key={spin.id} style={{ "--n": spin.strip.length, animationDelay: `${spin.delay ?? 0}ms` } as React.CSSProperties} onAnimationEnd={onLanded}>
        {spin.strip.map((a, i) => (
          <Avatar key={i} advisor={a} size="lg" eager />
        ))}
      </span>
    </span>
  );
}

/** Plain-SVG die whose face changes while it tumbles. */
export function Die({ rolling, face = 5 }: { rolling: boolean; face?: number }) {
  const pips: Record<number, [number, number][]> = {
    1: [[12, 12]],
    2: [[8, 8], [16, 16]],
    3: [[7, 7], [12, 12], [17, 17]],
    4: [[8, 8], [16, 8], [8, 16], [16, 16]],
    5: [[7, 7], [17, 7], [12, 12], [7, 17], [17, 17]],
    6: [[8, 6.5], [16, 6.5], [8, 12], [16, 12], [8, 17.5], [16, 17.5]],
  };
  return (
    <svg className={`die ${rolling ? "is-rolling" : ""}`} viewBox="0 0 24 24" aria-hidden="true">
      <rect x="2.5" y="2.5" width="19" height="19" rx="5" />
      {pips[face].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r="1.9" />
      ))}
    </svg>
  );
}
