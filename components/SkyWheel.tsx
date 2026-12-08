import type { Sign } from "@/lib/zodiac";
import { SIGNS } from "@/lib/zodiac";
import { SIGN_PATHS } from "./SignIcon";

const C = 120; // centre of the 240×240 drawing
const R_OUT = 112;
const R_IN = 60;
const R_ICON = 86;

/** Screen point for an angle on the wheel. Aries sits at 9 o'clock and the signs run counter-clockwise, as on a birth chart. */
function at(deg: number, r: number) {
  const a = (deg * Math.PI) / 180;
  return [C + r * Math.cos(a), C - r * Math.sin(a)] as const;
}
const mid = (i: number) => 180 + 30 * i;

function wedge(i: number) {
  const [x1, y1] = at(mid(i) - 15, R_OUT);
  const [x2, y2] = at(mid(i) + 15, R_OUT);
  const [x3, y3] = at(mid(i) + 15, R_IN);
  const [x4, y4] = at(mid(i) - 15, R_IN);
  return `M${x1} ${y1}A${R_OUT} ${R_OUT} 0 0 0 ${x2} ${y2}L${x3} ${y3}A${R_IN} ${R_IN} 0 0 1 ${x4} ${y4}Z`;
}

/**
 * The zodiac as a ring: your sign and the Moon's sign are filled in, with a line across
 * between them, so the "angle" in the reading is something you can see.
 */
export default function SkyWheel({ you, moon }: { you: Sign; moon: Sign }) {
  const same = you.index === moon.index;
  const youDeg = mid(you.index) + (same ? -7 : 0);
  const moonDeg = mid(moon.index) + (same ? 7 : 0);
  const [yx, yy] = at(youDeg, R_IN - 10);
  const [mx, my] = at(moonDeg, R_IN - 10);
  return (
    <figure className="sky-wheel">
      <svg viewBox="0 0 240 240" role="img" aria-label={`Zodiac wheel: your sign ${you.name}, today's Moon in ${moon.name}`}>
        {SIGNS.map((s) => {
          const kind = s.index === you.index ? "is-you" : s.index === moon.index ? "is-moon" : "";
          const [ix, iy] = at(mid(s.index), R_ICON);
          return (
            <g key={s.slug} className={`wheel-slot ${kind} ${same && s.index === you.index ? "is-both" : ""}`}>
              <path className="wheel-wedge" d={wedge(s.index)} />
              <svg x={ix - 10} y={iy - 10} width={20} height={20} viewBox="0 0 24 24" className="wheel-icon">
                <path d={SIGN_PATHS[s.index]} />
              </svg>
            </g>
          );
        })}
        <line className="wheel-chord" x1={yx} y1={yy} x2={mx} y2={my} />
        <circle className="wheel-dot is-you" cx={yx} cy={yy} r={6} />
        <circle className="wheel-dot is-moon" cx={mx} cy={my} r={6} />
      </svg>
      <figcaption>
        <span>
          <i className="is-you" /> You: {you.name}
        </span>
        <span>
          <i className="is-moon" /> Moon: {moon.name}
        </span>
      </figcaption>
    </figure>
  );
}
