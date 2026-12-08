import { ADVISORS, Advisor, Mood, Quote, patronsOf } from "./advisors";
import { getSky, Sky } from "./sky";
import { aspectBetween, Aspect, AspectName, harmony, Sign, SIGNS, Theme } from "./zodiac";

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
    "Be careful today. It's not the day for big risks, bold pivots or signing anything you can't undo.",
    "Double-check before you commit: re-read the contract, re-run the numbers and save the big bet for another day.",
    "Protect what's already working instead of chasing something new.",
  ],
  opportunity: [
    "Watch for small, unexpected chances today. Say yes to the intro, the side conversation, the odd request.",
    "Good things may show up quietly today: a cold email, a stray idea, a chat after a meeting. Follow up on them.",
    "Leave some room in your calendar today. Chances need space to land.",
  ],
  go: [
    "A good day to push the ambitious thing forward. Things should go more smoothly than usual.",
    "Ship it, pitch it, ask for it. Whatever you've been sitting on, today is a good day to do it.",
    "Things flow easily today, so aim a little higher than feels comfortable.",
  ],
  focus: [
    "Pick one important thing and go deep on it. Ignore the noise.",
    "Depth beats breadth today. Close the tabs, mute the chats and give one problem your full attention.",
    "Your focus is strong today. Spend it on the work only you can do.",
  ],
  people: [
    "Today goes better with other people: co-founders, customers, partners, or the person you've been meaning to call.",
    "Don't solve it alone today. Ask for help, pair up on the hard problem or get a second opinion.",
    "Spend today on relationships. Listen more than you pitch.",
  ],
  reset: [
    "Today feels a little off. Not bad, just awkward. Fix and adjust instead of speeding up.",
    "Something needs adjusting. Step back, question one assumption and come back sharper tomorrow.",
    "Mixed signals today. Tidy up, rethink and drop what no longer fits.",
  ],
};

/** The day's verdict in one plain sentence: the big headline on the reading page. */
export const MOOD_VERDICT: Record<Mood, string> = {
  caution: "Today is a day to be careful",
  opportunity: "Small chances show up today",
  go: "Today is a good day to push forward",
  focus: "Today is for deep focus on one thing",
  people: "Today goes better with other people",
  reset: "Today is for fixing, not pushing",
};

/** What each sign stands for, in a few plain words. */
const SIGN_MEANING: string[] = [
  "action and speed",
  "steadiness and slow, patient progress",
  "talk, ideas and curiosity",
  "care, home and safety",
  "confidence and showing your work",
  "detail and fixing things",
  "partnership, balance and fairness",
  "intensity and digging deep",
  "big ideas and the long view",
  "ambition, discipline and structure",
  "originality and doing things differently",
  "imagination and intuition",
];

const MOON_WEATHER: string[] = [
  "Speed beats polish today. Ship the small thing before lunch.",
  "Boring, repeatable work pays off more than flashy moves.",
  "Great for brainstorming and conversations, harder for focus.",
  "Check in on your team and protect your runway.",
  "Show your work: demo it, post it, present it.",
  "Fix bugs, tidy the docs, sweat the small stuff.",
  "A good day for negotiations and co-founder talks.",
  "Go deep, keep it quiet, have the hard conversation.",
  "Step back and write down where this is going in ten years.",
  "Look at the numbers, set milestones, do the unglamorous work.",
  "The odd idea deserves a closer look today.",
  "Good for design and taste, bad for spreadsheets.",
];

/** What the phase suggests you do. */
const PHASE_TEXT: Record<string, string> = {
  "New Moon": "It's also a New Moon, the traditional time to begin: start the new thing, even if quietly.",
  "Waxing Crescent": "The Moon is a growing crescent, which rewards small first steps.",
  "First Quarter": "The Moon is half full and growing, traditionally a time for decisions: commit or cut.",
  "Waxing Gibbous": "The Moon is almost full, so polish things before you show them.",
  "Full Moon": "It's a Full Moon, traditionally when things come to light: launch, announce, celebrate.",
  "Waning Gibbous": "The Moon is just past full, a good time to share what you've learned.",
  "Last Quarter": "The Moon is half full and shrinking, a time to drop what isn't working.",
  "Waning Crescent": "The Moon is a fading crescent, a time to rest and reflect before the next cycle.",
};

/** What the phase is, for the "how we read it" breakdown. */
const PHASE_FACT: Record<string, string> = {
  "New Moon": "The Moon is dark: the start of its 29½-day cycle. Traditionally a time to begin things.",
  "Waxing Crescent": "A thin sliver that's growing. Traditionally a time for first steps.",
  "First Quarter": "Half lit and growing. Traditionally a time to make decisions.",
  "Waxing Gibbous": "Almost full. Traditionally a time to refine and prepare.",
  "Full Moon": "Fully lit, the peak of the cycle. Traditionally when things come to light.",
  "Waning Gibbous": "Just past full and shrinking. Traditionally a time to share and teach.",
  "Last Quarter": "Half lit and shrinking. Traditionally a time to let go.",
  "Waning Crescent": "A thin, fading sliver. Traditionally a time to rest.",
};

