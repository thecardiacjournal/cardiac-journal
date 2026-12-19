export function QuizSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading Echo Library"
      className="space-y-6 rounded-2xl border border-border bg-surface p-5 sm:p-7"
    >
      <div className="flex items-center justify-between">
        <div className="h-6 w-36 animate-pulse rounded bg-border/60" />
        <div className="h-5 w-20 animate-pulse rounded bg-border/60" />
      </div>

      <div className="aspect-video w-full animate-pulse rounded-2xl bg-border/40" />

      <div className="space-y-2">
        <div className="h-4 w-28 animate-pulse rounded bg-border/60" />
        <div className="h-7 w-2/3 animate-pulse rounded bg-border/60" />
      </div>

      <div className="h-12 w-44 animate-pulse rounded-xl bg-border/60" />

      <div className="flex justify-between border-t border-border pt-5">
        <div className="h-11 w-28 animate-pulse rounded-xl bg-border/50" />
        <div className="h-11 w-28 animate-pulse rounded-xl bg-border/50" />
      </div>
    </div>
  );
}
