"use client";

import { useState } from "react";
import credits from "@/data/photos.json";
import type { Advisor } from "@/lib/advisors";

type Credit = { artist: string; license: string; licenseUrl: string; source: string };
const CREDITS = credits as Record<string, Credit>;

declare global {
  // The single-file preview build injects photos as data URIs here.
  var __FS_PHOTOS: Record<string, string> | undefined;
}

export function photoSrc(id: string): string {
  return globalThis.__FS_PHOTOS?.[id] ?? `/advisors/${id}.jpg`;
}

export function photoCredit(id: string): Credit | undefined {
  return CREDITS[id];
}

/** Round headshot with an initials fallback if the photo fails to load. */
export default function Avatar({ advisor, size = "md" }: { advisor: Advisor; size?: "sm" | "md" | "lg" }) {
  const [failed, setFailed] = useState(false);
  if (failed) {
    return (
      <span className={`badge ${size === "sm" ? "sm" : ""}`} aria-hidden="true">
        {advisor.initials}
      </span>
    );
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img className={`avatar avatar-${size}`} src={photoSrc(advisor.id)} alt={advisor.name} loading="lazy" onError={() => setFailed(true)} />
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
