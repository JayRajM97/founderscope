import { ADVISORS, Advisor, Mood, Quote, patronsOf } from "./advisors";
import { getSky, Sky } from "./sky";
import { aspectBetween, Aspect, harmony, Sign, SIGNS, Theme } from "./zodiac";

// ---------- deterministic randomness (same sign + same day = same reading) ----------

function hash(str: string): number {
  let h1 = 0xdeadbeef ^ str.length;
  let h2 = 0x41c6ce57 ^ str.length;
  for (let i = 0; i < str.length; i++) {
    const ch = str.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  return h1 >>> 0;
}

function rng(seed: string) {
  let a = hash(seed);
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function pick<T>(r: () => number, list: T[]): T {
  return list[Math.floor(r() * list.length)];
}

// ---------- copy ----------

export const MOOD_LABEL: Record<Mood, string> = {
  caution: "Play it safe",
  opportunity: "A door is opening",
  go: "Green light",
  focus: "Go deep",
  people: "It's about people",
  reset: "Recalibrate",
};

const THEME_TO_MOOD: Record<Theme, Mood> = {
  focus: "focus",
  opportunity: "opportunity",
  friction: "caution",
  flow: "go",
  others: "people",
  adjust: "reset",
};

const MOOD_TEXT: Record<Mood, string[]> = {
  caution: [
    "Your stars say slow down. This is not the day for big risks, bold pivots or signing anything you can't undo.",
    "Tension in the chart. Double-check the numbers, re-read the contract and leave the all-in bet for another day.",
    "Careful energy today. Protect what's working before you chase what might work.",
  ],
  opportunity: [
    "A door opens sideways today, probably not where you were looking. Say yes to the small, unexpected thing.",
    "Opportunity is in the air, but it's quiet. It will look like a side conversation, a stray idea, a cold DM.",
    "The chart favors new openings. Keep your calendar a little loose so luck has somewhere to land.",
  ],
  go: [
    "Green light. The sky is unusually cooperative, so this is the day to push the ambitious thing forward.",
    "Momentum is on your side. Ship, ask, pitch, publish. Whatever you've been sitting on, now's the time.",
    "Easy flow in the chart today. Aim higher than feels reasonable. The universe is in a generous mood.",
  ],
  focus: [
    "The Moon is sitting right on your sign, which turns the spotlight inward. Go deep on one thing and ignore the noise.",
    "A day for depth, not breadth. Close the tabs, mute the group chats and give one problem your full attention.",
    "Your energy is concentrated today. Spend it on the work only you can do.",
  ],
  people: [
    "Today is about other people: partners, co-founders, customers, the one person you've been meaning to call.",
    "The chart points outward. Your best move today probably involves someone else's brain.",
    "Relationships are where the action is. Listen more than you pitch.",
  ],
  reset: [
    "The angles are a little awkward today. Not bad, just off. A good day to recalibrate rather than accelerate.",
    "Something needs adjusting. Step back, question an assumption and come back sharper tomorrow.",
    "Mixed signals in the sky. Use the day to tidy up, rethink and drop what no longer fits.",
  ],
};

const MOON_WEATHER: string[] = [
  "Moon in Aries brings ship-first energy: whoever pushes to prod before lunch wins.",
  "Moon in Taurus is slow, steady and stubborn. Boring work that compounds is favored.",
  "Moon in Gemini multiplies tabs and ideas. Great for brainstorming, rough on focus.",
  "Moon in Cancer is protective. Look after your team and your runway.",
  "Moon in Leo wants a launch. Demo-day vibes, ready or not.",
  "Moon in Virgo lights up the bug tracker. Precision beats charisma.",
  "Moon in Libra favors partnerships, negotiations and co-founder talks.",
  "Moon in Scorpio is intense and secretive. Deep work, stealth mode, hard truths.",
  "Moon in Sagittarius thinks big. Write the memo for where this is going in ten years.",
  "Moon in Capricorn has board-meeting energy: metrics, milestones, discipline.",
  "Moon in Aquarius is contrarian hour. The weird idea is closer to right than consensus thinks.",
  "Moon in Pisces is dreamy and intuitive. Good for taste, bad for spreadsheets.",
];

const PHASE_TEXT: Record<string, string> = {
  "New Moon": "A New Moon is for beginnings: start the thing, quietly.",
  "Waxing Crescent": "The waxing crescent rewards small first steps.",
  "First Quarter": "First Quarter Moon: decision time. Commit or cut.",
  "Waxing Gibbous": "The Moon is almost full, so polish before the reveal.",
  "Full Moon": "Full Moon: things come to light. Launch, announce, celebrate.",
  "Waning Gibbous": "The waning Moon favors sharing what you've learned.",
  "Last Quarter": "Last Quarter Moon: let go of what isn't working.",
  "Waning Crescent": "The waning crescent is for rest and reflection before the next cycle.",
};

const AVOID = [
  "Meetings that could have been a doc",
  "Rewriting it in Rust",
  "Checking your follower count",
  "Pivoting before lunch",
  "Reply-all",
  "Bikeshedding the logo",
  "A 47-slide deck",
  "Doomscrolling launch threads",
  "Raising a bridge round",
  "Adding AI to the toaster",
  "Arguing on the timeline",
  "Hiring ahead of revenue",
  "Vanity metrics",
  "Changing the font again",
  "The fourth coffee",
  "Ten tabs of competitor websites",
  "Starting a newsletter about starting",
  "Saying 'quick sync'",
];

const METRICS = [
  "Net revenue retention",
  "Weekly actives",
  "Burn multiple",
  "Customer calls made",
  "Hours of deep work",
  "Runway in months",
  "Lines of code deleted",
  "Commit streak",
  "Inbox zero",
  "Day-7 retention",
];

// ---------- engine ----------

export interface CouncilSeat {
  advisor: Advisor;
  quote: Quote;
  kind: "patron" | "guest";
  mood: Mood;
  why: string;
  /** Set when the visitor swapped in this patron with the dice. */
  rolled?: boolean;
}

export interface Reading {
  dateKey: string;
  sign: Sign;
  sky: Sky;
  aspect: Aspect;
  mood: Mood;
  secondMood: Mood;
  headline: string;
  horoscope: string[];
  council: CouncilSeat[];
  energy: number; // 1..5
  luckyNumber: number;
  luckyMetric: string;
  powerHour: string;
  avoid: string;
  cofounder: Sign;
}

function chooseQuote(r: () => number, a: Advisor, mood: Mood): Quote | undefined {
  const matching = a.quotes.filter((q) => q.moods.includes(mood));
  return matching.length ? pick(r, matching) : undefined;
}

function whyGuest(a: Advisor, sign: Sign, sky: Sky, mood: Mood): string {
  if (a.sign.index === sky.moonSign.index) return `The Moon is in their sign, ${a.sign.name}, today.`;
  if (a.sign.element === sign.element) return `A fellow ${a.sign.element} sign (${a.sign.name}), in tune with your ${sign.name} sun.`;
  const h = harmony(a.sign, sign);
  if (h > 1) return `Their ${a.sign.element} (${a.sign.name}) feeds your ${sign.element}.`;
  if (h === 1) return `Your opposite sign, ${a.sign.name}: they see what you miss.`;
  return `Called in by today's "${MOOD_LABEL[mood]}" energy.`;
}

function secondaryMood(sky: Sky, primary: Mood, r: () => number): Mood {
  let m: Mood;
  if (sky.mercuryRetrograde) m = "caution";
  else if (sky.waxing) m = r() < 0.5 ? "opportunity" : "go";
  else m = r() < 0.5 ? "reset" : "focus";
  if (m === primary) m = primary === "caution" ? "reset" : primary === "go" ? "opportunity" : "people";
  return m;
}

export function getReading(sign: Sign, dateKey: string, sky: Sky = getSky(dateKey)): Reading {
  const r = rng(`${dateKey}:${sign.slug}`);
  const aspect = aspectBetween(sign, sky.moonSign);
  const mood = THEME_TO_MOOD[aspect.theme];
  const secondMood = secondaryMood(sky, mood, r);

  // Patron: someone born under your sign. Signs with two patrons alternate.
  const patrons = patronsOf(sign);
  const patron = patrons[hash(dateKey + sign.slug) % patrons.length];
  const patronQuote = chooseQuote(r, patron, mood) ?? chooseQuote(r, patron, secondMood) ?? pick(r, patron.quotes);

  const council: CouncilSeat[] = [
    { advisor: patron, quote: patronQuote, kind: "patron", mood, why: `Patron of ${sign.name}, born ${patron.born.slice(0, 4)}.` },
  ];

  const used = new Set([patron.id, ...patrons.map((p) => p.id)]);
  for (const m of [mood, secondMood]) {
    const candidates = ADVISORS.filter((a) => !used.has(a.id) && a.quotes.some((q) => q.moods.includes(m)))
      .map((a) => ({
        a,
        score: harmony(a.sign, sign) + 0.6 * harmony(a.sign, sky.moonSign) + r() * 4,
      }))
      .sort((x, y) => y.score - x.score);
    const guest = candidates[0]?.a;
    if (!guest) continue;
    used.add(guest.id);
    council.push({ advisor: guest, quote: chooseQuote(r, guest, m)!, kind: "guest", mood: m, why: whyGuest(guest, sign, sky, m) });
  }

  const headline =
    aspect.name === "conjunction"
      ? `The Moon is in ${sign.name}, your sun sign`
      : `Moon in ${sky.moonSign.name} ${aspect.verb} your ${sign.name} sun`;

  const horoscope = [
    `${pick(r, MOOD_TEXT[mood])} As ${/^[AEIOU]/.test(sign.name) ? "an" : "a"} ${sign.name}, you ${sign.trait}.`,
    `${MOON_WEATHER[sky.moonSign.index]} ${PHASE_TEXT[sky.moonPhaseName]}`,
  ];
  if (sky.mercuryRetrograde) {
    horoscope.push("Mercury is retrograde: re-read before you hit send, deploy or sign. Backups are a love language.");
  }

  const base: Record<Mood, number> = { go: 5, opportunity: 4, focus: 4, people: 3, reset: 3, caution: 2 };
  let energy = base[mood] + (sky.moonPhaseName === "Full Moon" ? 1 : 0) - (sky.mercuryRetrograde ? 1 : 0);
  energy = Math.max(1, Math.min(5, energy));

  const startHour = 6 + Math.floor(r() * 15);
  const fmt = (h: number) => `${((h + 11) % 12) + 1}${h < 12 ? "am" : "pm"}`;

  const matches = SIGNS.filter((s) => s.index !== sign.index && harmony(s, sign) >= 1.5);

  return {
    dateKey,
    sign,
    sky,
    aspect,
    mood,
    secondMood,
    headline,
    horoscope,
    council,
    energy,
    luckyNumber: 1 + Math.floor(r() * 99),
    luckyMetric: pick(r, METRICS),
    powerHour: `${fmt(startHour)}–${fmt(startHour + 1)}`,
    avoid: pick(r, AVOID),
    cofounder: pick(r, matches),
  };
}

export function getAllReadings(dateKey: string): Reading[] {
  const sky = getSky(dateKey);
  return SIGNS.map((s) => getReading(s, dateKey, sky));
}

export function formatDateKey(dateKey: string, opts: Intl.DateTimeFormatOptions = { weekday: "long", month: "long", day: "numeric" }) {
  const [y, m, d] = dateKey.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d, 12)).toLocaleDateString("en-US", { ...opts, timeZone: "UTC" });
}

