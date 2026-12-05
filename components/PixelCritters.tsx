/**
 * 8-bit creatures for the Pixel design: block sprites in lime, lavender, pink and yellow
 * with deep-green outlines. Hidden by CSS in every other design.
 */
const PALETTE: Record<string, string> = {
  o: "#004012", // outline
  l: "#f1ffd2", // lime
  v: "#ab77ff", // lavender
  p: "#ffddfa", // pink
  y: "#facc15", // yellow
  b: "#0a4dce", // cobalt
  w: "#ffffff",
  k: "#1b1b1d",
};

// Each sprite is a grid of letters; "." is empty.
const SPRITES: Record<string, string[]> = {
  invader: [
    "..v.....v..",
    "...v...v...",
    "..vvvvvvv..",
    ".vvovvvovv.",
    "vvvvvvvvvvv",
    "v.vvvvvvv.v",
    "v.v.....v.v",
    "...vv.vv...",
  ],
  blob: [
    "...oooo...",
    ".oovvvvoo.",
    "ovvvvvvvvo",
    "ovwkvvwkvo",
    "ovvvvvvvvo",
    "ovvvkkvvvo",
    ".ovvvvvvo.",
    "o.o.oo.o.o",
  ],
  ghost: [
    "..oooo..",
    ".oppppo.",
    "oppppppo",
    "opwkpwko",
    "oppppppo",
    "oppppppo",
    "opopopop",
    "o.o.o.o.",
  ],
  capsule: [
    ".oooooooo.",
    "ollllyyyyo",
    "ollllyyyyo",
    ".oooooooo.",
  ],
  star: [
    "....o....",
    "...oyo...",
    "ooooyoooo",
    "oyyyyyyyo",
    ".oyyyyyo.",
    "..oyyyo..",
    ".oyyoyyo.",
    "oyo...oyo",
    "oo.....oo",
  ],
  heart: [
    ".oo.oo.",
    "oppoppo",
    "opppppo",
    ".opppo.",
    "..opo..",
    "...o...",
  ],
  sparkle: ["..b..", "..b..", "bbwbb", "..b..", "..b.."],
};

function Sprite({ name, x, y, px, rotate = 0 }: { name: keyof typeof SPRITES; x: number; y: number; px: number; rotate?: number }) {
  const rows = SPRITES[name];
  const w = rows[0].length * px;
  const h = rows.length * px;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate} ${w / 2} ${h / 2})`} className={`critter critter-${name}`}>
      {rows.flatMap((row, j) =>
        [...row].map((c, i) =>
          c === "." ? null : <rect key={`${i}-${j}`} x={i * px} y={j * px} width={px} height={px} fill={PALETTE[c]} />,
        ),
      )}
    </g>
  );
}

export default function PixelCritters({ variant = "hero" }: { variant?: "hero" | "small" }) {
  if (variant === "small") {
    return (
      <div className="pixel-critters pixel-critters-small" aria-hidden="true">
        <svg viewBox="0 0 720 90" preserveAspectRatio="xMidYMid meet" shapeRendering="crispEdges">
          <Sprite name="ghost" x={18} y={18} px={7} rotate={-6} />
          <Sprite name="capsule" x={170} y={46} px={6} rotate={8} />
          <Sprite name="sparkle" x={330} y={20} px={5} />
          <Sprite name="heart" x={470} y={30} px={7} rotate={6} />
          <Sprite name="invader" x={610} y={16} px={7} rotate={-4} />
        </svg>
      </div>
    );
  }
  return (
    <div className="pixel-critters pixel-critters-hero" aria-hidden="true">
      <svg viewBox="0 0 720 200" preserveAspectRatio="xMidYMid meet" shapeRendering="crispEdges">
        <Sprite name="invader" x={14} y={24} px={9} rotate={-8} />
        <Sprite name="capsule" x={160} y={150} px={8} rotate={-12} />
        <Sprite name="sparkle" x={250} y={30} px={6} />
        <Sprite name="star" x={330} y={110} px={8} rotate={10} />
        <Sprite name="ghost" x={470} y={18} px={9} rotate={6} />
        <Sprite name="heart" x={560} y={140} px={8} rotate={-6} />
        <Sprite name="blob" x={620} y={40} px={9} rotate={4} />
        <Sprite name="sparkle" x={690} y={170} px={4} />
      </svg>
    </div>
  );
}
