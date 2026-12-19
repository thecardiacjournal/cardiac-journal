"use client";

import { RotateCcwIcon } from "@/components/Icons";
import { useEchoQuiz } from "@/hooks/useEchoQuiz";
import type { EchoQuizListResult } from "@/lib/echo-quiz-types";
import { EchoQuizCard } from "./EchoQuizCard";
import { QuizError } from "./QuizError";
import { QuizProgress } from "./QuizProgress";
import { QuizSkeleton } from "./QuizSkeleton";

interface EchoQuizViewProps {
  initialData?: EchoQuizListResult;
}

export function EchoQuizView({ initialData }: EchoQuizViewProps) {
  const {
    currentIndex,
    currentQuiz,
    totalPublished,
    loading,
    refreshing,
    error,
    configured,
    revealedAnswer,
    revealing,
    revealError,
    canPrev,
    canNext,
    goPrev,
    goNext,
    revealAnswer,
    refresh,
  } = useEchoQuiz(initialData);

  if (loading) {
    return <QuizSkeleton />;
  }

  if (error) {
    return <QuizError mode="error" message={error} onRetry={() => void refresh()} />;
  }

  if (!configured) {
    return (
      <QuizError
        mode="empty"
        message="Echo diagnosis cases are being prepared and will be available shortly."
      />
    );
  }

  if (!currentQuiz || totalPublished === 0) {
    return <QuizError mode="empty" onRetry={() => void refresh()} />;
  }

  return (
    <div className="space-y-5">
      {/* Progress + Refresh Bar */}
      <div className="flex flex-col gap-3 rounded-2xl border border-border bg-surface px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-5">
        <div className="flex-1">
          <QuizProgress
            currentIndex={currentIndex}
            totalPublished={totalPublished}
          />
        </div>

        <button
          type="button"
          onClick={() => void refresh()}
          disabled={refreshing}
          aria-label="Refresh published Echo cases"
          className="inline-flex min-h-[38px] shrink-0 items-center justify-center gap-1.5 rounded-xl border border-border bg-background px-3 text-xs font-semibold text-text-secondary transition-colors hover:border-primary hover:text-primary disabled:opacity-60"
        >
          <RotateCcwIcon
            width={13}
            height={13}
            className={refreshing ? "animate-spin" : ""}
          />
          <span>{refreshing ? "Refreshing…" : "Refresh"}</span>
        </button>
      </div>

      {/* Active Echo Quiz Card */}
      <EchoQuizCard
        key={currentQuiz.quizId}
        quiz={currentQuiz}
        revealedAnswer={revealedAnswer}
        revealing={revealing}
        revealError={revealError}
        canPrev={canPrev}
        canNext={canNext}
        onReveal={() => void revealAnswer()}
        onPrev={goPrev}
        onNext={goNext}
      />

      <p className="text-center text-xs text-text-secondary">
        Tip: Use your keyboard{" "}
        <kbd className="rounded border border-border bg-surface px-1.5 py-0.5 font-mono text-[11px]">
          ←
        </kbd>{" "}
        and{" "}
        <kbd className="rounded border border-border bg-surface px-1.5 py-0.5 font-mono text-[11px]">
          →
        </kbd>{" "}
        arrow keys to move between cases.
      </p>
    </div>
  );
}
