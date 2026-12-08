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
import { addDays, CouncilSeat, formatDateKey, getAllReadings, getReading, MOOD_LABEL, Reading, rolledSeat, rollCandidates } from "@/lib/reading";
import { isDateKey, localDateKey } from "@/lib/sky";
import { setSoundOn, soundOn, subscribeSound, unlock } from "@/lib/flapSound";
import { Sign, signBySlug } from "@/lib/zodiac";

const CELLS = 16;

/** The whole council spinning at once: one reel per seat. */
type CouncilSpin = { strips: Advisor[][]; id: number };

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

  // Dice: one roll reseats the whole council with people who weren't at the table. Just for this visit.
  const [rolled, setRolled] = useState<Record<number, string>>({});
  const [spin, setSpin] = useState<CouncilSpin | null>(null);
  const [face, setFace] = useState(5);
  const [flips, setFlips] = useState<number[]>([0, 0, 0]);
  const winners = useRef<Advisor[]>([]);
  const landedCount = useRef(0);

  const council: CouncilSeat[] = useMemo(() => {
    if (!reading) return [];
    return reading.council.map((seat, i) => {
      const a = rolled[i] && ADVISORS.find((x) => x.id === rolled[i]);
      return a ? rolledSeat(reading, i, a) : seat;
    });
  }, [reading, rolled]);
  const anyRolled = Object.keys(rolled).length > 0;

  function rollCouncil() {
    if (!reading || spin) return;
    unlock();
    const pool = shuffle(rollCandidates(council));
    const picks = pool.slice(0, council.length);
    const others = pool.slice(council.length);
    winners.current = picks;
    landedCount.current = 0;
    // A long reel of faces whirls past each seat; one spare face after the winner lets it overshoot and settle.
    const strips = council.map((seat, i) => {
      const filler = [...shuffle(others), ...shuffle(others)].slice(0, 12 + i * 3);
      return [seat.advisor, ...filler, picks[i], filler[0] ?? picks[i]];
    });
    setSpin({ strips, id: Date.now() });
  }

  function landedOne() {
    landedCount.current += 1;
    if (!reading || landedCount.current < council.length) return;
    const next: Record<number, string> = {};
    winners.current.forEach((a, i) => {
      if (a.id !== reading.council[i].advisor.id) next[i] = a.id;
    });
    setRolled(next);
    setFlips((f) => f.map((n) => n + 1));
    setSpin(null);
    if (navigator.userActivation?.hasBeenActive) navigator.vibrate?.([10, 40, 20]);
  }

  function resetCouncil() {
    setRolled({});
    setFlips((f) => f.map((n) => n + 1));
  }

  // The die tumbles through faces while the reel spins.
  useEffect(() => {
    if (!spin) return;
    const t = setInterval(() => setFace(1 + Math.floor(Math.random() * 6)), 90);
    return () => clearInterval(t);
  }, [spin]);

  const isOld = !!(dateKey && today && dateKey !== today);
  const others = useMemo(() => (dateKey ? getAllReadings(dateKey).filter((o) => o.sign.slug !== slug) : []), [dateKey, slug]);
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
                  delay={flips[i] > 0 ? i * 160 : 500 + i * 650}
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

          <section className="council" aria-labelledby="council-title">
            <div className="council-intro">
              <h2 id="council-title" className="section-title">
                Your council
              </h2>
              <p className="council-lede">
                Three tech founders weigh in on your day. Each one brings a <strong>real quote</strong>, linked to where they said it, and
                a small move you can make {isOld ? "that day" : "today"}.
              </p>
              <ul className="council-key">
                <li>
                  <b>Patron</b>
                  <span>Born under {sign.name}. Sits on your council every day.</span>
                </li>
                <li>
                  <b>Guest 1</b>
                  <span>Picked for &ldquo;{MOOD_LABEL[reading.council[1]?.mood ?? reading.mood]}&rdquo;, today&apos;s main mood.</span>
                </li>
                <li>
                  <b>Guest 2</b>
                  <span>Picked for &ldquo;{MOOD_LABEL[reading.council[2]?.mood ?? reading.secondMood]}&rdquo;, the day&apos;s second note.</span>
                </li>
              </ul>
            </div>

            <div className={`reroll-bar ${spin ? "is-rolling" : ""}`}>
              <span className="reroll-die" aria-hidden="true">
                <Die rolling={!!spin} face={spin ? face : 5} />
              </span>
              <div className="reroll-copy">
                <b>{anyRolled ? "You rolled a new council" : "Not feeling this lineup?"}</b>
                <span>
                  Roll the dice and three new founders take the seats. Their advice still fits {isOld ? "that day's" : "today's"} sky. Only
                  you see it, and nothing changes for anyone else.
                </span>
              </div>
              <div className="reroll-actions">
                <button type="button" className="btn btn-primary reroll-btn" onClick={rollCouncil} disabled={!!spin}>
                  {spin ? "Rolling…" : anyRolled ? "Roll again" : "Reroll the council"}
                </button>
                {anyRolled && !spin && (
                  <button type="button" className="linklike" onClick={resetCouncil}>
                    Bring back today&apos;s council
                  </button>
                )}
              </div>
            </div>

            {council.map((seat, i) => (
              <SeatCard
                key={i}
                seat={seat}
                index={i}
                sign={sign}
                isOld={isOld}
                spin={spin ? { strip: spin.strips[i], id: spin.id, delay: i * 220 } : null}
                pop={flips[i] > 0}
                onLanded={landedOne}
              />
            ))}
          </section>

          <ShareBar reading={reading} council={council} />

          <section className="other-signs" aria-labelledby="other-title">
            <h2 id="other-title" className="section-title">
              {isOld ? "Every sign that day" : "Every sign today"}
            </h2>
            <p className="other-lede">Check on your co-founder, your partner or your boss. Each sign gets its own forecast and council.</p>
            <div className="sign-grid other-grid">
              {others.map((o) => (
                <Link key={o.sign.slug} href={`/${o.sign.slug}`} className="sign-tile" data-mood={o.mood}>
                  <span className="sign-glyph">
                    <SignEmblem sign={o.sign} />
                  </span>
                  <span className="sign-name">{o.sign.name}</span>
                  <span className="sign-dates">{o.sign.dates}</span>
                  <span className={`other-mood mood-${o.mood}`}>{MOOD_LABEL[o.mood]}</span>
                </Link>
              ))}
            </div>
          </section>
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

function SeatCard({
  seat,
  index,
  sign,
  isOld,
  spin,
  pop,
  onLanded,
}: {
  seat: CouncilSeat;
  index: number;
  sign: Sign;
  isOld: boolean;
  spin: Spin | null;
  pop: boolean;
  onLanded: () => void;
}) {
  const rolling = !!spin;
  const label =
    seat.kind === "guest" ? (seat.rolled ? `Rolled guest ${index}` : `Guest ${index}`) : seat.rolled ? "Rolled patron" : `Patron of ${sign.name}`;
  return (
    <article
      key={seat.advisor.id}
      className={`seat ${pop ? "pop" : ""} ${rolling ? "is-rolling" : ""}`}
      data-tint={seat.advisor.sign.index % 6}
    >
      <div className="seat-head">
        <SlotPhoto advisor={seat.advisor} spin={spin} onLanded={onLanded} />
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
      {(seat.kind === "guest" || seat.rolled) && <p className="seat-why">{seat.why}</p>}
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
  );
}
