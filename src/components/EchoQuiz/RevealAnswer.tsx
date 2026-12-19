"use client";

import { CheckSquareIcon } from "@/components/Icons";

interface RevealAnswerProps {
  revealedAnswer: string | null;
  revealing: boolean;
  error: string | null;
  onReveal: () => void;
}

/**
 * Clean Reveal Answer control — no MCQ options, no radio buttons, no scoring, no explanation.
 */
export function RevealAnswer({
  revealedAnswer,
  revealing,
  error,
  onReveal,
}: RevealAnswerProps) {
  if (revealedAnswer !== null) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="answer-panel-reveal rounded-xl border border-primary/50 bg-primary-tint px-5 py-4"
      >
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.08em] text-primary">
          <CheckSquareIcon width={15} height={15} />
          <span>Diagnosis</span>
        </div>
        <p className="mt-1.5 font-serif text-xl font-bold text-text-primary sm:text-2xl">
          {revealedAnswer}
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <button
        type="button"
        onClick={onReveal}
        disabled={revealing}
        className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl border-2 border-primary-bg bg-primary-bg px-6 text-sm font-semibold uppercase tracking-[0.06em] text-text-on-primary transition-colors duration-150 ease-out hover:border-primary-bg-hover hover:bg-primary-bg-hover active:scale-[0.99] disabled:cursor-wait disabled:opacity-75 sm:w-auto"
      >
        {revealing ? (
          <>
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-text-on-primary border-t-transparent" />
            <span>Revealing…</span>
          </>
        ) : (
          <span>Reveal Answer</span>
        )}
      </button>

      {error && (
        <p role="alert" className="text-xs font-medium text-error">
          {error}
        </p>
      )}
    </div>
  );
}