/** How the Moon's sign relates to yours, in words: "is directly opposite Gemini". */
const ASPECT_RELATION: Record<AspectName, (you: string) => string> = {
  conjunction: (you) => `is in your sign, ${you}`,
  "semi-sextile": (you) => `is right next to your sign, ${you}`,
  sextile: (you) => `makes a friendly angle with your sign, ${you}`,
  square: (you) => `makes a tense angle with your sign, ${you}`,
  trine: (you) => `makes an easy angle with your sign, ${you}`,
  quincunx: (you) => `makes an awkward angle with your sign, ${you}`,
  opposition: (you) => `is directly opposite your sign, ${you}`,
};

const ASPECT_TITLE: Record<AspectName, string> = {
  conjunction: "same sign",
  "semi-sextile": "next door (1 sign apart)",
  sextile: "friendly (2 signs apart)",
  square: "tense (3 signs apart)",
  trine: "easy (4 signs apart)",
  quincunx: "awkward (5 signs apart)",
  opposition: "opposite (6 signs apart)",
};

function aspectExplain(name: AspectName, you: Sign, moon: Sign): string {
  switch (name) {
    case "conjunction":
      return `The Moon is sitting in your own sign. Astrologers call this a conjunction and read it as a day when your energy is concentrated, which is good for focus.`;
    case "semi-sextile":
      return `${moon.name} sits right next to ${you.name} on the wheel. Neighbouring signs have little in common, so astrologers read this as a slightly awkward day: adjust, don't push.`;
    case "sextile":
      return `${moon.name} is two signs away from ${you.name}. Astrologers call this a sextile, a friendly angle that brings small openings if you act on them.`;
    case "square":
      return `${moon.name} is three signs from ${you.name}, a right angle on the wheel. Astrologers call this a square and read it as friction, so today calls for care.`;
    case "trine":
      return `${moon.name} is four signs from ${you.name}, and both are ${you.element} signs. Astrologers call this a trine, the smoothest angle there is, so things tend to flow.`;
    case "quincunx":
      return `${moon.name} is five signs from ${you.name}, and the two share almost nothing. Astrologers call this a quincunx and read it as a day to adjust rather than speed up.`;
    case "opposition":
      return `${moon.name} sits straight across the wheel from ${you.name}, like someone across the table. Astrologers call this an opposition and read it as a day about other people.`;
  }
}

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
  /** The day in one plain sentence, e.g. "Today goes better with other people". */
  verdict: string;
  /** Why, in plain words: "the Moon, now in Sagittarius, is directly opposite your sign, Gemini". */
  because: string;
  horoscope: { label: string; text: string }[];
  /** Step-by-step: how the sky turned into this reading. */
  explain: { title: string; text: string }[];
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

  const moon = sky.moonSign;
  const horoscope = [
    {
      label: "What it means for you",
      text: `${pick(r, MOOD_TEXT[mood])} (As ${/^[AEIOU]/.test(sign.name) ? "an" : "a"} ${sign.name}, you ${sign.trait}.)`,
    },
    {
      label: "The mood of the day",
      text: `The Moon is in ${moon.name}, the sign of ${SIGN_MEANING[moon.index]}. ${MOON_WEATHER[moon.index]} ${PHASE_TEXT[sky.moonPhaseName]}`,
    },
  ];
  if (sky.mercuryRetrograde) {
    horoscope.push({
      label: "Heads up",
      text: "Mercury is retrograde, which astrologers blame for mix-ups. Re-read before you send, deploy or sign.",
    });
  }

  const explain = [
    {
      title: `Your sign: ${sign.name}`,
      text: `The Sun was in ${sign.name} when you were born (roughly ${sign.dates}). That's your sun sign, the one most horoscopes go by.`,
    },
    {
      title: `Today's Moon: ${moon.name}`,
      text: `The Moon passes through all 12 signs every month, spending about 2½ days in each, so astrologers use it to read the mood of the day. ${moon.name} is about ${SIGN_MEANING[moon.index]}.`,
    },
    {
      title: `The angle: ${ASPECT_TITLE[aspect.name]}`,
      text: aspectExplain(aspect.name, sign, moon),
    },
    {
      title: `Moon phase: ${sky.moonPhaseName}, ${Math.round(sky.moonIllumination * 100)}% lit`,
      text: PHASE_FACT[sky.moonPhaseName],
    },
  ];
  if (sky.mercuryRetrograde) {
    explain.push({
      title: "Mercury: retrograde",
      text: "Seen from Earth, Mercury looks like it's moving backward for about three weeks. Astrologers link it with miscommunication and tech hiccups.",
    });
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
    verdict: MOOD_VERDICT[mood],
    because: `the Moon, now in ${moon.name}, ${ASPECT_RELATION[aspect.name](sign.name)}`,
    horoscope,
    explain,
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
