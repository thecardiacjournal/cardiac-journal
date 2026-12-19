"use client";

import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useState,
  useSyncExternalStore,
} from "react";
import type {
  PublicCaseMeta,
  RevealedCaseAnswer,
} from "@/lib/case-answer-types";
import type { DriveFolderResult } from "@/lib/drive-types";
import { Badge } from "./Badge";
import { Callout } from "./Callout";
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  ArrowUpRightIcon,
  CheckSquareIcon,
  CloseIcon,
  PlayIcon,
  SearchIcon,
} from "./Icons";

function createProgressStore(storageKey: string) {
  const listeners = new Set<() => void>();
  let cachedRaw: string | null = null;
  let cachedList: string[] = [];

  const emit = () => {
    listeners.forEach((l) => l());
  };

  return {
    subscribe(listener: () => void) {
      listeners.add(listener);
      const onStorage = (e: StorageEvent) => {
        if (e.key === storageKey) emit();
      };
      if (typeof window !== "undefined") {
        window.addEventListener("storage", onStorage);
      }
      return () => {
        listeners.delete(listener);
        if (typeof window !== "undefined") {
          window.removeEventListener("storage", onStorage);
        }
      };
    },
    getSnapshot(): string[] {
      if (typeof window === "undefined") return cachedList;
      try {
        const raw = window.localStorage.getItem(storageKey);
        if (raw !== cachedRaw) {
          cachedRaw = raw;
          const parsed = raw ? JSON.parse(raw) : [];
          cachedList = Array.isArray(parsed)
            ? parsed.filter((x): x is string => typeof x === "string")
            : [];
        }
      } catch {
        cachedList = [];
      }
      return cachedList;
    },
    getServerSnapshot(): string[] {
      return [];
    },
    markReviewed(id: string) {
      if (typeof window === "undefined") return;
      const current = new Set(this.getSnapshot());
      if (current.has(id)) return;
      current.add(id);
      const next = Array.from(current);
      // Always update in-memory state first so progress ticks even when strict
      // browser shields (e.g., Brave) block localStorage writes.
      cachedList = next;
      try {
        const raw = JSON.stringify(next);
        cachedRaw = raw;
        window.localStorage.setItem(storageKey, raw);
      } catch {
        // Ignore storage errors in private mode or strict shields.
      }
      emit();
    },
    reset() {
      if (typeof window === "undefined") return;
      try {
        window.localStorage.removeItem(storageKey);
      } catch {
        // Ignore storage errors.
      }
      cachedRaw = null;
      cachedList = [];
      emit();
    },
  };
}

