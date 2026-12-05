import raw from "@/data/advisors.json";
import { sunSignForBirthday } from "./sky";
import type { Sign } from "./zodiac";

export type Mood = "caution" | "opportunity" | "go" | "focus" | "people" | "reset";

export interface Quote {
  text: string;
  source: string;
  url: string;
  moods: Mood[];
  apply: string;
}

export interface Advisor {
  id: string;
  name: string;
  short: string; // for the split-flap board
  role: string;
  born: string; // YYYY-MM-DD
  quotes: Quote[];
  sign: Sign; // computed from the real Sun position on their birthday
  initials: string;
}

export const ADVISORS: Advisor[] = (raw as Omit<Advisor, "sign" | "initials">[]).map((a) => ({
  ...a,
  sign: sunSignForBirthday(a.born),
  initials: a.name
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2),
}));

export function patronsOf(sign: Sign): Advisor[] {
  return ADVISORS.filter((a) => a.sign.index === sign.index);
}

export function formatBirthday(born: string): string {
  const [y, m, d] = born.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}
