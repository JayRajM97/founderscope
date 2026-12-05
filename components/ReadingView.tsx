"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import SplitFlap from "./SplitFlap";
import ShareBar from "./ShareBar";
import DesignSwitcher from "./DesignSwitcher";
import Mascots from "./Mascots";
import PopupScene from "./PopupScene";
import { formatBirthday } from "@/lib/advisors";
import { formatDateKey, getReading, MOOD_LABEL } from "@/lib/reading";
import { isDateKey, localDateKey } from "@/lib/sky";
import { SIGNS, signBySlug } from "@/lib/zodiac";

const CELLS = 16;

export default function ReadingView({ slug, sharedDate }: { slug: string; sharedDate?: string }) {
  const sign = signBySlug(slug)!;
  const [dateKey, setDateKey] = useState<string | null>(null);
  const [rowsDone, setRowsDone] = useState(0);
  const [skip, setSkip] = useState(false);

  useEffect(() => {
    setDateKey(isDateKey(sharedDate) ? sharedDate : localDateKey());
  }, [sharedDate]);

  const reading = useMemo(() => (dateKey ? getReading(sign, dateKey) : null), [sign, dateKey]);
  const today = typeof window !== "undefined" ? localDateKey() : null;
  const isOld = !!(dateKey && today && dateKey !== today);
  const revealed = skip || rowsDone >= 4;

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

      <section className="board" aria-live="polite">
        <div className="board-head">
          <span className="board-title">
            <span className="board-glyph">{sign.glyph}</span> {sign.name.toUpperCase()} · TODAY&apos;S COUNCIL
          </span>
          {!revealed && reading && (
            <button className="skip" onClick={() => setSkip(true)}>
              Skip ▸
            </button>
          )}
        </div>

        {reading ? (
          <div className="board-rows">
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
              This is the reading someone shared from {formatDateKey(reading.dateKey, { month: "long", day: "numeric" })}.{" "}
              <Link href={`/${sign.slug}`}>See today&apos;s →</Link>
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
                  <span className="badge" aria-hidden="true">
                    {seat.advisor.initials}
                  </span>
                  <div>
                    <div className="seat-name">
                      {seat.advisor.name}
                      <span className={`seat-kind ${seat.kind}`}>{seat.kind === "patron" ? `Patron of ${sign.name}` : "Guest"}</span>
                    </div>
                    <div className="seat-meta">
                      {seat.advisor.role} · {seat.advisor.sign.glyph} {seat.advisor.sign.name}, b. {formatBirthday(seat.advisor.born)}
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
                <p className="apply">
                  <span>Today:</span> {seat.quote.apply}
                </p>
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
                {reading.cofounder.glyph} {reading.cofounder.name}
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
                {s.glyph} {s.name}
              </Link>
            ))}
          </nav>
        </div>
      )}
    </main>
  );
}
