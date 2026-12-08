import type { Sign } from "@/lib/zodiac";

/**
 * Hand-drawn line glyphs for the 12 signs, so they look the same on every device
 * (the Unicode symbols render as emoji on some phones and thin text on others).
 * Drawn on a 24×24 grid with round caps; colour follows the text colour.
 */
export const SIGN_PATHS: string[] = [
  // Aries: ram's horns
  "M12 21V10M12 10c0-4.2-2.3-6.5-5-6.5S3 5.3 3 7.6c0 2 1.5 3.4 3.4 3.4M12 10c0-4.2 2.3-6.5 5-6.5s4 1.8 4 4.1c0 2-1.5 3.4-3.4 3.4",
  // Taurus: bull's head
  "M3 4c1.8 0 3 1.4 3.8 3.2C7.7 9.1 9.6 10 12 10s4.3-.9 5.2-2.8C18 5.4 19.2 4 21 4M17.2 15.4a5.2 5.2 0 1 1-10.4 0 5.2 5.2 0 0 1 10.4 0Z",
  // Gemini: twins
  "M4.5 4c4.6 1.6 10.4 1.6 15 0M4.5 20c4.6-1.6 10.4-1.6 15 0M9 5.4v13.2M15 5.4v13.2",
  // Cancer: two claws
  "M9.2 9.4a2.7 2.7 0 1 1-5.4 0 2.7 2.7 0 0 1 5.4 0ZM6.5 6.7C9.6 4.6 15.4 4.4 20.5 7.6M20.2 14.6a2.7 2.7 0 1 1-5.4 0 2.7 2.7 0 0 1 5.4 0ZM17.5 17.3c-3.1 2.1-8.9 2.3-14-.9",
  // Leo: mane and tail
  "M10 15.5a3 3 0 1 1-6 0 3 3 0 0 1 6 0ZM10 15.5c0-3.2-2-5-2-8.3a4.2 4.2 0 0 1 8.4 0c0 3.1-2.9 5.8-2.9 9.3 0 2.2 1.4 3.5 3.3 3.5 1.6 0 2.7-1 3.2-2.4",
  // Virgo
  "M3 6.5c1.3 0 2.2 1 2.2 2.3V20M5.2 9.3c0-1.9 1.3-3.1 2.9-3.1s2.9 1.2 2.9 3.1V20M11 9.3c0-1.9 1.3-3.1 2.9-3.1s2.9 1.2 2.9 3.1v6.2c0 2.6 1.6 3.7 3.7 3M16.8 14.2c0 3-1.3 5.6-4 6.8",
  // Libra: scales
  "M3 20.5h18M3 16.5h5.3a4.8 4.8 0 1 1 7.4 0H21",
  // Scorpio: tail with sting
  "M3 6.5c1.3 0 2.2 1 2.2 2.3V20M5.2 9.3c0-1.9 1.3-3.1 2.9-3.1s2.9 1.2 2.9 3.1V20M11 9.3c0-1.9 1.3-3.1 2.9-3.1s2.9 1.2 2.9 3.1v8.9c0 1.2.8 1.8 1.8 1.8H21M19 17.8l2.2 2.2-2.2 2.2",
  // Sagittarius: arrow
  "M4 20 20 4M12.5 4H20v7.5M7.5 10.5l6 6",
  // Capricorn: sea-goat
  "M3 5.5c1.6 0 2.8 1.3 2.8 3V16M5.8 8.5c0-2.4 1.8-4 4-4s4 1.6 4 4v7.2a3.1 3.1 0 1 0 3.1-3.1c-1.7 0-3.1 1.3-3.1 3.1 0 3-2.2 4.8-5 4.8",
  // Aquarius: waves
  "M3 10.2 6 7.4l3 2.8 3-2.8 3 2.8 3-2.8 3 2.8M3 16.6l3-2.8 3 2.8 3-2.8 3 2.8 3-2.8 3 2.8",
  // Pisces: two fish
  "M5.5 3c3 2.9 4.4 5.9 4.4 9s-1.4 6.1-4.4 9M18.5 3c-3 2.9-4.4 5.9-4.4 9s1.4 6.1 4.4 9M6.8 12h10.4",
];

export default function SignIcon({ sign, className = "" }: { sign: Sign; className?: string }) {
  return (
    <svg className={`sign-icon ${className}`} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path d={SIGN_PATHS[sign.index]} />
    </svg>
  );
}
