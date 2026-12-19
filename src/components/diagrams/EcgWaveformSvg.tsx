export type EcgWaveformId =
  | "nsr"
  | "brady"
  | "first-degree-avb"
  | "afib"
  | "aflutter"
  | "stemi"
  | "vt"
  | "lbbb";

function buildPath(id: EcgWaveformId): string {
  const baseline = 152;
  const cal = `M 16 ${baseline} L 28 ${baseline} L 28 ${baseline - 60} L 52 ${baseline - 60} L 52 ${baseline} L 68 ${baseline}`;

  if (id === "nsr" || id === "brady") {
    const step = id === "brady" ? 195 : 132;
    const beats = id === "brady" ? 3 : 4;
    let d = cal;
    for (let i = 0; i < beats; i++) {
      const x = 78 + i * step;
      d += ` L ${x} ${baseline} Q ${x + 12} ${baseline - 18} ${x + 24} ${baseline} L ${x + 36} ${baseline} L ${x + 41} ${baseline + 10} L ${x + 47} ${baseline - 74} L ${x + 54} ${baseline + 20} L ${x + 60} ${baseline} L ${x + 76} ${baseline} Q ${x + 92} ${baseline - 28} ${x + 108} ${baseline}`;
    }
    return `${d} L 624 ${baseline}`;
  }

  if (id === "first-degree-avb") {
    let d = cal;
    for (let i = 0; i < 3; i++) {
      const x = 80 + i * 172;
      d += ` L ${x} ${baseline} Q ${x + 12} ${baseline - 18} ${x + 24} ${baseline} L ${x + 62} ${baseline} L ${x + 67} ${baseline + 10} L ${x + 73} ${baseline - 72} L ${x + 80} ${baseline + 18} L ${x + 86} ${baseline} L ${x + 104} ${baseline} Q ${x + 120} ${baseline - 26} ${x + 136} ${baseline}`;
    }
    return `${d} L 624 ${baseline}`;
  }

  if (id === "afib") {
    const rPositions = [110, 178, 286, 344, 434, 548];
    let d = cal;
    let cur = 68;
    for (const r of rPositions) {
      while (cur < r - 18) {
        const mid = cur + 7;
        const amp = (cur % 14 === 0 ? -5 : 4);
        d += ` Q ${mid} ${baseline + amp} ${cur + 14} ${baseline}`;
        cur += 14;
      }
      d += ` L ${r - 6} ${baseline} L ${r} ${baseline - 72} L ${r + 7} ${baseline + 18} L ${r + 12} ${baseline} Q ${r + 24} ${baseline - 20} ${r + 36} ${baseline}`;
      cur = r + 36;
    }
    return `${d} L 624 ${baseline}`;
  }

  if (id === "aflutter") {
    let d = cal;
    const qrsStarts = [132, 276, 420, 564];
    let x = 68;
    while (x < 620) {
      if (qrsStarts.some((q) => Math.abs(x - q) < 16)) {
        const q = qrsStarts.find((pt) => Math.abs(x - pt) < 16) ?? x;
        d += ` L ${q} ${baseline - 72} L ${q + 7} ${baseline + 22} L ${q + 15} ${baseline - 8}`;
        x = q + 26;
      } else {
        d += ` L ${x + 12} ${baseline + 22} L ${x + 28} ${baseline - 20}`;
        x += 34;
      }
    }
    return d;
  }

  if (id === "stemi") {
    let d = cal;
    for (let i = 0; i < 4; i++) {
      const x = 80 + i * 134;
      d += ` L ${x} ${baseline} Q ${x + 11} ${baseline - 15} ${x + 22} ${baseline} L ${x + 32} ${baseline} L ${x + 38} ${baseline + 18} L ${x + 46} ${baseline - 66} L ${x + 54} ${baseline - 34} Q ${x + 76} ${baseline - 52} ${x + 98} ${baseline - 2} L ${x + 114} ${baseline}`;
    }
    return `${d} L 624 ${baseline}`;
  }

  if (id === "vt") {
    let d = cal;
    for (let i = 0; i < 10; i++) {
      const x = 76 + i * 54;
      d += ` Q ${x + 12} ${baseline - 74} ${x + 26} ${baseline} Q ${x + 40} ${baseline + 62} ${x + 54} ${baseline}`;
    }
    return `${d} L 624 ${baseline}`;
  }

  // lbbb (broad notched R wave in V6 with discordant T wave)
  let d = cal;
  for (let i = 0; i < 3; i++) {
    const x = 82 + i * 170;
    d += ` L ${x} ${baseline} Q ${x + 12} ${baseline - 16} ${x + 24} ${baseline} L ${x + 40} ${baseline} L ${x + 52} ${baseline - 62} L ${x + 62} ${baseline - 44} L ${x + 72} ${baseline - 68} L ${x + 84} ${baseline + 10} Q ${x + 106} ${baseline + 34} ${x + 128} ${baseline}`;
  }
  return `${d} L 624 ${baseline}`;
}

export function EcgWaveformSvg({
  waveformId,
  title,
  compact = false,
  animated = false,
  animationDuration,
}: {
  waveformId: EcgWaveformId;
  title: string;
  compact?: boolean;
  animated?: boolean;
  animationDuration?: string;
}) {
  const path = buildPath(waveformId);

  return (
    <svg
      viewBox="0 0 640 280"
      className="h-auto w-full border border-border bg-surface"
      role="img"
      aria-label={`Synthetic electrocardiogram strip showing ${title}`}
    >
      <defs>
        <pattern
          id={`ecg-small-${waveformId}-${compact ? "c" : "d"}`}
          width="10"
          height="10"
          patternUnits="userSpaceOnUse"
        >
          <path
            d="M 10 0 L 0 0 0 10"
            fill="none"
            stroke="var(--color-ecg-grid-minor)"
            strokeWidth="0.8"
          />
        </pattern>
        <pattern
          id={`ecg-large-${waveformId}-${compact ? "c" : "d"}`}
          width="50"
          height="50"
          patternUnits="userSpaceOnUse"
        >
          <rect
            width="50"
            height="50"
            fill={`url(#ecg-small-${waveformId}-${compact ? "c" : "d"})`}
          />
          <path
            d="M 50 0 L 0 0 0 50"
            fill="none"
            stroke="var(--color-ecg-grid-major)"
            strokeWidth="1.2"
          />
        </pattern>
      </defs>

      <rect
        width="640"
        height="280"
        fill={`url(#ecg-large-${waveformId}-${compact ? "c" : "d"})`}
      />

      <text
        x="16"
        y="26"
        fontSize="11"
        fontWeight="600"
        fill="var(--color-text-secondary)"
        fontFamily="Inter, system-ui, sans-serif"
      >
        {waveformId === "lbbb" ? "LEAD V6" : "LEAD II"} · 25 mm/s · 10 mm/mV
      </text>

      <path
        d={path}
        fill="none"
        stroke="var(--color-primary)"
        strokeWidth={compact ? 2.4 : 2.2}
        strokeLinejoin="miter"
        strokeLinecap="square"
        className={animated ? "ecg-trace-animated" : undefined}
        style={animated && animationDuration ? { animationDuration } : undefined}
      />

      {!compact && (
        <text
          x="16"
          y="262"
          fontSize="10"
          fill="var(--color-text-secondary)"
          fontFamily="Inter, system-ui, sans-serif"
        >
          Calibration: 1 large box = 0.20 s (horizontal) / 0.5 mV (vertical) · Educational schematic
        </text>
      )}
    </svg>
  );
}