function CaseAnswerPanel({
  meta,
  revealedAnswer,
  isLoading,
  errorText,
  mode,
  selectedOptionIndex,
  onSelectOption,
  isRevealed,
  onToggleReveal,
  compact = false,
}: {
  meta: PublicCaseMeta | null;
  revealedAnswer: RevealedCaseAnswer | null;
  isLoading: boolean;
  errorText: string | null;
  mode: "ecg" | "echo" | "generic";
  selectedOptionIndex: number | undefined;
  onSelectOption: (idx: number) => void;
  isRevealed: boolean;
  onToggleReveal: () => void;
  compact?: boolean;
}) {
  const panelId = useId();
  const hasOptions = mode === "echo" && Boolean(meta && meta.options.length > 0);
  const showUserResult =
    isRevealed &&
    revealedAnswer?.found &&
    revealedAnswer.correctOptionIndex !== null &&
    selectedOptionIndex !== undefined;
  const isUserCorrect =
    showUserResult && selectedOptionIndex === revealedAnswer.correctOptionIndex;

  if (mode === "generic" && !meta) {
    return null;
  }

  return (
    <div
      className={
        compact ? "space-y-3" : "mt-4 space-y-3 border-t border-border pt-4"
      }
    >
      {meta?.question && (
        <p className="text-sm font-medium leading-relaxed text-text-primary">
          {meta.question}
        </p>
      )}

      {/* Interactive MCQ Options (answers are NOT loaded until "View answer" is pressed) */}
      {hasOptions && meta && (
        <div
          className="space-y-2"
          role="radiogroup"
          aria-label="Answer options"
        >
          {meta.options.map((option, idx) => {
            const isSelected = selectedOptionIndex === idx;
            const isCorrectOption =
              isRevealed &&
              revealedAnswer?.found &&
              revealedAnswer.correctOptionIndex === idx;
            const isWrongSelection =
              isRevealed &&
              isSelected &&
              revealedAnswer?.found &&
              revealedAnswer.correctOptionIndex !== null &&
              revealedAnswer.correctOptionIndex !== idx;

            let optionClasses =
              "border-border bg-background text-text-primary hover:border-primary hover:bg-primary-tint/50";
            if (isCorrectOption) {
              optionClasses =
                "border-success bg-success-tint text-success font-semibold";
            } else if (isWrongSelection) {
              optionClasses = "border-error bg-error-tint text-error";
            } else if (isSelected) {
              optionClasses =
                "border-primary bg-primary-tint text-primary font-semibold";
            }

            return (
              <button
                key={option.label}
                type="button"
                role="radio"
                aria-checked={isSelected}
                onClick={() => onSelectOption(idx)}
                className={`flex min-h-[42px] w-full items-start gap-2.5 border px-3 py-2 text-left text-sm leading-snug transition-colors duration-150 ease-out ${optionClasses}`}
              >
                <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center border border-current text-[11px] font-bold">
                  {option.label}
                </span>
                <span className="flex-1">{option.text}</span>
              </button>
            );
          })}
        </div>
      )}

      {/* View Answer Toggle Button (fetches strictly from server API on press) */}
      <button
        type="button"
        aria-expanded={isRevealed}
        aria-controls={panelId}
        disabled={isLoading}
        onClick={onToggleReveal}
        className={`inline-flex min-h-[40px] w-full items-center justify-center gap-2 border-2 px-4 py-2 text-xs font-semibold uppercase tracking-[0.06em] transition-colors duration-150 ease-out disabled:opacity-60 ${
          isRevealed
            ? "border-border-strong bg-background text-text-primary hover:border-primary hover:text-primary"
            : "border-primary bg-primary-bg text-text-on-primary hover:border-primary-hover hover:bg-primary-hover"
        }`}
      >
        {isLoading
          ? "Loading answer…"
          : isRevealed
            ? "Hide answer"
            : "View answer"}
      </button>

      {/* Revealed Answer Box */}
      {isRevealed && (
        <div
          id={panelId}
          className="answer-panel-reveal border border-border border-l-4 border-l-primary bg-background p-4 text-sm leading-relaxed"
        >
          {isLoading ? (
            <p className="text-[13px] text-text-secondary">Fetching answer…</p>
          ) : errorText ? (
            <p className="text-[13px] text-error">{errorText}</p>
          ) : revealedAnswer?.found ? (
            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="overline-label text-primary">
                  {mode === "ecg" ? "ECG interpretation" : "Answer"}
                </p>
                {showUserResult && (
                  <Badge
                    variant={isUserCorrect ? "success" : "error"}
                    uppercase
                  >
                    {isUserCorrect ? "Correct" : "Try reviewing"}
                  </Badge>
                )}
              </div>

              {revealedAnswer.answer && (
                <p className="font-serif text-[15px] font-bold leading-snug text-text-primary">
                  {revealedAnswer.answer}
                </p>
              )}

              {revealedAnswer.details.length > 0 && (
                <dl className="grid grid-cols-2 gap-x-4 gap-y-1.5 border-y border-border py-2.5 text-xs sm:grid-cols-3">
                  {revealedAnswer.details.map((detail) => (
                    <div key={detail.label}>
                      <dt className="font-semibold uppercase tracking-[0.05em] text-text-secondary">
                        {detail.label}
                      </dt>
                      <dd className="mt-0.5 tabular-nums text-text-primary">
                        {detail.value}
                      </dd>
                    </div>
                  ))}
                </dl>
              )}

              {revealedAnswer.explanation && (
                <p className="text-[13px] leading-relaxed text-text-secondary">
                  {revealedAnswer.explanation}
                </p>
              )}
            </div>
          ) : (
            <p className="text-[13px] text-text-secondary">
              The answer for this case is being finalized and will appear here
              shortly.
            </p>
          )}
        </div>
      )}
    </div>
  );
}

