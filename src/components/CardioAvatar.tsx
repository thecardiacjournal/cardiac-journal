/**
 * Theme-reactive avatar for Inaya AI — sweet, calm, funny & dramatically expressive cardiology mentor.
 * Supports 5 live mood expressions: "happy" | "excited" | "sassy" | "angry" | "thinking".
 * Pure inline SVG — zero network requests, adapts automatically to Light, Dark, and Red Grid themes.
 */
export type InayaMood = "happy" | "excited" | "sassy" | "angry" | "thinking";

export function CardioAvatar({
  size = 36,
  pulse = false,
  mood = "happy",
  className = "",
}: {
  size?: number;
  pulse?: boolean;
  mood?: InayaMood;
  className?: string;
}) {
  const animClass =
    mood === "angry"
      ? "assistant-shake"
      : pulse
        ? "assistant-beat"
        : "";

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className={`shrink-0 ${animClass} ${className}`}
    >
      {/* Badge backdrop (subtle alert border tint when dramatically shouting) */}
      <rect
        x="2"
        y="2"
        width="60"
        height="60"
        rx="16"
        fill={mood === "angry" ? "var(--color-error-tint)" : "var(--color-primary-tint)"}
        stroke={mood === "angry" ? "var(--color-error)" : "var(--color-primary)"}
        strokeWidth="2.5"
      />

      {/* Soft hair silhouette */}
      <path
        d="M 14 34 C 12 18 20 10 32 10 C 44 10 52 18 50 34 L 52 46 C 48 48 44 47 41 44 L 23 44 C 20 47 16 48 12 46 Z"
        fill="#2B1B24"
      />

      {/* Lab coat shoulders */}
      <path
        d="M 12 59 C 14 49 22 45 32 45 C 42 45 50 49 52 59 Z"
        fill="var(--color-surface)"
        stroke="var(--color-border-strong)"
        strokeWidth="1.5"
      />

      {/* Coat inner collar */}
      <path d="M 27 45 L 32 54 L 37 45 Z" fill="var(--color-primary)" />

      {/* Stethoscope around neck */}
      <path
        d="M 22 46 C 21 53 26 56 32 56 C 38 56 43 53 42 46"
        stroke="var(--color-info)"
        strokeWidth="2.2"
        strokeLinecap="round"
        fill="none"
      />
      <circle
        cx="42"
        cy="52"
        r="2.6"
        fill="var(--color-info)"
        stroke="var(--color-surface)"
        strokeWidth="1"
      />

      {/* Warm face (slightly flushed when angry/shouting) */}
      <ellipse
        cx="32"
        cy="31"
        rx="14.5"
        ry="15"
        fill={mood === "angry" ? "#F7BFA8" : "#FAD4C0"}
      />

      {/* Side bangs */}
      <path
        d="M 17 28 C 20 19 29 17 34 19 C 38 20 44 21 47 28 C 46 18 40 13 32 13 C 23 13 17 19 17 28 Z"
        fill="#2B1B24"
      />

      {/* Cute hair clip heart */}
      <path
        d="M 43 21.5 C 43 21.5 40.5 19.6 40.5 18 C 40.5 17 41.3 16.3 42.1 16.3 C 42.6 16.3 42.9 16.6 43 17 C 43.1 16.6 43.4 16.3 43.9 16.3 C 44.7 16.3 45.5 17 45.5 18 C 45.5 19.6 43 21.5 43 21.5 Z"
        fill="var(--color-primary)"
      />

      {/* Blush cheeks */}
      <ellipse
        cx="23.5"
        cy="34.5"
        rx="2.9"
        ry="1.7"
        fill="var(--color-primary)"
        fillOpacity={mood === "angry" || mood === "excited" ? "0.42" : "0.22"}
      />
      <ellipse
        cx="40.5"
        cy="34.5"
        rx="2.9"
        ry="1.7"
        fill="var(--color-primary)"
        fillOpacity={mood === "angry" || mood === "excited" ? "0.42" : "0.22"}
      />

      {/* Mood-reactive eyebrows */}
      {mood === "angry" ? (
        <>
          <path d="M 21.5 23.5 L 29.2 27.6" stroke="#2B1B24" strokeWidth="2.3" strokeLinecap="round" />
          <path d="M 42.5 23.5 L 34.8 27.6" stroke="#2B1B24" strokeWidth="2.3" strokeLinecap="round" />
        </>
      ) : mood === "sassy" ? (
        <>
          <path d="M 22.5 24.5 L 28.5 26.8" stroke="#2B1B24" strokeWidth="1.9" strokeLinecap="round" />
          <path d="M 41.5 24.5 L 35.5 26.8" stroke="#2B1B24" strokeWidth="1.9" strokeLinecap="round" />
        </>
      ) : mood === "excited" ? (
        <>
          <path d="M 22.5 24.8 Q 25.5 22.2 28.5 24.8" stroke="#2B1B24" strokeWidth="1.7" strokeLinecap="round" fill="none" />
          <path d="M 35.5 24.8 Q 38.5 22.2 41.5 24.8" stroke="#2B1B24" strokeWidth="1.7" strokeLinecap="round" fill="none" />
        </>
      ) : mood === "thinking" ? (
        <>
          <path d="M 23 26 Q 25.5 24 28 25.5" stroke="#2B1B24" strokeWidth="1.6" strokeLinecap="round" fill="none" />
          <path d="M 36 25.5 Q 38.5 24 41 26" stroke="#2B1B24" strokeWidth="1.6" strokeLinecap="round" fill="none" />
        </>
      ) : (
        <>
          <path d="M 23 26.2 Q 25.5 24.6 28 26.2" stroke="#2B1B24" strokeWidth="1.5" strokeLinecap="round" fill="none" />
          <path d="M 36 26.2 Q 38.5 24.6 41 26.2" stroke="#2B1B24" strokeWidth="1.5" strokeLinecap="round" fill="none" />
        </>
      )}

      {/* Eyes */}
      {mood === "excited" ? (
        <>
          <path d="M 23.5 31 Q 26 27.6 28.5 31" stroke="#1C1C1C" strokeWidth="2.1" strokeLinecap="round" fill="none" />
          <path d="M 35.5 31 Q 38 27.6 40.5 31" stroke="#1C1C1C" strokeWidth="2.1" strokeLinecap="round" fill="none" />
        </>
      ) : (
        <>
          <circle cx="26" cy="30.5" r={mood === "angry" ? 2.3 : 2.1} fill="#1C1C1C" />
          <circle cx="26.7" cy="29.8" r="0.7" fill="#FFFFFF" />
          <circle cx="38" cy="30.5" r={mood === "angry" ? 2.3 : 2.1} fill="#1C1C1C" />
          <circle cx="38.7" cy="29.8" r="0.7" fill="#FFFFFF" />
        </>
      )}

      {/* Mouth */}
      {mood === "angry" ? (
        /* Dramatic open shouting mouth */
        <g>
          <path
            d="M 26.8 39.2 Q 32 33.4 37.2 39.2 Q 32 42.2 26.8 39.2 Z"
            fill="#9F1239"
            stroke="#6B091E"
            strokeWidth="1.2"
          />
          <path d="M 28.8 38.2 Q 32 37.2 35.2 38.2" stroke="#FFFFFF" strokeWidth="1.5" strokeLinecap="round" />
        </g>
      ) : mood === "sassy" ? (
        <path
          d="M 28.5 37.2 Q 32 35.2 35.5 37.2"
          stroke="#9F1239"
          strokeWidth="1.9"
          strokeLinecap="round"
          fill="none"
        />
      ) : mood === "excited" ? (
        <path
          d="M 26.5 35.2 Q 32 42.2 37.5 35.2 Z"
          fill="#E11D48"
          stroke="#9F1239"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
      ) : mood === "thinking" ? (
        <circle cx="32" cy="36.8" r="1.5" fill="#9F1239" />
      ) : (
        <path
          d="M 27.5 35.8 Q 32 40.2 36.5 35.8"
          stroke="#9F1239"
          strokeWidth="2"
          strokeLinecap="round"
          fill="none"
        />
      )}

      {/* Cute comic anger mark when shouting */}
      {mood === "angry" && (
        <g stroke="#E11D48" strokeWidth="2.1" strokeLinecap="round">
          <path d="M 48 11 L 51 14" />
          <path d="M 54 11 L 51 14" />
          <path d="M 48 17 L 51 14" />
          <path d="M 54 17 L 51 14" />
        </g>
      )}

      {/* Sparkles when excited */}
      {mood === "excited" && (
        <g fill="var(--color-warning)">
          <path d="M 51 10 L 52.2 13 L 55 14 L 52.2 15 L 51 18 L 49.8 15 L 47 14 L 49.8 13 Z" />
          <circle cx="12" cy="14" r="2" />
        </g>
      )}
    </svg>
  );
}
