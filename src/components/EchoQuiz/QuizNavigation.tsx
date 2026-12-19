"use client";

import { ArrowLeftIcon, ArrowRightIcon } from "@/components/Icons";

interface QuizNavigationProps {
  canPrev: boolean;
  canNext: boolean;
  onPrev: () => void;
  onNext: () => void;
}

export function QuizNavigation({
  canPrev,
  canNext,
  onPrev,
  onNext,
}: QuizNavigationProps) {
  return (
    <nav
      aria-label="Echo case navigation"
      className="flex items-center justify-between gap-3 border-t border-border pt-5"
    >
      <button
        type="button"
        onClick={onPrev}
        disabled={!canPrev}
        className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-border bg-background px-4 text-sm font-semibold text-text-primary transition-colors hover:border-primary hover:text-primary disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-border disabled:hover:text-text-primary"
      >
        <ArrowLeftIcon width={16} height={16} />
        <span>Previous</span>
      </button>

      <button
        type="button"
        onClick={onNext}
        disabled={!canNext}
        className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-border bg-background px-4 text-sm font-semibold text-text-primary transition-colors hover:border-primary hover:text-primary disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-border disabled:hover:text-text-primary"
      >
        <span>Next</span>
        <ArrowRightIcon width={16} height={16} />
      </button>
    </nav>
  );
}
