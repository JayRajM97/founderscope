"use client";

import { useEffect, useRef, useState } from "react";
import { flapLand, flapTick } from "@/lib/flapSound";

const CHARSET = " ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";

interface Props {
  text: string;
  cells: number;
  delay?: number; // ms before this row starts flipping
  skip?: boolean; // jump straight to the final text
  tone?: "amber" | "cream";
  onDone?: () => void;
}

/** A row of airport-style split-flap cells that shuffle and land on `text`. */
export default function SplitFlap({ text, cells, delay = 0, skip = false, tone = "cream", onDone }: Props) {
  const target = text.toUpperCase().padEnd(cells, " ").slice(0, cells).split("");
  const [chars, setChars] = useState<string[]>(() => Array(cells).fill(" "));
  const [ticks, setTicks] = useState<number[]>(() => Array(cells).fill(0));
  const doneRef = useRef(onDone);
  doneRef.current = onDone;

  useEffect(() => {
    if (skip) {
      setChars(target);
      doneRef.current?.();
      return;
    }
    // Each cell flips a few more times than the one before it, so the row settles left to right.
    const remaining = target.map((_, i) => 5 + Math.round(i * 1.3) + Math.floor(Math.random() * 4));
    const current = Array(cells).fill(" ");
    const counts = Array(cells).fill(0);
    let interval: ReturnType<typeof setInterval> | undefined;
    const start = setTimeout(() => {
      interval = setInterval(() => {
        let active = 0;
        for (let i = 0; i < cells; i++) {
          if (remaining[i] <= 0) continue;
          remaining[i]--;
          active++;
          counts[i]++;
          current[i] = remaining[i] === 0 ? target[i] : CHARSET[1 + Math.floor(Math.random() * (CHARSET.length - 1))];
        }
        setChars([...current]);
        setTicks([...counts]);
        if (active) flapTick(active);
        else {
          clearInterval(interval);
          flapLand();
          doneRef.current?.();
        }
      }, 55);
    }, delay);
    return () => {
      clearTimeout(start);
      if (interval) clearInterval(interval);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text, cells, delay, skip]);

  return (
    <div className={`flap-row tone-${tone}`} aria-label={text} role="text">
      {chars.map((c, i) => (
        <span className="flap" key={i} aria-hidden="true">
          <span key={ticks[i]} className="flap-char">
            {c === " " ? " " : c}
          </span>
        </span>
      ))}
    </div>
  );
}
