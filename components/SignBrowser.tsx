"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { ADVISORS, patronsOf } from "@/lib/advisors";
import { getAllReadings, MOOD_LABEL } from "@/lib/reading";
import { SIGNS } from "@/lib/zodiac";
import SignEmblem from "./SignEmblem";
import Avatar from "./Avatar";

type Mode = "grid" | "scatter" | "flow";
const KEY = "fs-signs-view";

const MODES: { id: Mode; label: string; icon: string }[] = [
  { id: "grid", label: "Grid", icon: "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z" },
  { id: "scatter", label: "Scatter", icon: "M3.5 8.5 11 5l2 5.5-7.5 3.5zM12.5 13.5l7.5-2 1.5 6-7.5 2zM4 17.5l5-1.5 1 3.5-5 1.5z" },
  { id: "flow", label: "Flow", icon: "M5 4h14v4H5zM5 9.5h14v4H5zM5 15h14v5H5z" },
];

/** Same numbers for everyone on a given day, so the scatter doesn't reshuffle on every visit. */
function seeded(seed: string) {
  let h = 1779033703;
  for (let i = 0; i < seed.length; i++) h = Math.imul(h ^ seed.charCodeAt(i), 3432918353);
  return () => {
    h = Math.imul(h ^ (h >>> 16), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return ((h ^= h >>> 16) >>> 0) / 4294967296;
  };
}

/** One short quote per founder, for the floating pills. */
const PILLS = ADVISORS.map((a) => {
  const q = [...a.quotes].sort((x, y) => x.text.length - y.text.length)[0];
  return q && q.text.length <= 56 ? { advisor: a, text: q.text, url: q.url } : null;
}).filter(Boolean) as { advisor: (typeof ADVISORS)[number]; text: string; url: string }[];

function useColumns() {
  const [cols, setCols] = useState(3);
  useEffect(() => {
    const set = () => setCols(innerWidth < 640 ? 3 : innerWidth < 1000 ? 4 : 6);
    set();
    addEventListener("resize", set);
    return () => removeEventListener("resize", set);
  }, []);
  return cols;
}

/**
 * A thing on the scatter board: sits at a jittered spot, wobbles on its own,
 * and (with a mouse or trackpad) can be dragged around. A drag never counts as a click.
 */
function Floater({
  x,
  y,
  rot,
  dur,
  delay,
  drag,
  scale = 1,
  className,
  children,
}: {
  x: number;
  y: number;
  rot: number;
  dur: number;
  delay: number;
  drag: boolean;
  scale?: number;
  className: string;
  children: React.ReactNode;
}) {
  const [off, setOff] = useState({ x: 0, y: 0 });
  const [z, setZ] = useState(0);
  const [dragging, setDragging] = useState(false);
  const start = useRef<{ px: number; py: number; ox: number; oy: number; moved: boolean } | null>(null);
  const moved = useRef(false);

  return (
    <div
      className={`floater ${className} ${dragging ? "is-dragging" : ""} ${drag ? "can-drag" : ""}`}
      style={
        {
          left: `${x * 100}%`,
          top: `${y * 100}%`,
          zIndex: z,
          transform: `translate(-50%, -50%) translate(${off.x}px, ${off.y}px) rotate(${rot}deg) scale(${scale})`,
        } as React.CSSProperties
      }
      onPointerDown={(e) => {
        if (!drag || e.button !== 0) return;
        start.current = { px: e.clientX, py: e.clientY, ox: off.x, oy: off.y, moved: false };
        moved.current = false;
        setZ(Date.now() % 100000);
      }}
      onPointerMove={(e) => {
        const s = start.current;
        if (!s) return;
        if (!(e.buttons & 1)) {
          start.current = null; // released somewhere we never heard about
          setDragging(false);
          return;
        }
        const dx = e.clientX - s.px;
        const dy = e.clientY - s.py;
        if (!s.moved && Math.hypot(dx, dy) > 5) {
          s.moved = true;
          moved.current = true;
          setDragging(true);
          // capture only once it's a real drag, so a plain click still reaches the link
          (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
        }
        if (s.moved) setOff({ x: s.ox + dx, y: s.oy + dy });
      }}
      onPointerUp={() => {
        start.current = null;
        setDragging(false);
      }}
      onClickCapture={(e) => {
        if (moved.current) {
          e.preventDefault();
          e.stopPropagation();
          moved.current = false;
        }
      }}
    >
      <div className="floater-wobble" style={{ animationDuration: `${dur}s`, animationDelay: `${-delay}s` } as React.CSSProperties}>
        {children}
      </div>
    </div>
  );
}

function Tile({ s, mood }: { s: (typeof SIGNS)[number]; mood?: string }) {
  return (
    <Link href={`/${s.slug}`} className="sign-tile" draggable={false}>
      <span className="sign-glyph">
        <SignEmblem sign={s} />
      </span>
      <span className="sign-name">{s.name}</span>
      <span className="sign-dates">{s.dates}</span>
      {mood ? (
        <span className="sign-patron">{mood}</span>
      ) : (
        <span className="sign-patron">{patronsOf(s).map((p) => p.name.split(" ").at(-1)).join(" · ")}</span>
      )}
    </Link>
  );
}

function Scatter({ dateKey }: { dateKey: string }) {
  const cols = useColumns();
  const [round, setRound] = useState(0);
  const [drag, setDrag] = useState(false);
  useEffect(() => setDrag(matchMedia("(pointer: fine)").matches), []);

  const layout = useMemo(() => {
    const r = seeded(`${dateKey}:${round}:${cols}`);
    // The board in px, so spacing works the same on a phone and a wide screen.
    const W = Math.min(typeof innerWidth === "number" ? innerWidth : 1280, 1440);
    const H = cols === 3 ? 1180 : cols === 4 ? 980 : 760;
    const card = cols === 3 ? { w: 110, h: 168 } : { w: 148, h: 205 };
    const pill = cols === 3 ? { w: 230, h: 52 } : { w: 260, h: 52 };
    const placed: { x: number; y: number; w: number; h: number; pill: boolean }[] = [];

    // Best-candidate scattering: try a handful of random spots and keep the one
    // farthest from everything already down. Random, but no two things stack exactly.
    const drop = (w: number, h: number, tries: number, pill = false) => {
      const edge = pill ? 0.55 : 0.45; // pills stay fully on screen; cards may peek a touch
      let best = { x: 0, y: 0, score: -1 };
      for (let t = 0; t < tries; t++) {
        const x = w * edge + r() * (W - w * edge * 2);
        const y = h * 0.6 + r() * (H - h * 1.2);
        let score = Infinity;
        for (const o of placed) {
          const dx = Math.abs(x - o.x) / ((w + o.w) / 2);
          const dy = Math.abs(y - o.y) / ((h + o.h) / 2);
          // two quote pills on top of each other read badly, so keep them farther apart
          score = Math.min(score, Math.max(dx, dy) * (pill && o.pill ? 0.6 : 1));
        }
        if (score > best.score) best = { x, y, score };
      }
      placed.push({ x: best.x, y: best.y, w, h, pill });
      return { x: best.x / W, y: best.y / H };
    };

    const cards = [...SIGNS]
      .sort(() => r() - 0.5)
      .map((s) => ({
        s,
        ...drop(card.w, card.h, 24),
        rot: (r() - 0.5) * 64,
        scale: 0.88 + r() * 0.22,
        dur: 2.6 + r() * 2.6,
        delay: r() * 4,
      }));
    const pillCount = cols === 3 ? 5 : cols === 4 ? 6 : 8;
    const pills = [...PILLS]
      .sort(() => r() - 0.5)
      .slice(0, pillCount)
      .map((p) => ({
        p,
        ...drop(pill.w, pill.h, 60, true),
        rot: (r() - 0.5) * 30,
        dur: 3.4 + r() * 3,
        delay: r() * 5,
      }));
    return { cards, pills, H };
  }, [dateKey, round, cols]);

  return (
    <div className="scatter-wrap">
      <div className="scatter" style={{ height: layout.H }}>
        {layout.cards.map((c) => (
          <Floater key={c.s.slug} x={c.x} y={c.y} rot={c.rot} scale={c.scale} dur={c.dur} delay={c.delay} drag={drag} className="floater-card">
            <Tile s={c.s} />
          </Floater>
        ))}
        {layout.pills.map((q) => (
          <Floater key={q.p.advisor.id} x={q.x} y={q.y} rot={q.rot} dur={q.dur} delay={q.delay} drag={drag} className="floater-pill">
            <span className="quote-pill">
              <Avatar advisor={q.p.advisor} size="sm" />
              <span>
                “{q.p.text}” <b>{q.p.advisor.name}</b>
              </span>
            </span>
          </Floater>
        ))}
      </div>
      <div className="scatter-foot">
        <span>{drag ? "Drag the cards around. Click one to read it." : "Tap a card to read it."}</span>
        <button type="button" className="linklike" onClick={() => setRound((n) => n + 1)}>
          Shuffle
        </button>
      </div>
    </div>
  );
}

function Flow({ dateKey }: { dateKey: string }) {
  const moods = useMemo(() => Object.fromEntries(getAllReadings(dateKey).map((r) => [r.sign.slug, r.mood])), [dateKey]);
  return (
    <div className="flow">
      {SIGNS.map((s, i) => {
        const patrons = patronsOf(s);
        const mood = moods[s.slug];
        return (
          <Link key={s.slug} href={`/${s.slug}`} className="flow-card" data-c={i % 6} style={{ "--i": i } as React.CSSProperties}>
            <span className="flow-top">
              <span className="flow-name">{s.name}</span>
              <span className="flow-dates">{s.dates}</span>
            </span>
            <span className="flow-body">
              <span className="flow-info">
                {mood && <span className={`flow-mood mood-${mood}`}>{MOOD_LABEL[mood]}</span>}
                <span className="flow-patron">
                  Patron{patrons.length > 1 ? "s" : ""}: {patrons.map((p) => p.name).join(" & ")}
                </span>
                <span className="flow-cta">Read today&apos;s reading →</span>
              </span>
              <span className="flow-emblem">
                <SignEmblem sign={s} />
              </span>
            </span>
          </Link>
        );
      })}
    </div>
  );
}

/** "Pick your sign" with three ways to browse: the plain grid, a jittery scatter board, or a scrolling wallet stack. */
export default function SignBrowser({ dateKey, dateLabel }: { dateKey: string | null; dateLabel: string }) {
  const [mode, setMode] = useState<Mode>("grid");
  useEffect(() => {
    const m = localStorage.getItem(KEY);
    if (m === "scatter" || m === "flow") setMode(m);
  }, []);
  function choose(m: Mode) {
    setMode(m);
    try {
      localStorage.setItem(KEY, m);
    } catch {}
  }

  return (
    <>
      <div className="pick-head">
        <p className="today-date">
          <span className="today-dot" aria-hidden="true" />
          {dateLabel}
        </p>
        <div className="pick-row">
          <h2 id="pick" className="section-title">
            Pick your sign
          </h2>
          <div className="view-switch" role="radiogroup" aria-label="How to show the signs">
            {MODES.map((m) => (
              <button
                key={m.id}
                type="button"
                role="radio"
                aria-checked={mode === m.id}
                aria-label={m.label}
                title={m.label}
                onClick={() => choose(m.id)}
              >
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d={m.icon} />
                </svg>
                <span>{m.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {mode === "grid" && (
        <div className="sign-grid">
          {SIGNS.map((s) => (
            <Tile key={s.slug} s={s} />
          ))}
        </div>
      )}
      {mode === "scatter" && dateKey && <Scatter dateKey={dateKey} />}
      {mode === "flow" && dateKey && <Flow dateKey={dateKey} />}
    </>
  );
}
