"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import SplitFlap from "./SplitFlap";
import ShareBar from "./ShareBar";
import DesignSwitcher from "./DesignSwitcher";
import Mascots from "./Mascots";
import PopupScene from "./PopupScene";
import SignIcon from "./SignIcon";
import Avatar, { PhotoCredit } from "./Avatar";
import { formatBirthday } from "@/lib/advisors";
import { addDays, formatDateKey, getReading, MOOD_LABEL } from "@/lib/reading";
import { isDateKey, localDateKey } from "@/lib/sky";
import { SIGNS, signBySlug } from "@/lib/zodiac";

const CELLS = 16;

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
  const isOld = !!(dateKey && today && dateKey !== today);
  const revealed = skip || rowsDone >= 4;

  function goTo(next: string) {
    if (!today || next > today) return;
    setRowsDone(0);
    setDateKey(next);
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
            {reading.council.map((seat, i) => (
              <div className="board-row" key={seat.advisor.id}>
                <span className="row-label">{seat.kind === "patron" ? "PATRON" : `GUEST ${i}`}</span>
                <SplitFlap text={seat.advisor.short} cells={CELLS} delay={500 + i * 650} skip={skip} onDone={done} />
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
            <h2 className="section-title">What your council says</h2>
            {reading.council.map((seat) => (
              <article className="seat" key={seat.advisor.id} data-tint={seat.advisor.sign.index % 6}>
                <div className="seat-head">
                  <Avatar advisor={seat.advisor} size="lg" />
                  <div>
                    <div className="seat-name">
                      {seat.advisor.name}
                      <span className={`seat-kind ${seat.kind}`}>{seat.kind === "patron" ? `Patron of ${sign.name}` : "Guest"}</span>
                    </div>
                    <div className="seat-meta">
                      {seat.advisor.role} · <SignIcon sign={seat.advisor.sign} /> {seat.advisor.sign.name}, b. {formatBirthday(seat.advisor.born)}
                    </div>
                  </div>
                </div>
                {seat.kind === "guest" && <p className="seat-why">{seat.why}</p>}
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
                <PhotoCredit id={seat.advisor.id} />
              </article>
            ))}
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
