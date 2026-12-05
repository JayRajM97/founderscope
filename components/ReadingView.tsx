"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import SplitFlap from "./SplitFlap";
import ShareBar from "./ShareBar";
import DesignSwitcher from "./DesignSwitcher";
import Mascots from "./Mascots";
import PopupScene from "./PopupScene";
import PixelCritters from "./PixelCritters";
import SignIcon from "./SignIcon";
import SignEmblem from "./SignEmblem";
import { PhotoCredit, SlotPhoto } from "./Avatar";
import CouncilSpread, { DieTab, SeatSpin } from "./CouncilSpread";
import { ADVISORS, Advisor, formatBirthday } from "@/lib/advisors";
import { addDays, CouncilSeat, formatDateKey, getReading, MOOD_LABEL, rolledSeat, rollCandidates } from "@/lib/reading";
import { isDateKey, localDateKey } from "@/lib/sky";
import { Sign, SIGNS, signBySlug } from "@/lib/zodiac";

const CELLS = 16;
const VIEW_KEY = "fs-council";
type View = "spread" | "cards";

function shuffle<T>(list: T[]): T[] {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export default function ReadingView({ slug, sharedDate }: { slug: string; sharedDate?: string }) {
  const sign = signBySlug(slug)!;
  const [dateKey, setDateKey] = useState<string | null>(null);
  const [rowsDone, setRowsDone] = useState(0);
  const [skip, setSkip] = useState(false);

  const [today, setToday] = useState<string | null>(null);

  useEffect(() => {
    const t = localDateKey();
    setToday(t);
    // A shared link can open any past day; future days stay locked until they arrive.
    setDateKey(isDateKey(sharedDate) && sharedDate <= t ? sharedDate : t);
  }, [sharedDate]);

  const reading = useMemo(() => (dateKey ? getReading(sign, dateKey) : null), [sign, dateKey]);

  // Council view: tarot spread (default) or the plain card stack, remembered per browser.
  const [view, setView] = useState<View>("spread");
  useEffect(() => {
    if (localStorage.getItem(VIEW_KEY) === "cards") setView("cards");
  }, []);
  function chooseView(v: View) {
    setView(v);
    try {
      localStorage.setItem(VIEW_KEY, v);
    } catch {}
  }

  // Dice: swap anyone at the table for someone who isn't. Just for this visit.
  const [rolled, setRolled] = useState<Record<number, string>>({});
  const [spin, setSpin] = useState<SeatSpin | null>(null);
  const [face, setFace] = useState(5);
  const [flips, setFlips] = useState<number[]>([0, 0, 0]);
  const winner = useRef<Advisor | null>(null);

  const council: CouncilSeat[] = useMemo(() => {
    if (!reading) return [];
    return reading.council.map((seat, i) => {
      const a = rolled[i] && ADVISORS.find((x) => x.id === rolled[i]);
      return a ? rolledSeat(reading, i, a) : seat;
    });
  }, [reading, rolled]);
  const originals = reading ? reading.council.map((s) => s.advisor) : [];

  function setSeat(i: number, id: string | null) {
    setRolled((r) => {
      const next = { ...r };
      if (id) next[i] = id;
      else delete next[i];
      return next;
    });
    setFlips((f) => f.map((n, j) => (j === i ? n + 1 : n)));
  }

  function roll(i: number) {
    if (!reading || spin) return;
    const pool = rollCandidates(council);
    const pick = pool[Math.floor(Math.random() * pool.length)];
    const others = pool.filter((a) => a.id !== pick.id);
    // A long reel of faces whirls past before landing on the winner.
    const filler = [...shuffle(others), ...shuffle(others)].slice(0, 16);
    winner.current = pick;
    // One spare face after the winner lets the reel overshoot and settle back.
    setSpin({ seat: i, strip: [council[i].advisor, ...filler, pick, filler[0] ?? pick], id: Date.now() });
  }

  function landed() {
    const w = winner.current;
    if (!w || !reading || !spin) return;
    const i = spin.seat;
    setSeat(i, w.id === reading.council[i].advisor.id ? null : w.id);
    setSpin(null);
    if (navigator.userActivation?.hasBeenActive) navigator.vibrate?.([10, 40, 20]);
  }

  // The die tumbles through faces while the reel spins.
  useEffect(() => {
    if (!spin) return;
    const t = setInterval(() => setFace(1 + Math.floor(Math.random() * 6)), 90);
    return () => clearInterval(t);
  }, [spin]);

  const isOld = !!(dateKey && today && dateKey !== today);
  const revealed = skip || rowsDone >= 4;

  function goTo(next: string) {
    if (!today || next > today) return;
    setRowsDone(0);
    setDateKey(next);
    setRolled({});
    setFlips([0, 0, 0]);
    setSpin(null);
    // Keep the address shareable on the real site (?d= for past days, clean URL for today).
    if (location.pathname === `/${slug}`) {
      history.replaceState(null, "", next === today ? `/${slug}` : `/${slug}?d=${next}`);
    }
  }

  useEffect(() => {
    // Browsers only allow a buzz after the visitor has tapped something.
    if (rowsDone === 4 && typeof navigator !== "undefined" && navigator.userActivation?.hasBeenActive) navigator.vibrate?.(15);
  }, [rowsDone]);

  const done = () => setRowsDone((n) => n + 1);

  return (
    <main className="page">
      <header className="topbar">
        <Link href="/" className="brand">
          FOUNDERSCOPE
        </Link>
        <div className="topbar-right">
          <span className="topbar-date">{dateKey ? formatDateKey(dateKey, { month: "short", day: "numeric", year: "numeric" }) : ""}</span>
          <DesignSwitcher />
        </div>
      </header>

      {dateKey && today && (
        <nav className="daynav" aria-label="Choose a day">
          <button className="daynav-btn" onClick={() => goTo(addDays(dateKey, -1))} aria-label="Previous day">
            ‹ {formatDateKey(addDays(dateKey, -1), { month: "short", day: "numeric" })}
          </button>
          <span className="daynav-current">{isOld ? formatDateKey(dateKey, { weekday: "short", month: "short", day: "numeric" }) : "Today"}</span>
          <button
            className="daynav-btn"
            onClick={() => goTo(addDays(dateKey, 1))}
            disabled={!isOld}
            aria-label="Next day"
            title={isOld ? undefined : "Tomorrow's reading unlocks at midnight"}
          >
            {isOld ? `${formatDateKey(addDays(dateKey, 1), { month: "short", day: "numeric" })} ›` : "Tomorrow 🔒"}
          </button>
        </nav>
      )}

      <section className="board" aria-live="polite">
        <div className="board-head">
          <span className="board-title">
            <SignIcon sign={sign} className="board-glyph" /> {sign.name.toUpperCase()} ·{" "}
            {isOld && dateKey ? `${formatDateKey(dateKey, { month: "short", day: "numeric" }).toUpperCase()} COUNCIL` : "TODAY'S COUNCIL"}
          </span>
          {!revealed && reading && (
            <button className="skip" onClick={() => setSkip(true)}>
              Skip ▸
            </button>
          )}
        </div>

        {reading ? (
          <div className="board-rows" key={reading.dateKey}>
            <div className="board-row">
              <span className="row-label">FORECAST</span>
              <SplitFlap text={MOOD_LABEL[reading.mood].replace("'", "")} cells={CELLS} tone="amber" skip={skip} onDone={done} />
            </div>
            {council.map((seat, i) => (
              <div className="board-row" key={i}>
                <span className="row-label">{seat.kind === "patron" ? "PATRON" : `GUEST ${i}`}</span>
                <SplitFlap
                  text={seat.advisor.short}
                  cells={CELLS}
                  delay={flips[i] > 0 ? 0 : 500 + i * 650}
                  skip={skip && !flips[i]}
                  onDone={done}
                />
              </div>
            ))}
          </div>
        ) : (
          <div className="board-rows board-loading">Reading the sky…</div>
        )}
      </section>

      {reading && (
        <div className={`reveal ${revealed ? "is-in" : ""}`} aria-hidden={!revealed}>
          {isOld && (
            <p className="notice">
              You&apos;re looking at {formatDateKey(reading.dateKey, { weekday: "long", month: "long", day: "numeric" })}. Past readings
              never change.{" "}
              <button className="linklike" onClick={() => today && goTo(today)}>
                Back to today →
              </button>
            </p>
          )}

          <section className="forecast">
            <Mascots variant="small" />
            <PopupScene variant="small" />
            <PixelCritters variant="small" />
            <span className="forecast-emblem" data-el={sign.element}>
              <SignEmblem sign={sign} />
            </span>
            <p className="kicker">
              {reading.sky.moonPhaseEmoji} {reading.sky.moonPhaseName} · Moon in {reading.sky.moonSign.name}
              {reading.sky.mercuryRetrograde ? " · ☿ Retrograde" : ""}
            </p>
            <h1 className="headline">{reading.headline}.</h1>
            <div className="mood-line">
              <span className={`pill mood-${reading.mood}`}>{MOOD_LABEL[reading.mood]}</span>
              <span className="energy" aria-label={`Energy ${reading.energy} of 5`}>
                {[1, 2, 3, 4, 5].map((n) => (
                  <i key={n} className={n <= reading.energy ? "on" : ""} />
                ))}
              </span>
            </div>
            {reading.horoscope.map((p, i) => (
              <p className="horoscope" key={i}>
                {p}
              </p>
            ))}
          </section>

          <section className="council">
            <div className="council-head">
              <h2 className="section-title">What your council says</h2>
              <div className="view-toggle" role="group" aria-label="Council view">
                <button type="button" aria-pressed={view === "spread"} onClick={() => chooseView("spread")}>
                  Tarot
                </button>
                <button type="button" aria-pressed={view === "cards"} onClick={() => chooseView("cards")}>
                  Cards
                </button>
              </div>
            </div>

            {view === "spread" ? (
              <CouncilSpread
                key={reading.dateKey}
                council={council}
                originals={originals}
                sign={sign}
                isOld={isOld}
                play={revealed}
                spin={spin}
                face={face}
                flips={flips}
                onRoll={roll}
                onLanded={landed}
                onReset={(i) => setSeat(i, null)}
              />
            ) : (
              council.map((seat, i) => (
                <SeatCard
                  key={i}
                  seat={seat}
                  index={i}
                  sign={sign}
                  isOld={isOld}
                  spin={spin}
                  face={face}
                  pop={flips[i] > 0}
                  original={originals[i]}
                  onRoll={roll}
                  onLanded={landed}
                  onReset={() => setSeat(i, null)}
                />
              ))
            )}
          </section>

          <section className="stats">
            <div className="stat">
              <span className="stat-label">Lucky number</span>
              <span className="stat-value">{reading.luckyNumber}</span>
            </div>
            <div className="stat">
              <span className="stat-label">Power hour</span>
              <span className="stat-value">{reading.powerHour}</span>
            </div>
            <div className="stat">
              <span className="stat-label">Lucky metric</span>
              <span className="stat-value">{reading.luckyMetric}</span>
            </div>
            <div className="stat">
              <span className="stat-label">Co-founder match</span>
              <span className="stat-value">
                <SignIcon sign={reading.cofounder} /> {reading.cofounder.name}
              </span>
            </div>
            <div className="stat stat-wide">
              <span className="stat-label">Avoid today</span>
              <span className="stat-value">{reading.avoid}</span>
            </div>
          </section>

          <ShareBar reading={reading} />

          <nav className="other-signs" aria-label="Other signs">
            {SIGNS.filter((s) => s.slug !== sign.slug).map((s) => (
              <Link key={s.slug} href={`/${s.slug}`}>
                <SignEmblem sign={s} /> {s.name}
              </Link>
            ))}
          </nav>
        </div>
      )}
    </main>
  );
}

function SeatCard({
  seat,
  index,
  sign,
  isOld,
  spin,
  face,
  pop,
  original,
  onRoll,
  onLanded,
  onReset,
}: {
  seat: CouncilSeat;
  index: number;
  sign: Sign;
  isOld: boolean;
  spin: SeatSpin | null;
  face: number;
  pop: boolean;
  original: Advisor;
  onRoll: (i: number) => void;
  onLanded: () => void;
  onReset: () => void;
}) {
  const rolling = spin?.seat === index;
  const label = seat.kind === "guest" ? (seat.rolled ? "Rolled guest" : "Guest") : seat.rolled ? "Rolled patron" : `Patron of ${sign.name}`;
  return (
    <div className="seat-wrap">
      <DieTab seat={seat} index={index} spin={spin} face={face} onRoll={onRoll} />
      <article
        key={seat.advisor.id}
        className={`seat ${pop ? "pop" : ""} ${rolling ? "is-rolling" : ""}`}
        data-tint={seat.advisor.sign.index % 6}
      >
        <div className="seat-head">
          <SlotPhoto advisor={seat.advisor} spin={rolling ? spin : null} onLanded={onLanded} />
          <div className="seat-id">
            <div className="seat-name">
              {rolling ? "Rolling…" : seat.advisor.name}
              <span className={`seat-kind ${seat.kind}`}>{label}</span>
            </div>
            <div className="seat-meta">
              {seat.advisor.role} · <SignIcon sign={seat.advisor.sign} /> {seat.advisor.sign.name}, b. {formatBirthday(seat.advisor.born)}
            </div>
          </div>
        </div>
        {(seat.kind === "guest" || seat.rolled) && (
          <p className="seat-why">
            {seat.why}
            {seat.rolled && (
              <>
                {" "}
                <button type="button" className="linklike" onClick={onReset}>
                  Bring back {original.name}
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
    </div>
  );
}
