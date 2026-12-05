import { Body, Ecliptic, EclipticGeoMoon, GeoVector, Illumination, MoonPhase, SunPosition } from "astronomy-engine";
import { Sign, signFromLongitude } from "./zodiac";

export interface Sky {
  dateKey: string; // YYYY-MM-DD
  sunSign: Sign;
  moonSign: Sign;
  moonLon: number;
  moonPhaseName: string;
  moonPhaseEmoji: string;
  moonIllumination: number; // 0..1
  waxing: boolean;
  mercuryRetrograde: boolean;
}

/** Noon UTC on the given calendar day: one shared instant for everyone on that date. */
export function noonUtc(dateKey: string): Date {
  const [y, m, d] = dateKey.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d, 12));
}

export function isDateKey(s: unknown): s is string {
  return typeof s === "string" && /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(noonUtc(s).getTime());
}

export function localDateKey(now = new Date()): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function utcDateKey(now = new Date()): string {
  return now.toISOString().slice(0, 10);
}

function mercuryLon(t: Date): number {
  return Ecliptic(GeoVector(Body.Mercury, t, true)).elon;
}

const PHASES: [string, string][] = [
  ["New Moon", "🌑"],
  ["Waxing Crescent", "🌒"],
  ["First Quarter", "🌓"],
  ["Waxing Gibbous", "🌔"],
  ["Full Moon", "🌕"],
  ["Waning Gibbous", "🌖"],
  ["Last Quarter", "🌗"],
  ["Waning Crescent", "🌘"],
];

export function getSky(dateKey: string): Sky {
  const t = noonUtc(dateKey);
  const moonLon = EclipticGeoMoon(t).lon;
  const sunLon = SunPosition(t).elon;

  // Mercury is retrograde when its geocentric longitude is moving backwards.
  const m0 = mercuryLon(t);
  const m1 = mercuryLon(new Date(t.getTime() + 86400000));
  const delta = ((m1 - m0 + 540) % 360) - 180;

  const phase = MoonPhase(t); // 0 = new, 180 = full
  const idx = Math.floor(((phase + 22.5) % 360) / 45);
  const [moonPhaseName, moonPhaseEmoji] = PHASES[idx];

  return {
    dateKey,
    sunSign: signFromLongitude(sunLon),
    moonSign: signFromLongitude(moonLon),
    moonLon,
    moonPhaseName,
    moonPhaseEmoji,
    moonIllumination: Illumination(Body.Moon, t).phase_fraction,
    waxing: phase < 180,
    mercuryRetrograde: delta < 0,
  };
}

/** Sun sign for a birthday, from the Sun's actual ecliptic longitude that day. */
export function sunSignForBirthday(dateKey: string): Sign {
  return signFromLongitude(SunPosition(noonUtc(dateKey)).elon);
}
