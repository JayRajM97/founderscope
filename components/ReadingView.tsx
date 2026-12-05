"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import SplitFlap from "./SplitFlap";
import ShareBar from "./ShareBar";
import DesignSwitcher from "./DesignSwitcher";
import Mascots from "./Mascots";
import PopupScene from "./PopupScene";
import SignIcon from "./SignIcon";
import { Die, PhotoCredit, SlotPhoto, Spin } from "./Avatar";
import CouncilTable from "./CouncilTable";
import { ADVISORS, Advisor, formatBirthday } from "@/lib/advisors";
import { addDays, CouncilSeat, formatDateKey, getReading, MOOD_LABEL, rolledPatronSeat, rollCandidates } from "@/lib/reading";
import { isDateKey, localDateKey } from "@/lib/sky";
import { Sign, SIGNS, signBySlug } from "@/lib/zodiac";

const CELLS = 16;
const VIEW_KEY = "fs-council";
type View = "table" | "cards";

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

  // Council view: round table (default) or the plain card stack, remembered per browser.
  const [view, setView] = useState<View>("table");
  useEffect(() => {
    if (localStorage.getItem(VIEW_KEY) === "cards") setView("cards");
  }, []);
  function chooseView(v: View) {
    setView(v);
    try {
      localStorage.setItem(VIEW_KEY, v);
    } catch {}
  }
  const [active, setActive] = useState(0);

  // Dice: swap the patron for anyone not already at the table. Just for this visit.
  const [rolledId, setRolledId] = useState<string | null>(null);
  const [spin, setSpin] = useState<Spin | null>(null);
  const [face, setFace] = useState(5);
  const [rolls, setRolls] = useState(0);
  const winner = useRef<Advisor | null>(null);

  const council: CouncilSeat[] = useMemo(() => {
    if (!reading) return [];
    const rolled = rolledId && ADVISORS.find((a) => a.id === rolledId);
    return rolled ? [rolledPatronSeat(reading, rolled), ...reading.council.slice(1)] : reading.council;
  }, [reading, rolledId]);

  function roll() {
    if (!reading || spin) return;
    const pool = rollCandidates(council);
    const pick = pool[Math.floor(Math.random() * pool.length)];
    const others = pool.filter((a) => a.id !== pick.id);
    // A long reel of faces whirls past before landing on the winner.
    const filler = [...shuffle(others), ...shuffle(others)].slice(0, 16);
    winner.current = pick;
    setActive(0);
    // One spare face after the winner lets the reel overshoot and settle back.
    setSpin({ strip: [council[0].advisor, ...filler, pick, filler[0] ?? pick], id: Date.now() });
  }

  function landed() {
    const w = winner.current;
    if (!w || !reading) return;
    setRolledId(w.id === reading.council[0].advisor.id ? null : w.id);
    setRolls((n) => n + 1);
    setSpin(null);
    if (navigator.userActivation?.hasBeenActive) navigator.vibrate?.([10, 40, 20]);
  }

  function resetPatron() {
    setRolledId(null);
    setRolls((n) => n + 1);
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
    setRolledId(null);
    setRolls(0);
    setSpin(null);
    setActive(0);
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
                  delay={i === 0 && rolls > 0 ? 0 : 500 + i * 650}
                  skip={skip && !(i === 0 && rolls > 0)}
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
                <button type="button" aria-pressed={view === "table"} onClick={() => chooseView("table")}>
                  Round table
                </button>
                <button type="button" aria-pressed={view === "cards"} onClick={() => chooseView("cards")}>
                  Cards
                </button>
              </div>
            </div>

            {view === "table" ? (
              <>
                <CouncilTable
                  key={reading.dateKey}
                  council={council}
                  sign={sign}
                  dateLabel={formatDateKey(reading.dateKey, { month: "short", day: "numeric" })}
                  play={revealed}
                  active={active}
                  onPick={setActive}
                  spin={spin}
                  face={face}
                  onRoll={roll}
                  onLanded={landed}
                />
                <p className="rt-hint">Tap a seat to hear from them.</p>
                <SeatCard
                  key={council[active].advisor.id}
                  seat={council[active]}
                  sign={sign}
                  isOld={isOld}
                  rolling={active === 0 && !!spin}
                  onReset={resetPatron}
                  original={reading.council[0].advisor}
                  className="speaking"
                />
                <div className="rt-next">
                  <button type="button" className="linklike" onClick={() => setActive((active + 1) % council.length)}>
                    Next voice: {council[(active + 1) % council.length].advisor.name} →
                  </button>
                </div>
              </>
            ) : (
              council.map((seat, i) => (
                <SeatCard
                  key={i === 0 ? `p-${seat.advisor.id}` : seat.advisor.id}
                  seat={seat}
                  sign={sign}
                  isOld={isOld}
                  rolling={i === 0 && !!spin}
                  onReset={resetPatron}
                  original={reading.council[0].advisor}
                  className={seat.rolled ? "just-landed" : ""}
                  photo={i === 0 ? <SlotPhoto advisor={seat.advisor} spin={spin} onLanded={landed} /> : undefined}
                  roll={
                    i === 0 ? (
                      <button type="button" className="roll-btn" onClick={roll} disabled={!!spin} aria-label="Roll the dice for a new patron">
                        <Die rolling={!!spin} face={face} />
                        <span>{spin ? "Rolling" : "New patron"}</span>
                      </button>
                    ) : undefined
                  }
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
                <SignIcon sign={s} /> {s.name}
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
  sign,
  isOld,
  rolling,
  onReset,
  original,
  className = "",
  photo,
  roll,
}: {
  seat: CouncilSeat;
  sign: Sign;
  isOld: boolean;
  rolling: boolean;
  onReset: () => void;
  original: Advisor;
  className?: string;
  photo?: React.ReactNode;
  roll?: React.ReactNode;
}) {
  const label = seat.kind === "guest" ? "Guest" : seat.rolled ? "Rolled patron" : `Patron of ${sign.name}`;
  return (
    <article className={`seat ${className} ${rolling ? "is-rolling" : ""}`} data-tint={seat.advisor.sign.index % 6}>
      <div className="seat-head">
        {photo ?? <SlotPhoto advisor={seat.advisor} spin={null} />}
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
      {roll && (
        <div className="roll-row">
          <span>{seat.rolled ? "Roll again, or keep this one." : "Want someone else in the patron's chair?"}</span>
          {roll}
        </div>
      )}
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
  );
}
