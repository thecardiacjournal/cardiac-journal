"use client";

interface QuizProgressProps {
  currentIndex: number;
  totalPublished: number;
}

export function QuizProgress({
  currentIndex,
  totalPublished,
}: QuizProgressProps) {
  const currentNumber = totalPublished > 0 ? currentIndex + 1 : 0;
  const pct =
    totalPublished > 0 ? Math.round((currentNumber / totalPublished) * 100) : 0;

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-[0.06em] text-text-secondary">
        <span>
          Case <strong className="tabular-nums text-text-primary">{currentNumber}</strong> of{" "}
          <strong className="tabular-nums text-text-primary">{totalPublished}</strong>
        </span>
        <span className="tabular-nums text-primary">{pct}%</span>
      </div>

      <div
        role="progressbar"
        aria-valuenow={currentNumber}
        aria-valuemin={1}
        aria-valuemax={Math.max(1, totalPublished)}
        aria-label={`Echo quiz progress: case ${currentNumber} of ${totalPublished}`}
        className="h-1.5 w-full overflow-hidden rounded-full bg-border"
      >
        <div
          className="h-full rounded-full bg-primary transition-transform duration-300 ease-out"
          style={{
            transform: `scaleX(${pct / 100})`,
            transformOrigin: "left center",
          }}
        />
      </div>
    </div>
  );
}
