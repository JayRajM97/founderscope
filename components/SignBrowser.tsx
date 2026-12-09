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
  foot = false,
  className,
  children,
}: {
  x: number;
  y: number;
  rot: number;
  dur: number;
  delay: number;
  drag: boolean;
  foot?: boolean;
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
          // x/y are 0..1 inside a padded box, so a card never hangs off the edge
          left: `calc(var(--pad-x) + (100% - 2 * var(--pad-x)) * ${x})`,
          top: foot ? "calc(100% - 48px)" : `calc(var(--pad-y) + (100% - var(--pad-y) - var(--pad-b)) * ${y})`,
          zIndex: z,
          transform: `translate(-50%, -50%) translate(${off.x}px, ${off.y}px) rotate(${rot}deg)`,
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
    const rows = Math.ceil(SIGNS.length / cols);
    const order = [...SIGNS].sort(() => r() - 0.5);
    const cards = order.map((s, i) => {
      const c = i % cols;
      const row = Math.floor(i / cols);
      return {
        s,
        x: (c + 0.5) / cols + (r() - 0.5) * (0.5 / cols),
        y: rows === 1 ? 0.5 : row / (rows - 1) + (r() - 0.5) * (0.3 / rows),
        rot: (r() - 0.5) * 24,
        dur: 3.2 + r() * 2.6,
        delay: r() * 4,
      };
    });
    // Pills ride the seams between card rows, plus one band under the last row.
    const bands = [...Array(rows - 1)].map((_, k) => (k + 0.5) / (rows - 1)).concat(2); // 2 = the foot band
    const perBand = cols === 3 ? 1 : cols === 4 ? 2 : 3;
    const picked = [...PILLS].sort(() => r() - 0.5);
    const pills = bands.flatMap((by, b) =>
      [...Array(perBand)].map((_, j) => {
        const base = perBand === 1 ? (b % 2 ? 0.68 : 0.32) : (j + 0.5) / perBand + (b % 2 ? 0.08 : -0.08);
        return {
          p: picked[(b * perBand + j) % picked.length],
          x: Math.min(0.9, Math.max(0.1, base + (r() - 0.5) * 0.08)),
          foot: by > 1,
          y: by + (r() - 0.5) * 0.05,
          rot: (r() - 0.5) * 10,
          dur: 4 + r() * 3,
          delay: r() * 5,
        };
      }),
    );
    return { cards, pills, rows };
  }, [dateKey, round, cols]);

  return (
    <div className="scatter-wrap">
      <div className="scatter" style={{ "--rows": layout.rows } as React.CSSProperties}>
        {layout.cards.map((c) => (
          <Floater key={c.s.slug} x={c.x} y={c.y} rot={c.rot} dur={c.dur} delay={c.delay} drag={drag} className="floater-card">
            <Tile s={c.s} />
          </Floater>
        ))}
        {layout.pills.map((q) => (
          <Floater key={q.p.advisor.id} x={q.x} y={q.y} rot={q.rot} dur={q.dur} delay={q.delay} drag={drag} foot={q.foot} className="floater-pill">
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