export function DriveMediaGallery({
  result,
  title,
  description,
  emptyMessage = "No cases have been published yet. Please check back soon.",
  standalone = false,
  hideHeader = false,
  mode = "generic",
  caseMeta = {},
}: {
  result: DriveFolderResult;
  title: string;
  description: string;
  emptyMessage?: string;
  standalone?: boolean;
  hideHeader?: boolean;
  mode?: "ecg" | "echo" | "generic";
  /** Answer-free metadata only — actual answers load strictly from POST /api/case-answer. */
  caseMeta?: Record<string, PublicCaseMeta>;
}) {
  const searchId = useId();
  const categorySelectId = useId();
  const difficultySelectId = useId();
  const [query, setQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState<"all" | "image" | "video">("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [difficultyFilter, setDifficultyFilter] = useState("all");
  const [activeItemId, setActiveItemId] = useState<string | null>(null);
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});
  const [revealedAnswers, setRevealedAnswers] = useState<
    Record<string, RevealedCaseAnswer>
  >({});
  const [loadingIds, setLoadingIds] = useState<Record<string, boolean>>({});
  const [errorIds, setErrorIds] = useState<Record<string, string | null>>({});
  const [batchLoading, setBatchLoading] = useState(false);
  const [selectedOptions, setSelectedOptions] = useState<Record<string, number>>(
    {}
  );

  const progressStore = useMemo(
    () => createProgressStore(`tcj-reviewed-${mode}`),
    [mode]
  );
  const reviewedIds = useSyncExternalStore(
    progressStore.subscribe,
    () => progressStore.getSnapshot(),
    () => progressStore.getServerSnapshot()
  );

  const entries = useMemo(() => {
    return result.items
      .filter(
        (item) =>
          item.kind !== "sheet" &&
          item.kind !== "doc" &&
          item.mimeType !== "application/vnd.google-apps.spreadsheet"
      )
      .map((item) => ({
        item,
        meta: caseMeta[item.id] ?? null,
      }));
  }, [result.items, caseMeta]);

  const categories = useMemo(() => {
    const set = new Set<string>();
    entries.forEach((e) => {
      if (e.meta?.category) set.add(e.meta.category);
    });
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [entries]);

  const difficulties = useMemo(() => {
    const set = new Set<string>();
    entries.forEach((e) => {
      if (e.meta?.difficulty) set.add(e.meta.difficulty);
    });
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [entries]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return entries.filter(({ item, meta }) => {
      const matchesType = typeFilter === "all" || item.kind === typeFilter;
      const matchesCategory =
        categoryFilter === "all" || meta?.category === categoryFilter;
      const matchesDifficulty =
        difficultyFilter === "all" || meta?.difficulty === difficultyFilter;
      const matchesQuery =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.displayName.toLowerCase().includes(q) ||
        (meta?.question.toLowerCase().includes(q) ?? false) ||
        (meta?.category.toLowerCase().includes(q) ?? false) ||
        (meta?.caseLabel.toLowerCase().includes(q) ?? false);
      return matchesType && matchesCategory && matchesDifficulty && matchesQuery;
    });
  }, [entries, query, typeFilter, categoryFilter, difficultyFilter]);

  const activeIndex = useMemo(
    () =>
      activeItemId
        ? filtered.findIndex((entry) => entry.item.id === activeItemId)
        : -1,
    [filtered, activeItemId]
  );
  const activeEntry = activeIndex >= 0 ? filtered[activeIndex] : null;

  const hasVideos = useMemo(
    () => entries.some((e) => e.item.kind === "video"),
    [entries]
  );

  const reviewedCount = useMemo(() => {
    const validIds = new Set(entries.map((e) => e.item.id));
    return reviewedIds.filter((id) => validIds.has(id)).length;
  }, [entries, reviewedIds]);

  const allFilteredRevealed =
    filtered.length > 0 && filtered.every(({ item }) => revealedIds[item.id]);

  const fetchSingleAnswer = useCallback(
    async (item: { id: string; name: string; displayName: string }) => {
      if (mode !== "ecg" && mode !== "echo") return;
      if (revealedAnswers[item.id]) return;

      setLoadingIds((prev) => ({ ...prev, [item.id]: true }));
      setErrorIds((prev) => ({ ...prev, [item.id]: null }));

      try {
        const res = await fetch("/api/case-answer", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            kind: mode,
            fileId: item.id,
            fileName: item.name,
            displayName: item.displayName,
            selectedOptionIndex: selectedOptions[item.id],
          }),
        });

        if (!res.ok) {
          throw new Error("Unable to fetch answer right now.");
        }

        const data = (await res.json()) as RevealedCaseAnswer;
        setRevealedAnswers((prev) => ({ ...prev, [item.id]: data }));
      } catch {
        setErrorIds((prev) => ({
          ...prev,
          [item.id]: "Unable to load this answer right now. Please try again.",
        }));
      } finally {
        setLoadingIds((prev) => ({ ...prev, [item.id]: false }));
      }
    },
    [mode, revealedAnswers, selectedOptions]
  );

  const toggleReveal = useCallback(
    (item: { id: string; name: string; displayName: string }) => {
      const nextVal = !revealedIds[item.id];
      setRevealedIds((prev) => ({ ...prev, [item.id]: nextVal }));
      if (nextVal) {
        progressStore.markReviewed(item.id);
        void fetchSingleAnswer(item);
      }
    },
    [revealedIds, progressStore, fetchSingleAnswer]
  );

  const toggleRevealAll = async () => {
    if (allFilteredRevealed) {
      setRevealedIds((prev) => {
        const copy = { ...prev };
        filtered.forEach(({ item }) => {
          delete copy[item.id];
        });
        return copy;
      });
      return;
    }

    if (mode !== "ecg" && mode !== "echo") return;

    const toReveal = filtered.map(({ item }) => item);
    setRevealedIds((prev) => {
      const copy = { ...prev };
      toReveal.forEach((item) => {
        copy[item.id] = true;
        progressStore.markReviewed(item.id);
      });
      return copy;
    });

    const missing = toReveal.filter((item) => !revealedAnswers[item.id]);
    if (missing.length === 0) return;

    setBatchLoading(true);
    try {
      const res = await fetch("/api/case-answer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kind: mode,
          items: missing.map((item) => ({
            fileId: item.id,
            fileName: item.name,
            displayName: item.displayName,
            selectedOptionIndex: selectedOptions[item.id],
          })),
        }),
      });
      if (!res.ok) throw new Error("Unable to fetch answers.");
      const data = (await res.json()) as {
        answers?: Record<string, RevealedCaseAnswer>;
      };
      if (data.answers) {
        setRevealedAnswers((prev) => ({ ...prev, ...data.answers }));
      }
    } catch {
      const nextErrors: Record<string, string | null> = {};
      missing.forEach((item) => {
        nextErrors[item.id] = "Unable to load answers right now. Please try again.";
      });
      setErrorIds((prev) => ({ ...prev, ...nextErrors }));
    } finally {
      setBatchLoading(false);
    }
  };

  useLayoutEffect(() => {
    return () => setActiveItemId(null);
  }, []);

  useEffect(() => {
    if (!activeEntry) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setActiveItemId(null);
      } else if (e.key === "ArrowRight" && activeIndex < filtered.length - 1) {
        setActiveItemId(filtered[activeIndex + 1].item.id);
      } else if (e.key === "ArrowLeft" && activeIndex > 0) {
        setActiveItemId(filtered[activeIndex - 1].item.id);
      }
    };
    document.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [activeEntry, activeIndex, filtered]);

  const isStudyMode = mode === "ecg" || mode === "echo";
  const gridClasses = isStudyMode
    ? "grid grid-cols-1 gap-6 md:grid-cols-2"
    : "grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4";

  return (
    <section className={standalone ? "" : "mt-14 border-t border-border pt-10"}>
      {!hideHeader && (
        <div className="mb-6 max-w-[700px]">
          <p className="overline-label text-primary">Image library</p>
          <h2 className="mt-2">{title}</h2>
          <p className="mt-2 text-[15px] leading-relaxed text-text-secondary">
            {description}
          </p>
        </div>
      )}

      {!result.configured ? (
        <div className="border border-border bg-white">
          <iframe
            src={`https://drive.google.com/embeddedfolderview?id=${encodeURIComponent(result.folderId)}#grid`}
            title={title}
            loading="lazy"
            className="h-[520px] w-full border-0"
          />
        </div>
      ) : result.error ? (
        <Callout type="caution" title="Temporarily unavailable">
          <p>
            Unable to load these cases right now. Please refresh or try again in
            a moment.
          </p>
        </Callout>
      ) : (
        <>
          {/* Filter & Study Progress Bar */}
          <div className="mb-6 space-y-4 border border-border bg-surface p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="relative w-full max-w-sm">
                <label htmlFor={searchId} className="sr-only">
                  Search cases
                </label>
                <SearchIcon
                  width={16}
                  height={16}
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary"
                />
                <input
                  id={searchId}
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search cases by name or topic"
                  className="h-11 w-full border border-border bg-background pl-9 pr-3 text-sm text-text-primary placeholder:text-text-secondary/70 hover:border-text-secondary focus:border-border-strong"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {hasVideos &&
                  (["all", "image", "video"] as const).map((t) => (
                    <button
                      key={t}
                      type="button"
                      aria-pressed={typeFilter === t}
                      onClick={() => setTypeFilter(t)}
                      className={`min-h-[40px] border px-3.5 text-xs font-semibold capitalize transition-colors duration-150 ease-out ${
                        typeFilter === t
                          ? "border-primary-bg bg-primary-bg text-text-on-primary"
                          : "border-border bg-background text-text-primary hover:border-primary hover:text-primary"
                      }`}
                    >
                      {t === "all" ? `All (${entries.length})` : `${t}s`}
                    </button>
                  ))}

                {isStudyMode && filtered.length > 0 && (
                  <button
                    type="button"
                    disabled={batchLoading}
                    onClick={() => void toggleRevealAll()}
                    className="min-h-[40px] border border-border bg-background px-3.5 text-xs font-semibold text-text-primary transition-colors duration-150 ease-out hover:border-primary hover:text-primary disabled:opacity-60"
                  >
                    {batchLoading
                      ? "Loading answers…"
                      : allFilteredRevealed
                        ? "Hide all answers"
                        : "Show all answers"}
                  </button>
                )}
              </div>
            </div>

            {(categories.length > 0 ||
              difficulties.length > 0 ||
              (isStudyMode && entries.length > 0)) && (
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-3">
                <div className="flex flex-wrap items-center gap-3">
                  {categories.length > 0 && (
                    <div className="flex items-center gap-2">
                      <label
                        htmlFor={categorySelectId}
                        className="text-xs font-semibold uppercase tracking-[0.06em] text-text-secondary"
                      >
                        Category
                      </label>
                      <select
                        id={categorySelectId}
                        value={categoryFilter}
                        onChange={(e) => setCategoryFilter(e.target.value)}
                        className="h-9 border border-border bg-background px-2.5 text-xs text-text-primary"
                      >
                        <option value="all">All</option>
                        {categories.map((cat) => (
                          <option key={cat} value={cat}>
                            {cat}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  {difficulties.length > 0 && (
                    <div className="flex items-center gap-2">
                      <label
                        htmlFor={difficultySelectId}
                        className="text-xs font-semibold uppercase tracking-[0.06em] text-text-secondary"
                      >
                        Level
                      </label>
                      <select
                        id={difficultySelectId}
                        value={difficultyFilter}
                        onChange={(e) => setDifficultyFilter(e.target.value)}
                        className="h-9 border border-border bg-background px-2.5 text-xs text-text-primary"
                      >
                        <option value="all">All</option>
                        {difficulties.map((diff) => (
                          <option key={diff} value={diff}>
                            {diff}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}
                </div>

                {isStudyMode && entries.length > 0 && (
                  <div className="flex items-center gap-3 text-xs text-text-secondary">
                    <span className="inline-flex items-center gap-1.5 tabular-nums">
                      <CheckSquareIcon
                        width={14}
                        height={14}
                        className="text-primary"
                      />
                      <span>
                        <strong className="text-text-primary">
                          {reviewedCount}
                        </strong>{" "}
                        / {entries.length} reviewed
                      </span>
                    </span>
                    {reviewedCount > 0 && (
                      <button
                        type="button"
                        onClick={() => progressStore.reset()}
                        className="font-semibold text-primary underline underline-offset-4 hover:text-primary-hover"
                      >
                        Reset
                      </button>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>

          {filtered.length === 0 ? (
            <div className="border border-border bg-surface p-6 text-sm text-text-secondary">
              {entries.length === 0
                ? emptyMessage
                : "No cases match your current search or filter."}
            </div>
          ) : (
            <div className={gridClasses}>
              {filtered.map(({ item, meta }) => {
                const isReviewed = reviewedIds.includes(item.id);
                const isRevealed = Boolean(revealedIds[item.id]);

                return (
                  <article
                    key={item.id}
                    className="flex flex-col border border-border bg-surface p-4 transition-colors duration-150 ease-out hover:border-border-strong"
                  >
                    {/* Clickable ECG / Echo image or video thumbnail */}
                    <button
                      type="button"
                      onClick={() => setActiveItemId(item.id)}
                      className="group relative mb-3 block w-full overflow-hidden border border-border bg-background text-left focus:outline-none"
                      aria-label={`Inspect ${item.displayName}`}
                    >
                      <div
                        className={
                          mode === "ecg"
                            ? "aspect-[16/9] w-full overflow-hidden bg-background"
                            : "aspect-[4/3] w-full overflow-hidden bg-background"
                        }
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={item.thumbnailUrl}
                          alt={item.displayName}
                          loading="lazy"
                          decoding="async"
                          referrerPolicy="no-referrer"
                          onError={(e) => {
                            const img = e.currentTarget;
                            if (!img.dataset.fallbackTried) {
                              img.dataset.fallbackTried = "1";
                              img.src = `https://lh3.googleusercontent.com/d/${encodeURIComponent(item.id)}=w640`;
                            } else {
                              img.style.display = "none";
                            }
                          }}
                          className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-[1.02]"
                        />
                      </div>
                      {item.kind === "video" && (
                        <span className="absolute bottom-2 right-2 inline-flex items-center gap-1 border border-border bg-surface/95 px-2 py-1 text-xs font-semibold text-primary">
                          <PlayIcon width={12} height={12} />
                          Play video
                        </span>
                      )}
                      <span className="absolute right-2 top-2 border border-border bg-surface/90 px-2 py-0.5 text-[11px] font-semibold text-text-primary opacity-0 transition-opacity group-hover:opacity-100">
                        Expand
                      </span>
                    </button>

                    {/* Meta badges & title */}
                    <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <Badge
                          variant={item.kind === "video" ? "warning" : "brand"}
                          uppercase
                        >
                          {item.kindLabel}
                        </Badge>
                        {meta?.category && (
                          <Badge variant="neutral">{meta.category}</Badge>
                        )}
                        {meta?.difficulty && (
                          <Badge variant="info">{meta.difficulty}</Badge>
                        )}
                      </div>
                      {isStudyMode && isReviewed && (
                        <span
                          className="inline-flex items-center gap-1 text-[11px] font-semibold text-success"
                          title="Reviewed"
                        >
                          <CheckSquareIcon width={13} height={13} />
                          Reviewed
                        </span>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => setActiveItemId(item.id)}
                      className="text-left font-serif text-base font-bold leading-snug text-text-primary transition-colors hover:text-primary hover:underline underline-offset-4"
                    >
                      {item.displayName}
                    </button>

                    {/* Inline Options + View Answer Panel below every ECG / Echo item */}
                    <div className="mt-auto">
                      <CaseAnswerPanel
                        meta={meta}
                        revealedAnswer={revealedAnswers[item.id] ?? null}
                        isLoading={Boolean(loadingIds[item.id]) || (batchLoading && isRevealed && !revealedAnswers[item.id])}
                        errorText={errorIds[item.id] ?? null}
                        mode={mode}
                        selectedOptionIndex={selectedOptions[item.id]}
                        onSelectOption={(idx) =>
                          setSelectedOptions((prev) => ({
                            ...prev,
                            [item.id]: idx,
                          }))
                        }
                        isRevealed={isRevealed}
                        onToggleReveal={() => toggleReveal(item)}
                      />
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </>
      )}

      {/* Fullscreen Viewer Modal with Prev/Next Navigation & API Answer Panel */}
      {activeEntry && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`View ${activeEntry.item.displayName}`}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-2 sm:p-5"
          onClick={() => setActiveItemId(null)}
        >
          <div
            className="modal-pop flex h-[92vh] w-full max-w-6xl flex-col border border-border bg-surface"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3 border-b border-border bg-background px-4 py-3">
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-text-primary">
                  {activeEntry.item.displayName}
                </p>
                <p className="text-xs tabular-nums text-text-secondary">
                  Case {activeIndex + 1} of {filtered.length} ·{" "}
                  {activeEntry.item.kindLabel}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  disabled={activeIndex <= 0}
                  onClick={() =>
                    setActiveItemId(filtered[activeIndex - 1].item.id)
                  }
                  aria-label="Previous case"
                  className="inline-flex h-10 w-10 items-center justify-center border border-border bg-surface text-text-primary hover:border-primary hover:text-primary disabled:opacity-40"
                >
                  <ArrowLeftIcon width={16} height={16} />
                </button>
                <button
                  type="button"
                  disabled={activeIndex >= filtered.length - 1}
                  onClick={() =>
                    setActiveItemId(filtered[activeIndex + 1].item.id)
                  }
                  aria-label="Next case"
                  className="inline-flex h-10 w-10 items-center justify-center border border-border bg-surface text-text-primary hover:border-primary hover:text-primary disabled:opacity-40"
                >
                  <ArrowRightIcon width={16} height={16} />
                </button>
                <a
                  href={activeEntry.item.viewUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hidden min-h-[40px] items-center gap-1 border border-border bg-surface px-3 text-xs font-semibold text-text-primary no-underline hover:border-primary hover:text-primary sm:inline-flex"
                >
                  <span>Open full view</span>
                  <ArrowUpRightIcon width={14} height={14} />
                </a>
                <button
                  type="button"
                  onClick={() => setActiveItemId(null)}
                  aria-label="Close viewer"
                  className="inline-flex h-10 w-10 items-center justify-center border border-border bg-surface text-text-primary hover:border-primary hover:text-primary"
                >
                  <CloseIcon width={18} height={18} />
                </button>
              </div>
            </div>

            <div className="flex min-h-0 flex-1 flex-col overflow-y-auto lg:flex-row">
              <div className="min-h-[340px] flex-1 bg-background lg:min-h-0">
                <iframe
                  src={activeEntry.item.previewUrl}
                  title={activeEntry.item.displayName}
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  className="h-full w-full border-0 bg-background"
                  allow="autoplay; fullscreen"
                />
              </div>

              {isStudyMode && (
                <aside className="w-full shrink-0 border-t border-border bg-surface p-5 lg:w-[360px] lg:overflow-y-auto lg:border-l lg:border-t-0">
                  <p className="overline-label mb-3 text-primary">
                    {mode === "ecg" ? "Self-check" : "Case question"}
                  </p>
                  <CaseAnswerPanel
                    compact
                    meta={activeEntry.meta}
                    revealedAnswer={revealedAnswers[activeEntry.item.id] ?? null}
                    isLoading={
                      Boolean(loadingIds[activeEntry.item.id]) ||
                      (batchLoading &&
                        Boolean(revealedIds[activeEntry.item.id]) &&
                        !revealedAnswers[activeEntry.item.id])
                    }
                    errorText={errorIds[activeEntry.item.id] ?? null}
                    mode={mode}
                    selectedOptionIndex={selectedOptions[activeEntry.item.id]}
                    onSelectOption={(idx) =>
                      setSelectedOptions((prev) => ({
                        ...prev,
                        [activeEntry.item.id]: idx,
                      }))
                    }
                    isRevealed={Boolean(revealedIds[activeEntry.item.id])}
                    onToggleReveal={() => toggleReveal(activeEntry.item)}
                  />
                </aside>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
