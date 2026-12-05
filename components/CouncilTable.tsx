"use client";

import { useEffect, useState } from "react";
import { Die, SlotPhoto, Spin } from "./Avatar";
import SignIcon from "./SignIcon";
import type { CouncilSeat } from "@/lib/reading";
import type { Sign } from "@/lib/zodiac";

// Seat positions on a 300×300 stage: patron at the head, guests on either side below.
const W = 300;
const H = 300;
const SPOTS = [
  { x: 150, y: 52 },
  { x: 54, y: 214 },
  { x: 246, y: 214 },
];
const TABLE = { x: 150, y: 178 };

/**
 * The council as a round table. Seats slide in one after another once `play` turns on;
 * the selected seat gets a spinning ring and its line to the table lights up.
 */
export default function CouncilTable({
  council,
  sign,
  dateLabel,
  play,
  active,
  onPick,
  spin,
  face,
  onRoll,
  onLanded,
}: {
  council: CouncilSeat[];
  sign: Sign;
  dateLabel: string;
  play: boolean;
  active: number;
  onPick: (i: number) => void;
  spin: Spin | null;
  face: number;
  onRoll: () => void;
  onLanded: () => void;
}) {
  // Let the intro finish before the "speaking" ring starts, so the two don't fight.
  const [settled, setSettled] = useState(false);
  useEffect(() => {
    if (!play) return;
    const t = setTimeout(() => setSettled(true), 1300);
    return () => clearTimeout(t);
  }, [play]);

  return (
    <div className={`rt ${play ? "is-playing" : ""} ${settled ? "is-settled" : ""}`}>
      <svg className="rt-lines" viewBox={`0 0 ${W} ${H}`} aria-hidden="true" preserveAspectRatio="none">
        {council.map((seat, i) => (
          <line
            key={seat.advisor.id}
            className={`rt-line ${i === active ? "is-active" : ""}`}
            style={{ "--i": i } as React.CSSProperties}
            x1={TABLE.x}
            y1={TABLE.y}
            x2={SPOTS[i].x}
            y2={SPOTS[i].y}
            pathLength={1}
          />
        ))}
      </svg>

      <div className="rt-table" aria-hidden="true" style={{ top: `${(TABLE.y / H) * 100}%` }}>
        <SignIcon sign={sign} />
        <span className="rt-table-sign">{sign.name}</span>
        <span className="rt-table-date">{dateLabel}</span>
      </div>

      {council.map((seat, i) => (
        <button
          type="button"
          key={i === 0 ? "patron" : seat.advisor.id}
          className={`rt-seat ${seat.kind} ${i === active ? "is-active" : ""}`}
          data-tint={seat.advisor.sign.index % 6}
          style={{ "--i": i, left: `${(SPOTS[i].x / W) * 100}%`, top: `${(SPOTS[i].y / H) * 100}%` } as React.CSSProperties}
          onClick={() => onPick(i)}
          aria-pressed={i === active}
          aria-label={`${seat.advisor.name}, ${seat.kind === "patron" ? "patron" : "guest"}. Show their advice.`}
        >
          <span className="rt-photo">
            <span className="rt-ring" aria-hidden="true" />
            <SlotPhoto advisor={seat.advisor} spin={i === 0 ? spin : null} onLanded={onLanded} />
          </span>
          <span className="rt-label">
            <span className="rt-name">{i === 0 && spin ? "Rolling…" : seat.advisor.name}</span>
            <span className="rt-kind">{seat.kind === "patron" ? "★ Patron" : "Guest"}</span>
          </span>
        </button>
      ))}

      <button type="button" className="roll-btn rt-roll" onClick={onRoll} disabled={!!spin} aria-label="Roll the dice for a new patron">
        <Die rolling={!!spin} face={face} />
        <span>{spin ? "Rolling" : "New patron"}</span>
      </button>
    </div>
  );
}
