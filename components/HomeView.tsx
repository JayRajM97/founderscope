"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ADVISORS, formatBirthday, patronsOf } from "@/lib/advisors";
import { formatDateKey } from "@/lib/reading";
import { getSky, isDateKey, localDateKey, Sky, sunSignForBirthday } from "@/lib/sky";
import { Sign, SIGNS } from "@/lib/zodiac";
import DesignSwitcher from "./DesignSwitcher";
import Mascots from "./Mascots";
import PopupScene from "./PopupScene";
import PixelCritters from "./PixelCritters";
import SignIcon from "./SignIcon";
import SignEmblem from "./SignEmblem";
import Avatar, { photoCredit } from "./Avatar";

export default function HomeView() {
  const [sky, setSky] = useState<Sky | null>(null);
  const [birthday, setBirthday] = useState("");
  const found: Sign | null = isDateKey(birthday) ? sunSignForBirthday(birthday) : null;

  useEffect(() => {
    setSky(getSky(localDateKey()));
  }, []);

  return (
    <main className="page">
      <header className="topbar">
        <span className="brand">FOUNDERSCOPE</span>
        <div className="topbar-right">
          <DesignSwitcher />
        </div>
      </header>

      <section className="hero">
        <Mascots />
        <PopupScene />
        <PixelCritters />
        <h1>
          Your daily horoscope, <em>read by the people who built Silicon Valley.</em>
        </h1>
        <p className="lede">
          Real planet positions decide your forecast. A council of tech founders answers it with <strong>real quotes</strong>, each linked
          to its source.
        </p>
        <p className="sky-line">
          {sky ? (
            <>
              {sky.moonPhaseEmoji} Moon in {sky.moonSign.name} · {sky.moonPhaseName} {Math.round(sky.moonIllumination * 100)}% · Sun in{" "}
              {sky.sunSign.name} · ☿ Mercury {sky.mercuryRetrograde ? <b className="retro">retrograde</b> : "direct"}
            </>
          ) : (
            "Reading the sky…"
          )}
        </p>
      </section>

      <section aria-labelledby="pick">
        <div className="finder">
          <label htmlFor="bday">Not sure? Enter your birthday</label>
          <div className="finder-row">
            <input id="bday" type="date" value={birthday} min="1900-01-01" max="2030-12-31" onChange={(e) => setBirthday(e.target.value)} />
            {found && (
              <Link href={`/${found.slug}`} className="btn btn-primary">
                You&apos;re a {found.name} <SignIcon sign={found} /> →
              </Link>
            )}
          </div>
          <p className="finder-note">Calculated from where the Sun actually was on that day, so cusp birthdays come out right.</p>
        </div>
        <div className="pick-head">
          <p className="today-date">
            <span className="today-dot" aria-hidden="true" />
            {sky ? formatDateKey(sky.dateKey, { weekday: "long", month: "long", day: "numeric", year: "numeric" }) : "\u00a0"}
          </p>
          <h2 id="pick" className="section-title">
            Pick your sign
          </h2>
        </div>
        <div className="sign-grid">
          {SIGNS.map((s) => (
            <Link key={s.slug} href={`/${s.slug}`} className="sign-tile">
              <span className="sign-glyph">
                <SignEmblem sign={s} />
              </span>
              <span className="sign-name">{s.name}</span>
              <span className="sign-dates">{s.dates}</span>
              <span className="sign-patron">{patronsOf(s).map((p) => p.name.split(" ").at(-1)).join(" · ")}</span>
            </Link>
          ))}
        </div>

      </section>

      <section aria-labelledby="council">
        <h2 id="council" className="section-title">
          How the council works
        </h2>
        <p className="muted">
          Every reading comes with a council of three tech founders. Each one brings a <strong>real quote</strong>, linked to where they
          said it, and a small move you can make that day.
        </p>
        <ul className="council-key">
          <li>
            <b>Patron</b>
            <span>Born under your sign. Sits on your council every day.</span>
          </li>
          <li>
            <b>Guest 1</b>
            <span>Picked for the day&apos;s main mood, read from where the Moon is.</span>
          </li>
          <li>
            <b>Guest 2</b>
            <span>Picked for the day&apos;s second mood, so you hear a different angle.</span>
          </li>
        </ul>
        <p className="muted council-dice">
          Not feeling the lineup? Hit <b>🎲 Reroll</b> on your reading and three new founders take the seats.
        </p>
        <p className="muted">The full roster:</p>
        <ul className="roster">
          {[...ADVISORS]
            .sort((a, b) => a.sign.index - b.sign.index)
            .map((a) => (
              <li key={a.id} data-tint={a.sign.index % 6}>
                <Avatar advisor={a} size="sm" />
                <span className="roster-name">{a.name}</span>
                <span className="roster-sign">
                  <SignIcon sign={a.sign} /> {a.sign.name} · {formatBirthday(a.born)}
                </span>
              </li>
            ))}
        </ul>
        <details className="credits">
          <summary>Photo credits</summary>
          <ul>
            {ADVISORS.map((a) => {
              const c = photoCredit(a.id);
              return c ? (
                <li key={a.id}>
                  {a.name}:{" "}
                  <a href={c.source} target="_blank" rel="noopener noreferrer">
                    {c.artist}
                  </a>
                  ,{" "}
                  {c.licenseUrl ? (
                    <a href={c.licenseUrl} target="_blank" rel="noopener noreferrer">
                      {c.license}
                    </a>
                  ) : (
                    c.license
                  )}
                  , via Wikimedia Commons (cropped)
                </li>
              ) : null;
            })}
          </ul>
        </details>
      </section>
    </main>
  );
}
