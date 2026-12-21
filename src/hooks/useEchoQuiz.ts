"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type {
  EchoQuizAnswerResponse,
  EchoQuizListResult,
  PublicEchoQuiz,
} from "@/lib/echo-quiz-types";

export interface UseEchoQuizResult {
  items: PublicEchoQuiz[];
  currentIndex: number;
  currentQuiz: PublicEchoQuiz | null;
  totalPublished: number;
  loading: boolean;
  refreshing: boolean;
  error: string | null;
  configured: boolean;
  revealedAnswer: string | null;
  revealing: boolean;
  revealError: string | null;
  canPrev: boolean;
  canNext: boolean;
  goPrev: () => void;
  goNext: () => void;
  revealAnswer: () => Promise<void>;
  refresh: () => Promise<void>;
}

/**
 * Manages Echo Diagnosis Quiz navigation, automatic answer hiding/reset on navigation,
 * on-demand answer reveal via POST /api/echo-quiz/answer, and live sheet refresh.
 */
export function useEchoQuiz(initial?: EchoQuizListResult): UseEchoQuizResult {
  const [items, setItems] = useState<PublicEchoQuiz[]>(initial?.items ?? []);
  const [configured, setConfigured] = useState<boolean>(
    initial?.configured ?? true
  );
  const [loading, setLoading] = useState<boolean>(!initial);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(initial?.error ?? null);
  const [currentIndex, setCurrentIndex] = useState<number>(0);

  const [revealedAnswer, setRevealedAnswer] = useState<string | null>(null);
  const [revealing, setRevealing] = useState<boolean>(false);
  const [revealError, setRevealError] = useState<string | null>(null);
  // Client-side cache prevents repeat POST /api/echo-quiz/answer calls on Prev/Next.
  const answerCacheRef = useRef<Map<string, string>>(new Map());

  const resetReveal = useCallback(() => {
    setRevealedAnswer(null);
    setRevealing(false);
    setRevealError(null);
  }, []);

  const fetchQuizzes = useCallback(
    async (isRefresh = false) => {
      if (isRefresh) setRefreshing(true);
      else setLoading(true);
      setError(null);

      try {
        const url = isRefresh ? "/api/echo-quiz?refresh=1" : "/api/echo-quiz";
        const res = await fetch(url, isRefresh ? { cache: "no-store" } : undefined);
        const data = (await res.json()) as EchoQuizListResult;
        if (!res.ok && data.error) {
          throw new Error(data.error);
        }
        if (isRefresh) answerCacheRef.current.clear();
        setConfigured(data.configured);
        setItems(data.items ?? []);
        setCurrentIndex((prev) => {
          if (!data.items || data.items.length === 0) return 0;
          return Math.min(prev, data.items.length - 1);
        });
        resetReveal();
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Unable to load Echo Library right now."
        );
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [resetReveal]
  );

  useEffect(() => {
    if (initial) return;
    let active = true;

    const loadInitial = async () => {
      try {
        const res = await fetch("/api/echo-quiz");
        const data = (await res.json()) as EchoQuizListResult;
        if (!active) return;
        if (!res.ok && data.error) {
          throw new Error(data.error);
        }
        setConfigured(data.configured);
        setItems(data.items ?? []);
        setCurrentIndex(0);
      } catch (err) {
        if (!active) return;
        setError(
          err instanceof Error
            ? err.message
            : "Unable to load Echo Library right now."
        );
      } finally {
        if (active) setLoading(false);
      }
    };

    void loadInitial();
    return () => {
      active = false;
    };
  }, [initial]);

  const currentQuiz = items[currentIndex] ?? null;
  const totalPublished = items.length;
  const canPrev = currentIndex > 0;
  const canNext = currentIndex < items.length - 1;

  const goPrev = useCallback(() => {
    if (currentIndex <= 0) return;
    setCurrentIndex((idx) => Math.max(0, idx - 1));
    resetReveal();
  }, [currentIndex, resetReveal]);

  const goNext = useCallback(() => {
    if (currentIndex >= items.length - 1) return;
    setCurrentIndex((idx) => Math.min(items.length - 1, idx + 1));
    resetReveal();
  }, [currentIndex, items.length, resetReveal]);

  // Keyboard navigation (← / →)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        e.target instanceof HTMLButtonElement
      ) {
        return;
      }
      if (e.key === "ArrowLeft") goPrev();
      else if (e.key === "ArrowRight") goNext();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [goPrev, goNext]);

  const revealAnswer = useCallback(async () => {
    if (!currentQuiz || revealing || revealedAnswer !== null) return;
    const activeQuizId = currentQuiz.quizId;
    const cached = answerCacheRef.current.get(activeQuizId);
    if (cached !== undefined) {
      setRevealedAnswer(cached);
      setRevealError(null);
      return;
    }

    setRevealing(true);
    setRevealError(null);

    try {
      const res = await fetch("/api/echo-quiz/answer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ quizId: activeQuizId }),
        cache: "no-store",
      });
      const data = (await res.json()) as EchoQuizAnswerResponse & {
        error?: string;
      };
      if (!res.ok || !data.found) {
        throw new Error(data.error || "Diagnosis is not available yet.");
      }
      answerCacheRef.current.set(activeQuizId, data.answer);
      setRevealedAnswer(data.answer);
    } catch (err) {
      setRevealError(
        err instanceof Error ? err.message : "Unable to reveal answer right now."
      );
    } finally {
      setRevealing(false);
    }
  }, [currentQuiz, revealing, revealedAnswer]);

  const refresh = useCallback(async () => {
    await fetchQuizzes(true);
  }, [fetchQuizzes]);

  return {
    items,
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
  };
}