export function addDays(dateKey: string, n: number): string {
  const [y, m, d] = dateKey.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d + n, 12)).toISOString().slice(0, 10);
}

/** Everyone the dice may hand you for a seat: anyone not already at the table. */
export function rollCandidates(council: CouncilSeat[]): Advisor[] {
  const seated = new Set(council.map((s) => s.advisor.id));
  return ADVISORS.filter((a) => !seated.has(a.id));
}

/**
 * The seat after the dice swap someone in. The quote still follows that seat's mood,
 * and the same person always brings the same quote to the same seat on a given day.
 */
export function rolledSeat(reading: Reading, index: number, advisor: Advisor): CouncilSeat {
  const base = reading.council[index];
  const r = rng(`${reading.dateKey}:${reading.sign.slug}:roll:${index}:${advisor.id}`);
  const quote =
    chooseQuote(r, advisor, base.mood) ??
    chooseQuote(r, advisor, reading.mood) ??
    chooseQuote(r, advisor, reading.secondMood) ??
    pick(r, advisor.quotes);
  const why =
    base.kind === "patron"
      ? `The dice seated them. Born under ${advisor.sign.name}, they're standing in as your patron.`
      : `Rolled in for today's "${MOOD_LABEL[base.mood]}" energy. Born under ${advisor.sign.name}.`;
  return { advisor, quote, kind: base.kind, mood: base.mood, rolled: true, why };
}

/** Tarot-style titles for each seat, picked by the mood the seat speaks to. */
export const SEAT_TITLE: Record<Mood, string> = {
  caution: "The Guardian",
  opportunity: "The Scout",
  go: "The Igniter",
  focus: "The Hermit",
  people: "The Connector",
  reset: "The Tinkerer",
};
