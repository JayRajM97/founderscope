"use client";

import { useEffect, useRef, useState } from "react";

import { Die, PhotoCredit, SlotPhoto, Spin } from "./Avatar";
import SignIcon from "./SignIcon";
import SignEmblem from "./SignEmblem";
import { formatBirthday } from "@/lib/advisors";
import type { Advisor } from "@/lib/advisors";
import { CouncilSeat, MOOD_LABEL, SEAT_TITLE } from "@/lib/reading";
import type { Sign } from "@/lib/zodiac";

const NUMERALS = ["I", "II", "III"];

export type SeatSpin = Spin & { seat: number };

/** Deals a card the first time it scrolls into view, so nobody misses the flip. */
function useDealt(play: boolean) {
  const ref = useRef<HTMLDivElement>(null);
  const [dealt, setDealt] = useState(false);
  useEffect(() => {
    if (!play || dealt || !ref.current) return;
    if (typeof IntersectionObserver === "undefined") return setDealt(true);
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setDealt(true);
          io.disconnect();
        }
      },
      { threshold: 0.25 },
    );
    io.observe(ref.current);
    return () => io.disconnect();
  }, [play, dealt]);
  return [ref, dealt] as const;
}

function TarotSlot({ play, index, kind, children }: { play: boolean; index: number; kind: string; children: React.ReactNode }) {
  const [ref, dealt] = useDealt(play);
  return (
    <div ref={ref} className={`tarot ${kind} ${dealt ? "is-dealt" : ""}`} style={{ "--i": index } as React.CSSProperties}>
      {children}
    </div>
  );
}

/** Pill that sits on a card's top edge, half outside it: rolls a new person into that seat. */
export function DieTab({
  seat,
  index,
  spin,
  face,
  onRoll,
}: {
  seat: CouncilSeat;
  index: number;
  spin: SeatSpin | null;
  face: number;
  onRoll: (i: number) => void;
}) {
  const mine = spin?.seat === index;
  const role = seat.kind === "patron" ? "patron" : "guest";
  return (
    <button
      type="button"
      className={`die-tab ${mine ? "is-rolling" : ""}`}
      onClick={() => onRoll(index)}
      disabled={!!spin}
      aria-label={`Roll the dice for a new ${role}`}
      title={`Roll a new ${role}`}
    >
      <Die rolling={mine} face={mine ? face : 5} />
      <span>{mine ? "Rolling" : "Reroll"}</span>
    </button>
  );
}

/**
 * The council as a tarot spread: the patron card across the top, the two guests below.
 * Cards are dealt face-down and flip over one after another once `play` turns on.
 */
export default function CouncilSpread({
  council,
  originals,
  sign,
  isOld,
  play,
  spin,
  face,
  flips,
  onRoll,
  onLanded,
  onReset,
}: {
  council: CouncilSeat[];
  originals: Advisor[];
  sign: Sign;
  isOld: boolean;
  play: boolean;
  spin: SeatSpin | null;
  face: number;
  flips: number[];
  onRoll: (i: number) => void;
  onLanded: () => void;
  onReset: (i: number) => void;
}) {
  return (
    <div className="spread">
      {council.map((seat, i) => {
        const rolling = spin?.seat === i;
        const title = seat.kind === "patron" ? "The Patron" : SEAT_TITLE[seat.mood];
        return (
          <TarotSlot key={i} play={play} index={i} kind={seat.kind}>
            <DieTab seat={seat} index={i} spin={spin} face={face} onRoll={onRoll} />
            <div className="tarot-inner">
              <article
                key={seat.advisor.id}
                className={`tarot-front ${flips[i] ? "pop" : ""} ${rolling ? "is-rolling" : ""}`}
                data-tint={seat.advisor.sign.index % 6}
              >
                <header className="tarot-band">
                  <span className="tarot-num">{NUMERALS[i]}</span>
                  <span className="tarot-title">{title}</span>
                  <span className="tarot-mood">{seat.kind === "patron" ? `of ${sign.name}` : MOOD_LABEL[seat.mood]}</span>
                </header>

                <div className="tarot-hero">
                  <span className="tarot-photo">
                    <SlotPhoto advisor={seat.advisor} spin={rolling ? spin : null} onLanded={onLanded} />
                  </span>
                  <div className="tarot-id">
                    <div className="tarot-name">{rolling ? "Rolling…" : seat.advisor.name}</div>
                    <div className="tarot-meta">
                      {seat.advisor.role}
                      <br />
                      <SignIcon sign={seat.advisor.sign} /> {seat.advisor.sign.name}, b. {formatBirthday(seat.advisor.born)}
                    </div>
                    {seat.rolled && <span className="tarot-rolled">🎲 Rolled in</span>}
                  </div>
                </div>

                {(seat.kind === "guest" || seat.rolled) && (
                  <p className="seat-why">
                    {seat.why}
                    {seat.rolled && (
                      <>
                        {" "}
                        <button type="button" className="linklike" onClick={() => onReset(i)}>
                          Bring back {originals[i].name}
                        </button>
                      </>
                    )}
                  </p>
                )}

                <div className="seat-body">
                  <blockquote className={`quote ${seat.quote.text.length > 160 ? "long" : ""}`}>
                    <p>“{seat.quote.text}”</p>
                    <footer>
                      <a href={seat.quote.url} target="_blank" rel="noopener noreferrer">
                        {seat.quote.source} ↗
                      </a>
                    </footer>
                  </blockquote>
                  <div className="move">
                    <span className="move-label">{isOld ? "Your move that day" : "Your move today"}</span>
                    <p>{seat.quote.apply}</p>
                  </div>
                </div>
                <PhotoCredit id={seat.advisor.id} />
              </article>

              <div className="tarot-back" aria-hidden="true">
                <span className="tarot-back-mark">
                  <SignEmblem sign={sign} />
                </span>
                <span className="tarot-back-word">{NUMERALS[i]}</span>
              </div>
            </div>
          </TarotSlot>
        );
      })}
    </div>
  );
}
