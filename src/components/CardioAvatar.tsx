/**
 * Portrait avatar for Inaya AI — sleek circular framing with a subtle mood-reactive ring.
 * Uses local static asset `/inaya-avatar.jpg` (zero external network calls).
 */
export type InayaMood = "happy" | "excited" | "sassy" | "angry" | "caring" | "thinking";

const RING_CLASS: Record<InayaMood, string> = {
  happy: "ring-primary/70",
  excited: "ring-success/80",
  sassy: "ring-warning/80",
  angry: "ring-error",
  caring: "ring-info",
  thinking: "ring-info/80",
};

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
    mood === "angry" ? "assistant-shake" : pulse ? "assistant-beat" : "";

  return (
    <span
      className={`relative inline-block shrink-0 overflow-hidden rounded-full bg-primary-tint ring-2 ${RING_CLASS[mood]} ${animClass} ${className}`}
      style={{ width: size, height: size }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/inaya-avatar.jpg?v=2"
        alt="Inaya AI"
        width={size}
        height={size}
        decoding="async"
        className="h-full w-full object-cover object-top"
      />
    </span>
  );
}
