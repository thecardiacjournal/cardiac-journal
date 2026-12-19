"use client";

import { Badge } from "@/components/Badge";
import { BrandLogo } from "@/components/BrandLogo";
import type { PublicEchoQuiz } from "@/lib/echo-quiz-types";
import { EchoMediaViewer } from "./EchoMediaViewer";
import { QuizNavigation } from "./QuizNavigation";
import { RevealAnswer } from "./RevealAnswer";

interface EchoQuizCardProps {
  quiz: PublicEchoQuiz;
  revealedAnswer: string | null;
  revealing: boolean;
  revealError: string | null;
  canPrev: boolean;
  canNext: boolean;
  onReveal: () => void;
  onPrev: () => void;
  onNext: () => void;
}

export function EchoQuizCard({
  quiz,
  revealedAnswer,
  revealing,
  revealError,
  canPrev,
  canNext,
  onReveal,
  onPrev,
  onNext,
}: EchoQuizCardProps) {
  return (
    <article className="answer-panel-reveal space-y-6 rounded-2xl border border-border bg-surface p-4 sm:p-7">
      {/* Branding + Echo Case Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
        <div className="flex items-center gap-3">
          <BrandLogo markOnly className="h-7 w-auto" />
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.08em] text-text-secondary">
              The Cardiac Journal · Echo Library
            </p>
            <h2 className="font-serif text-lg font-bold text-text-primary sm:text-xl">
              {quiz.caseNumber}
            </h2>
          </div>
        </div>

        <Badge
          variant={quiz.mediaType === "video" ? "brand" : "info"}
          uppercase
        >
          {quiz.mediaType === "video" ? "Video Case" : "Image Case"}
        </Badge>
      </div>

      {/* Single Media Item (keyed by quizId so loading/error resets cleanly per case) */}
      <EchoMediaViewer key={quiz.quizId} quiz={quiz} />

      {/* Question + Reveal Answer */}
      <div className="space-y-4">
        <div>
          <p className="overline-label text-primary">Question</p>
          <p className="mt-1.5 font-serif text-xl font-bold leading-snug text-text-primary sm:text-2xl">
            {quiz.question}
          </p>
        </div>

        <RevealAnswer
          revealedAnswer={revealedAnswer}
          revealing={revealing}
          error={revealError}
          onReveal={onReveal}
        />
      </div>

      {/* Previous / Next Navigation */}
      <QuizNavigation
        canPrev={canPrev}
        canNext={canNext}
        onPrev={onPrev}
        onNext={onNext}
      />
    </article>
  );
}
