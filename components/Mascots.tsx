/**
 * Hand-drawn storybook characters and confetti. Only visible in the Storybook design
 * (hidden by CSS otherwise), so the default board stays untouched.
 */
const S = "#343433";

export default function Mascots({ variant = "hero" }: { variant?: "hero" | "small" }) {
  return (
    <div className={`mascots mascots-${variant}`} aria-hidden="true">
      <svg viewBox="0 0 720 170" preserveAspectRatio="xMidYMid meet">
        <g strokeWidth="2.5" stroke={S} strokeLinecap="round" strokeLinejoin="round">
          {/* confetti */}
          <path d="M40 40l5 11 12 2-9 8 2 12-10-6-10 6 2-12-9-8 12-2z" fill="#ffbb26" />
          <circle cx="130" cy="138" r="11" fill="#ffcd6c" />
          <path d="M126 138h8M130 133v10" fill="none" />
          <path d="M300 24c-5-7-16-2-12 6l12 12 12-12c4-8-7-13-12-6z" fill="#ff58ae" />
          <path d="M456 140c12-22 34-24 40-20-6 18-24 30-40 20zM456 140l22-14" fill="#00c978" />
          <path d="M612 30l4 8 9 1-7 6 2 9-8-5-8 5 2-9-7-6 9-1z" fill="#64c6ff" />
          <circle cx="690" cy="120" r="6" fill="#ff3e00" />
          <circle cx="250" cy="150" r="5" fill="#9f4fff" />
          <rect x="535" y="18" width="14" height="14" rx="3" fill="#ffcd6c" transform="rotate(18 542 25)" />

          {/* flower with a square face */}
          <g transform="translate(205 88)">
            {[0, 60, 120, 180, 240, 300].map((a) => (
              <ellipse key={a} cx="0" cy="-34" rx="17" ry="22" fill="#64c6ff" transform={`rotate(${a})`} />
            ))}
            <rect x="-24" y="-24" width="48" height="48" rx="12" fill="#ffcd6c" />
            <circle cx="-9" cy="-4" r="2.6" fill={S} />
            <circle cx="9" cy="-4" r="2.6" fill={S} />
            <path d="M-8 8q8 7 16 0" fill="none" />
          </g>

          {/* smiling green blob */}
          <g transform="translate(372 96)">
            <path d="M-50 30c-14-30 2-70 42-72 44-2 64 34 52 66-10 26-82 34-94 6z" fill="#00c978" />
            <circle cx="-12" cy="-8" r="3" fill={S} />
            <circle cx="14" cy="-8" r="3" fill={S} />
            <path d="M-10 8q12 10 24 0" fill="none" />
            <path d="M-46 22l-18 14M44 20l18 12" fill="none" />
          </g>

          {/* yellow triangle character */}
          <g transform="translate(520 96)">
            <path d="M0-52L46 34H-46z" fill="#ffcd6c" />
            <circle cx="-9" cy="4" r="2.6" fill={S} />
            <circle cx="9" cy="4" r="2.6" fill={S} />
            <path d="M-6 16q6 5 12 0" fill="none" />
            <path d="M-16 34v18M16 34v18M-22 52h10M12 52h10" fill="none" />
          </g>

          {/* orange cloud */}
          <g transform="translate(636 84)">
            <path d="M-40 18c-16 0-18-26 0-28 0-22 30-28 40-12 14-14 40-4 36 16 18 4 14 26-2 26z" fill="#ff3e00" />
            <circle cx="-8" cy="2" r="2.6" fill={S} />
            <circle cx="12" cy="2" r="2.6" fill={S} />
            <path d="M-4 12q7 5 14 0" fill="none" />
          </g>

          {/* pink cat */}
          <g transform="translate(66 104)">
            <path d="M-30-18l6-26 16 14h16l16-14 6 26c8 30-68 30-60 0z" fill="#ff58ae" />
            <circle cx="-10" cy="-6" r="2.6" fill={S} />
            <circle cx="10" cy="-6" r="2.6" fill={S} />
            <path d="M-4 4l4 3 4-3M-40-4h14M26-4h14" fill="none" />
          </g>
        </g>
      </svg>
    </div>
  );
}
