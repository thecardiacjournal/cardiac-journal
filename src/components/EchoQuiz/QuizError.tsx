"use client";

import { AlertTriangleIcon, HeartWaveIcon, RotateCcwIcon } from "@/components/Icons";

interface QuizErrorProps {
  mode: "error" | "empty";
  message?: string;
  onRetry?: () => void;
}

export function QuizError({ mode, message, onRetry }: QuizErrorProps) {
  const isError = mode === "error";

  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-border bg-surface px-6 py-14 text-center">
      <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-full border border-border bg-background text-primary">
        {isError ? (
          <AlertTriangleIcon width={22} height={22} />
        ) : (
          <HeartWaveIcon width={22} height={22} />
        )}
      </div>

      <h2 className="font-serif text-xl font-bold text-text-primary">
        {isError ? "Unable to load Echo Library" : "No published Echo cases yet"}
      </h2>

      <p className="mt-2 max-w-md text-sm leading-relaxed text-text-secondary">
        {message ??
          (isError
            ? "Something interrupted loading the Echo cases. Please try again in a moment."
            : "New echocardiography diagnosis cases will appear here automatically once published.")}
      </p>

      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="mt-6 inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-primary bg-primary-bg px-5 text-sm font-semibold text-text-on-primary transition-colors hover:bg-primary-bg-hover"
        >
          <RotateCcwIcon width={15} height={15} />
          <span>Try again</span>
        </button>
      )}
    </div>
  );
}
