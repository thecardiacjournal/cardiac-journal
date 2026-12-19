const TICKER_ITEMS = [
  "NORMAL HR 60–100 BPM",
  "PR INTERVAL 120–200 MS",
  "QRS DURATION < 120 MS",
  "QTc ≤ 450 MS (M) · ≤ 460 MS (F)",
  "BERNOULLI ΔP = 4v²",
  "SEVERE AS: AVA < 1.0 CM²",
  "HFrEF: LVEF ≤ 40%",
  "BRUCE STAGE: 3 MIN EACH",
  "ALARA: TIME · DISTANCE · SHIELDING",
  "PCWP NORMAL: 6–12 MMHG",
];

export function EcgTickerStrip() {
  const repeated = [...TICKER_ITEMS, ...TICKER_ITEMS];

  return (
    <div
      aria-label="Key cardiology reference values"
      className="ticker-wrap relative overflow-hidden border-b border-border bg-surface py-3"
    >
      <div className="ticker-track items-center gap-8 pr-8">
        {repeated.map((text, idx) => (
          <div
            key={`${text}-${idx}`}
            aria-hidden={idx >= TICKER_ITEMS.length}
            className="flex shrink-0 items-center gap-3 text-[11px] font-semibold tracking-[0.1em] text-text-secondary"
          >
            <span
              aria-hidden="true"
              className="inline-block h-1.5 w-1.5 shrink-0 bg-primary"
            />
            <span className="whitespace-nowrap">{text}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
