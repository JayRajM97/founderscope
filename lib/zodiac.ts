export type Element = "fire" | "earth" | "air" | "water";

export interface Sign {
  index: number; // 0 = Aries, tropical zodiac order
  slug: string;
  name: string;
  glyph: string;
  element: Element;
  dates: string; // typical sun-sign window, for display only
  trait: string; // used in readings: "As a Leo, you ..."
}

// The ︎ selector asks for text-style glyphs instead of emoji on iOS/Android.
const T = "︎";

export const SIGNS: Sign[] = [
  { index: 0, slug: "aries", name: "Aries", glyph: "♈" + T, element: "fire", dates: "Mar 21 – Apr 19", trait: "start ten things before breakfast and finish the one that matters" },
  { index: 1, slug: "taurus", name: "Taurus", glyph: "♉" + T, element: "earth", dates: "Apr 20 – May 20", trait: "would rather compound slowly than chase the hype cycle" },
  { index: 2, slug: "gemini", name: "Gemini", glyph: "♊" + T, element: "air", dates: "May 21 – Jun 20", trait: "have 41 tabs open and a theory about each one" },
  { index: 3, slug: "cancer", name: "Cancer", glyph: "♋" + T, element: "water", dates: "Jun 21 – Jul 22", trait: "protect your team like it's family and your runway like it's sacred" },
  { index: 4, slug: "leo", name: "Leo", glyph: "♌" + T, element: "fire", dates: "Jul 23 – Aug 22", trait: "were born for the demo-day stage" },
  { index: 5, slug: "virgo", name: "Virgo", glyph: "♍" + T, element: "earth", dates: "Aug 23 – Sep 22", trait: "notice the misaligned pixel nobody else can see" },
  { index: 6, slug: "libra", name: "Libra", glyph: "♎" + T, element: "air", dates: "Sep 23 – Oct 22", trait: "can close a deal that leaves both sides feeling like they won" },
  { index: 7, slug: "scorpio", name: "Scorpio", glyph: "♏" + T, element: "water", dates: "Oct 23 – Nov 21", trait: "build in stealth and reveal it when it's already working" },
  { index: 8, slug: "sagittarius", name: "Sagittarius", glyph: "♐" + T, element: "fire", dates: "Nov 22 – Dec 21", trait: "pitch the ten-year vision before anyone asks for it" },
  { index: 9, slug: "capricorn", name: "Capricorn", glyph: "♑" + T, element: "earth", dates: "Dec 22 – Jan 19", trait: "treat every quarter like a board meeting, even the fun ones" },
  { index: 10, slug: "aquarius", name: "Aquarius", glyph: "♒" + T, element: "air", dates: "Jan 20 – Feb 18", trait: "are early to the idea everyone will call obvious in five years" },
  { index: 11, slug: "pisces", name: "Pisces", glyph: "♓" + T, element: "water", dates: "Feb 19 – Mar 20", trait: "run on taste and intuition, and are usually right" },
];

export function signBySlug(slug: string): Sign | undefined {
  return SIGNS.find((s) => s.slug === slug.toLowerCase());
}

export function signFromLongitude(lon: number): Sign {
  const i = Math.floor((((lon % 360) + 360) % 360) / 30);
  return SIGNS[i];
}

export type Theme = "focus" | "opportunity" | "friction" | "flow" | "others" | "adjust";

export type AspectName = "conjunction" | "semi-sextile" | "sextile" | "square" | "trine" | "quincunx" | "opposition";

export interface Aspect {
  name: AspectName; // astrological name
  verb: string; // "squares", "trines" ...
  theme: Theme;
}

/** Whole-sign aspect from one sign to another. */
export function aspectBetween(a: Sign, b: Sign): Aspect {
  const d = (b.index - a.index + 12) % 12;
  const dist = Math.min(d, 12 - d);
  switch (dist) {
    case 0:
      return { name: "conjunction", verb: "joins", theme: "focus" };
    case 1:
      return { name: "semi-sextile", verb: "nudges", theme: "adjust" };
    case 2:
      return { name: "sextile", verb: "sextiles", theme: "opportunity" };
    case 3:
      return { name: "square", verb: "squares", theme: "friction" };
    case 4:
      return { name: "trine", verb: "trines", theme: "flow" };
    case 5:
      return { name: "quincunx", verb: "sits quincunx to", theme: "adjust" };
    default:
      return { name: "opposition", verb: "opposes", theme: "others" };
  }
}

const COMPATIBLE: Record<Element, Element> = { fire: "air", air: "fire", earth: "water", water: "earth" };

/** How well two signs get along, roughly following classic element logic. */
export function harmony(a: Sign, b: Sign): number {
  if (a.index === b.index) return 3;
  if (a.element === b.element) return 2.5;
  if (COMPATIBLE[a.element] === b.element) return 1.5;
  const d = Math.abs(a.index - b.index);
  if (d === 6) return 1; // opposites attract
  if (d === 3 || d === 9) return -1; // squares
  return 0;
}
