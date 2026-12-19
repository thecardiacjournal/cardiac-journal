/**
 * Playful, theme-reactive cardiology mascot avatar ("Pulsey") for the Study Assistant.
 * Pure inline SVG — zero network requests, adapts automatically to Light, Dark, and Red Grid themes.
 */
export function PulseyAvatar({
  size = 36,
  pulse = false,
  className = "",
}: {
  size?: number;
  pulse?: boolean;
  className?: string;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className={`shrink-0 ${pulse ? "pulsey-beat" : ""} ${className}`}
    >
      {/* Subtle rounded square badge background */}
      <rect
        x="2"
        y="2"
        width="60"
        height="60"
        rx="16"
        fill="var(--color-primary-tint)"
        stroke="var(--color-primary)"
        strokeWidth="2.5"
      />

      {/* Little stethoscope antenna curve behind head */}
      <path
        d="M 16 26 C 12 14 22 9 32 9 C 42 9 52 14 48 26"
        stroke="var(--color-info)"
        strokeWidth="2.8"
        strokeLinecap="round"
        fill="none"
      />
      <circle cx="15" cy="28" r="2.8" fill="var(--color-info)" />
      <circle cx="49" cy="28" r="2.8" fill="var(--color-info)" />

      {/* Plump friendly heart body */}
      <path
        d="M 32 53 C 32 53 12 40.5 12 26.8 C 12 20.3 17 15.5 23.2 15.5 C 27.1 15.5 30.2 17.5 32 20.6 C 33.8 17.5 36.9 15.5 40.8 15.5 C 47 15.5 52 20.3 52 26.8 C 52 40.5 32 53 32 53 Z"
        fill="var(--color-primary)"
      />

      {/* Glossy highlight */}
      <path
        d="M 19 22.5 C 20.5 19.6 23.8 18.8 26 20"
        stroke="#FFFFFF"
        strokeOpacity="0.65"
        strokeWidth="2.5"
        strokeLinecap="round"
      />

      {/* Rosy cheeks */}
      <ellipse cx="21.5" cy="33.5" rx="3" ry="1.9" fill="#FFFFFF" fillOpacity="0.32" />
      <ellipse cx="42.5" cy="33.5" rx="3" ry="1.9" fill="#FFFFFF" fillOpacity="0.32" />

      {/* Happy eyes */}
      <circle cx="24.5" cy="29.5" r="2.5" fill="#FFFFFF" />
      <circle cx="25.2" cy="28.8" r="0.9" fill="#1C1C1C" />
      <circle cx="39.5" cy="29.5" r="2.5" fill="#FFFFFF" />
      <circle cx="40.2" cy="28.8" r="0.9" fill="#1C1C1C" />

      {/* Friendly smile */}
      <path
        d="M 27.5 34.5 Q 32 38.8 36.5 34.5"
        stroke="#FFFFFF"
        strokeWidth="2.2"
        strokeLinecap="round"
        fill="none"
      />

      {/* Mini ECG sparkle chest stripe */}
      <path
        d="M 22 42.5 L 27.5 42.5 L 29.8 38.8 L 32.5 45.8 L 35 40.5 L 36.8 42.5 L 42 42.5"
        stroke="#FFFFFF"
        strokeOpacity="0.92"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
    </svg>
  );
}
