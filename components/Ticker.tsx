"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { getAllReadings, MOOD_LABEL, Reading } from "@/lib/reading";
import { localDateKey } from "@/lib/sky";
import SignIcon from "./SignIcon";

/** Stock-ticker strip: every sign's mood and patron for today. */
export default function Ticker() {
  const [readings, setReadings] = useState<Reading[] | null>(null);

  useEffect(() => {
    setReadings(getAllReadings(localDateKey()));
  }, []);

  const items = readings ?? [];
  const row = (dup: boolean) =>
    items.map((r) => (
      <Link key={(dup ? "b" : "a") + r.sign.slug} href={`/${r.sign.slug}`} className="tick" tabIndex={dup ? -1 : 0}>
        <SignIcon sign={r.sign} className="tick-glyph" />
        <span className="tick-sign">{r.sign.name.toUpperCase()}</span>
        <span className={`tick-mood mood-${r.mood}`}>
          {r.energy >= 4 ? "▲" : r.energy <= 2 ? "▼" : "◆"} {MOOD_LABEL[r.mood]}
        </span>
        <span className="tick-who">{r.council[0].advisor.short}</span>
      </Link>
    ));

  return (
    <div className="ticker" aria-label="Today's readings for every sign">
      <div className="ticker-track">
        {readings ? (
          <>
            {row(false)}
            <span aria-hidden="true" className="ticker-dup">
              {row(true)}
            </span>
          </>
        ) : (
          <span className="tick">READING THE SKY…</span>
        )}
      </div>
    </div>
  );
}
