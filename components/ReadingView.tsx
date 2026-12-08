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
import SkyWheel from "./SkyWheel";
import { Die, PhotoCredit, SlotPhoto, Spin } from "./Avatar";
import { ADVISORS, Advisor, formatBirthday } from "@/lib/advisors";
import { addDays, CouncilSeat, formatDateKey, getReading, MOOD_LABEL, Reading, rolledSeat, rollCandidates } from "@/lib/reading";
import { isDateKey, localDateKey } from "@/lib/sky";
import { setSoundOn, soundOn, subscribeSound, unlock } from "@/lib/flapSound";
import { Sign, SIGNS, signBySlug } from "@/lib/zodiac";

const CELLS = 16;

type SeatSpin = Spin & { seat: number };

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
  // Once the reading is shown it stays shown, even while the board replays.
  const [shown, setShown] = useState(false);
  const revealed = shown || skip || rowsDone >= 4;
  useEffect(() => {
    if (skip || rowsDone >= 4) setShown(true);
  }, [skip, rowsDone]);

  // Board sound: on by default, remembered per browser. Turning it on replays the board so you hear it.
  const [sound, setSound] = useState(true);
  const [replay, setReplay] = useState(0);
  useEffect(() => {
    setSound(soundOn());
    const off = subscribeSound(() => setSound(soundOn()));
    return () => {
      off();
    };
  }, []);
  function toggleSound() {
    const next = !sound;
    setSoundOn(next);
    if (next) {
      unlock();
      setSkip(false);
      setRowsDone(0);
      setReplay((n) => n + 1);
    }
  }

  function goTo(next: string) {
    if (!today || next > today) return;
    setRowsDone(0);
    setShown(false);
    setSkip(false);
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
          <span className="board-actions">
            <button
              type="button"
              className="skip sound-btn"
              onClick={toggleSound}
              aria-pressed={sound}
              aria-label={sound ? "Mute the board" : "Turn board sound on"}
              title={sound ? "Mute" : "Sound on (replays the board)"}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" />
                {sound ? <path d="M15.5 9a4.5 4.5 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11" /> : <path d="m16 9.5 5 5m0-5-5 5" />}
              </svg>
            </button>
            {!revealed && reading && (
              <button className="skip" onClick={() => setSkip(true)}>
                Skip ▸
              </button>
            )}
          </span>
        </div>

        {reading ? (
          <div className="board-rows" key={`${reading.dateKey}:${replay}`}>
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

          <TodayGlance reading={reading} isOld={isOld} />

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
            <h1 className="headline">{reading.verdict}.</h1>
            <p className="because">Because {reading.because}.</p>
            <div className="mood-line">
              <span className={`pill mood-${reading.mood}`}>{MOOD_LABEL[reading.mood]}</span>
              <span className="energy" aria-label={`Energy ${reading.energy} of 5`}>
                {[1, 2, 3, 4, 5].map((n) => (
                  <i key={n} className={n <= reading.energy ? "on" : ""} />
                ))}
              </span>
            </div>
            {reading.horoscope.map((h) => (
              <p className="horoscope" key={h.label}>
                <span className="horoscope-label">{h.label}</span>
                {h.text}
              </p>
            ))}
          </section>

          <details className="explain">
            <summary>
              <span className="explain-summary">
                <h2 className="section-title">How we read your day</h2>
                <span className="explain-sub">The astronomy and astrology behind your reading, step by step</span>
              </span>
              <span className="explain-chevron" aria-hidden="true" />
            </summary>
            <div className="explain-body">
              <SkyWheel you={sign} moon={reading.sky.moonSign} />
              <ol className="explain-steps">
                {reading.explain.map((step) => (
                  <li key={step.title}>
                    <b>{step.title}</b>
                    <p>{step.text}</p>
                  </li>
                ))}
              </ol>
            </div>
            <p className="explain-foot">
              The council follows the same mood: your patron was born under {sign.name}, and the two guests are picked for what today calls
              for. Their quotes are real and linked to the source. The horoscope itself is ours, and it&apos;s for fun.
            </p>
            <p className="explain-foot explain-source">
              <b>Where the data comes from.</b> The Sun, Moon and Mercury positions are calculated right in your browser with{" "}
              <a href="https://github.com/cosinekitty/astronomy" target="_blank" rel="noopener noreferrer">
                Astronomy Engine
              </a>
              , an open-source astronomy library accurate to about an arcminute, for noon UTC on the date. Signs use the standard (tropical)
              zodiac. Lucky number, power hour and the rest are a dice roll seeded by the date and your sign, so every {sign.name} sees the
              same ones all day.
            </p>
          </details>

          <section className="council">
            <h2 className="section-title">What your council says</h2>
            {council.map((seat, i) => (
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
            ))}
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

const GLANCE_ICONS = {
  number: "M9.5 3.5 7.5 20.5M16.5 3.5l-2 17M4 8.5h16.5M3.5 15.5H20",
  clock: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM12 7v5l3.5 2",
  metric: "M3.5 20.5h17M6 15.5l4-4.5 3 3 6-7M15 7h4v4",
  match: "M8.5 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM15.5 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM2.5 20c0-3.3 2.7-6 6-6 1.4 0 2.6.5 3.5 1.2M21.5 20c0-3.3-2.7-6-6-6-1.4 0-2.6.5-3.5 1.2",
  avoid: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM5.6 5.6l12.8 12.8",
};

function GlanceIcon({ d }: { d: string }) {
  return (
    <span className="glance-icon" aria-hidden="true">
      <svg viewBox="0 0 24 24">
        <path d={d} />
      </svg>
    </span>
  );
}

/** The fun numbers, right under the board: what each one is and what to do with it. */
function TodayGlance({ reading, isOld }: { reading: Reading; isOld: boolean }) {
  const day = isOld ? "that day" : "today";
  const items = [
    { key: "number", tint: 0, label: "Lucky number", value: <>{reading.luckyNumber}</>, hint: "Use it when you have to pick: a price, a version, a table." },
    { key: "clock", tint: 1, label: "Power hour", value: <>{reading.powerHour}</>, hint: `Your sharpest hour ${day}. Guard it for the hard thing.` },
    { key: "metric", tint: 2, label: "Lucky metric", value: <>{reading.luckyMetric}</>, hint: `The number to look at first ${day}.` },
    {
      key: "match",
      tint: 3,
      label: "Team up with",
      value: <>{reading.cofounder.name}</>,
      hint: `The sign that pairs best with yours ${day}.`,
    },
  ] as const;
  return (
    <section className="glance" aria-label={`${reading.sign.name} at a glance`}>
      <div className="glance-grid">
        {items.map((it) => (
          <div className="stat glance-tile" key={it.key} data-tint={it.tint}>
            <div className="glance-top">
              <GlanceIcon d={GLANCE_ICONS[it.key]} />
              <span className="stat-label">{it.label}</span>
            </div>
            <span className="stat-value">{it.value}</span>
            <span className="glance-hint">{it.hint}</span>
          </div>
        ))}
        <div className="stat glance-tile glance-avoid" data-tint={4}>
          <GlanceIcon d={GLANCE_ICONS.avoid} />
          <div>
            <span className="stat-label">Avoid {day}</span>
            <span className="stat-value">{reading.avoid}</span>
          </div>
        </div>
      </div>
    </section>
  );
}

/** Pill that sits on a card's top edge, half outside it: rolls a new person into that seat. */
function DieTab({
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
