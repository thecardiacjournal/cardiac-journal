export function BrandLogo({
  className = "h-9 w-auto",
  onDark = false,
  markOnly = false,
}: {
  className?: string;
  onDark?: boolean;
  markOnly?: boolean;
}) {
  const heartColor = onDark ? "#E11D48" : "var(--logo-heart)";
  const ecgColor = onDark ? "#F8FAFC" : "var(--logo-ecg)";
  const dividerColor = onDark
    ? "rgba(248, 250, 252, 0.22)"
    : "var(--logo-divider)";
  const theColor = onDark ? "#FB7185" : "var(--logo-the)";
  const cardiacColor = onDark ? "#F8FAFC" : "var(--logo-cardiac)";
  const journalColor = onDark ? "#CBD5E1" : "var(--logo-journal)";

  if (markOnly) {
    return (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 88 80"
        width="88"
        height="80"
        role="img"
        aria-label="The Cardiac Journal Logo"
        className={`heartbeat-hover shrink-0 ${className}`}
      >
        <g transform="translate(4, 2)" className="brand-heart-mark">
          <path
            d="M 40 65 C 40 65, 11 47, 11 29 C 11 19, 19 12, 28.5 12 C 34 12, 37.8 14.8, 40 18.8 C 42.2 14.8, 46 12, 51.5 12 C 61 12, 69 19, 69 29 C 69 47, 40 65, 40 65 Z"
            fill="none"
            stroke={heartColor}
            strokeWidth="5.8"
            strokeLinejoin="round"
            strokeLinecap="round"
          />
          <polyline
            points="6,39 24,39 29,31 35,47 41,22 47,53 52,39 74,39"
            fill="none"
            stroke={ecgColor}
            strokeWidth="4.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
      </svg>
    );
  }

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 420 88"
      width="420"
      height="88"
      role="img"
      aria-label="The Cardiac Journal Logo"
      className={`heartbeat-hover shrink-0 ${className}`}
    >
      <g transform="translate(6, 4)" className="brand-heart-mark">
        <path
          d="M 40 65 C 40 65, 11 47, 11 29 C 11 19, 19 12, 28.5 12 C 34 12, 37.8 14.8, 40 18.8 C 42.2 14.8, 46 12, 51.5 12 C 61 12, 69 19, 69 29 C 69 47, 40 65, 40 65 Z"
          fill="none"
          stroke={heartColor}
          strokeWidth="5.8"
          strokeLinejoin="round"
          strokeLinecap="round"
        />
        <polyline
          points="6,39 24,39 29,31 35,47 41,22 47,53 52,39 74,39"
          fill="none"
          stroke={ecgColor}
          strokeWidth="4.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
      <line
        x1="100"
        y1="22"
        x2="100"
        y2="66"
        stroke={dividerColor}
        strokeWidth="1.5"
      />
      <g transform="translate(120, 0)">
        <text
          x="1"
          y="27"
          fontFamily="var(--font-inter), Inter, -apple-system, BlinkMacSystemFont, sans-serif"
          fontSize="11"
          fontWeight="800"
          letterSpacing="5.2"
          fill={theColor}
        >
          THE
        </text>
        <text
          x="0"
          y="57"
          fontFamily="var(--font-libre-baskerville), Georgia, 'Times New Roman', serif"
          fontSize="34"
          fontWeight="800"
          letterSpacing="0.8"
          fill={cardiacColor}
        >
          CARDIAC
        </text>
        <text
          x="2"
          y="76"
          fontFamily="var(--font-inter), Inter, -apple-system, BlinkMacSystemFont, sans-serif"
          fontSize="12.5"
          fontWeight="700"
          letterSpacing="7.2"
          fill={journalColor}
        >
          JOURNAL
        </text>
      </g>
    </svg>
  );
}
