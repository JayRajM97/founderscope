/**
 * Pop-up storybook scene: a blue globe rising from the bottom with canal houses on its rim
 * and clouds drifting overhead. Only visible in the Pop-up design (hidden by CSS otherwise).
 * The globe's base spans the full width so it joins the blue headline block below it.
 */
const INK = "#333333";
const WALLS = ["#d9d6cf", "#c9c5bd", "#e4e1da", "#bfbab1"];

// Globe: circle through (0,300), (360,120), (720,300) -> centre (360,570), radius 450.
const CX = 360;
const CY = 570;
const R = 450;
const HOUSES = [-39, -27, -15, -4, 7, 18, 29, 40];

function House({ angle, i }: { angle: number; i: number }) {
  const rad = (angle * Math.PI) / 180;
  const x = CX + R * Math.sin(rad);
  const y = CY - R * Math.cos(rad);
  const tall = i % 3 === 0 ? 70 : i % 3 === 1 ? 58 : 64;
  const w = 38;
  return (
    <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${angle})`}>
      <rect x={-w / 2} y={-tall} width={w} height={tall + 4} fill={WALLS[i % WALLS.length]} />
      {/* stepped Dutch gable */}
      <path
        d={`M${-w / 2} ${-tall}h4v-8h6v-8h${w - 20}v8h6v8h4z`}
        fill="#ef3b2c"
      />
      <rect x={-11} y={-tall + 10} width={8} height={10} fill="#fff" />
      <rect x={3} y={-tall + 10} width={8} height={10} fill="#fff" />
      <rect x={-11} y={-tall + 28} width={8} height={10} fill="#fff" />
      <rect x={3} y={-tall + 28} width={8} height={10} fill="#fff" />
      <rect x={-5} y={-16} width={10} height={20} fill={INK} />
      <rect x={-w / 2} y={-tall} width={w} height={tall + 4} fill="none" />
    </g>
  );
}

function Cloud({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <path
      transform={`translate(${x} ${y}) scale(${s})`}
      d="M-46 16c-18 0-20-26-2-28 2-20 30-26 42-10 10-16 40-12 40 10 20-2 26 26 4 28z"
      fill="#fff"
    />
  );
}

export default function PopupScene({ variant = "hero" }: { variant?: "hero" | "small" }) {
  return (
    <div className={`popup-scene popup-${variant}`} aria-hidden="true">
      <svg viewBox="0 0 720 300" preserveAspectRatio="xMidYMax meet">
        <g stroke={INK} strokeWidth="3" strokeLinejoin="round" strokeLinecap="round">
          <Cloud x={92} y={58} s={1.1} />
          <Cloud x={600} y={44} s={0.9} />
          <Cloud x={470} y={112} s={0.6} />
          <Cloud x={210} y={128} s={0.55} />
          {/* fill and outline drawn separately so no line shows where the globe meets the headline block */}
          <path d={`M0 300A${R} ${R} 0 0 1 720 300Z`} fill="#007fff" stroke="none" />
          <path d={`M0 300A${R} ${R} 0 0 1 720 300`} fill="none" />
          {HOUSES.map((a, i) => (
            <House key={a} angle={a} i={i} />
          ))}
        </g>
      </svg>
    </div>
  );
}
