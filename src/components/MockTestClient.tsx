"use client";

import { useEffect, useId, useState } from "react";
import type { BankQuestion, QuestionBankResult } from "@/lib/sheet-quiz";
import { Badge } from "./Badge";
import { Button } from "./Button";
import { Callout } from "./Callout";
import { DataTable } from "./DataTable";
import {
  AlertTriangleIcon,
  ArrowLeftIcon,
  ArrowRightIcon,
  CheckSquareIcon,
  XSquareIcon,
} from "./Icons";

type Phase = "setup" | "active" | "results" | "review";

function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

/** Fisher–Yates shuffle returning up to `count` random items. */
function pickRandomQuestions(
  pool: BankQuestion[],
  count: number
): BankQuestion[] {
  const copy = [...pool];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.slice(0, Math.min(count, copy.length));
}

export function MockTestClient({ bank }: { bank: QuestionBankResult }) {
  const yearSelectId = useId();
  const subjectSelectId = useId();
  const countSelectId = useId();
  const reportFieldId = useId();

  const [yearFilter, setYearFilter] = useState<string>("All");
  const [subjectFilter, setSubjectFilter] = useState<string>("All");
  const [questionCount, setQuestionCount] = useState<number>(12);

  const [phase, setPhase] = useState<Phase>("setup");
  const [sessionQuestions, setSessionQuestions] = useState<BankQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submittedCurrent, setSubmittedCurrent] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(0);

  const [reportOpen, setReportOpen] = useState(false);
  const [reportNote, setReportNote] = useState("");
  const [reportedIds, setReportedIds] = useState<string[]>([]);

  useEffect(() => {
    if (phase !== "active") return;
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          setPhase("results");
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [phase]);

  const availablePool = bank.questions.filter((q) => {
    const matchesYear = yearFilter === "All" || q.year === yearFilter;
    const matchesSubject =
      subjectFilter === "All" || q.subject === subjectFilter;
    return matchesYear && matchesSubject;
  });

  const effectiveCount = Math.min(questionCount, availablePool.length);

  const startRandomSession = () => {
    if (availablePool.length === 0) return;
    const picked = pickRandomQuestions(availablePool, questionCount);
    setSessionQuestions(picked);
    setAnswers({});
    setCurrentIndex(0);
    setSubmittedCurrent(false);
    // 1 minute per question for calm exam pacing
    setSecondsLeft(Math.max(5, picked.length) * 60);
    setReportOpen(false);
    setReportNote("");
    setPhase("active");
  };

  const returnToSetup = () => {
    setPhase("setup");
    setReportOpen(false);
  };

  // ---- SETUP / RANDOM TEST PICKER ----
  if (phase === "setup") {
    return (
      <div className="max-w-[780px] space-y-6">
        <div className="border border-border bg-surface p-6 md:p-8">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant={bank.configured && !bank.error ? "success" : "neutral"}>
              {bank.sourceLabel}
            </Badge>
            <Badge variant="brand">100% Free · No API key</Badge>
          </div>

          <h2 className="mt-4">Start a randomized practice test</h2>
          <p className="mt-2 text-[15px] leading-relaxed text-text-secondary">
            Every attempt randomly selects 10–15 questions from your Google
            Sheet question bank, tracks time automatically, and scores your
            answers with explanations and a topic-wise breakdown.
          </p>

          <div className="mt-6 grid grid-cols-1 gap-4 border-y border-border py-6 sm:grid-cols-3">
            <div>
              <label
                htmlFor={yearSelectId}
                className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.06em] text-text-secondary"
              >
                Study year
              </label>
              <select
                id={yearSelectId}
                value={yearFilter}
                onChange={(e) => {
                  setYearFilter(e.target.value);
                  setSubjectFilter("All");
                }}
                className="h-11 w-full border border-border bg-background px-3 text-sm text-text-primary hover:border-text-secondary focus:border-border-strong"
              >
                <option value="All">All years</option>
                {bank.years.map((yr) => (
                  <option key={yr} value={yr}>
                    {yr}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor={subjectSelectId}
                className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.06em] text-text-secondary"
              >
                Subject
              </label>
              <select
                id={subjectSelectId}
                value={subjectFilter}
                onChange={(e) => setSubjectFilter(e.target.value)}
                className="h-11 w-full border border-border bg-background px-3 text-sm text-text-primary hover:border-text-secondary focus:border-border-strong"
              >
                <option value="All">All subjects</option>
                {bank.subjects.map((subj) => (
                  <option key={subj} value={subj}>
                    {subj}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor={countSelectId}
                className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.06em] text-text-secondary"
              >
                Questions per test
              </label>
              <select
                id={countSelectId}
                value={questionCount}
                onChange={(e) => setQuestionCount(Number(e.target.value))}
                className="h-11 w-full border border-border bg-background px-3 text-sm text-text-primary hover:border-text-secondary focus:border-border-strong"
              >
                <option value={10}>10 random questions</option>
                <option value={12}>12 random questions</option>
                <option value={15}>15 random questions</option>
              </select>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
            <p className="text-sm text-text-secondary tabular-nums">
              Pool available:{" "}
              <strong className="text-text-primary">
                {availablePool.length}
              </strong>{" "}
              {availablePool.length === 1 ? "question" : "questions"} · This
              test will draw{" "}
              <strong className="text-text-primary">{effectiveCount}</strong>{" "}
              ({effectiveCount} min timer)
            </p>
            <Button
              variant="primary"
              disabled={availablePool.length === 0}
              onClick={startRandomSession}
            >
              Start random test
            </Button>
          </div>
        </div>

        {!bank.configured && (
          <Callout type="clinical-note" title="Connect your 300-question Google Spreadsheet (free, zero API keys)">
            <p>
              Currently using the built-in starter bank ({bank.totalQuestions}{" "}
              sample questions). To connect your real Google Sheet with 300+
              questions, share the sheet as{" "}
              <strong>&ldquo;Anyone with the link can view&rdquo;</strong> and
              add its URL to{" "}
              <code className="border border-border bg-surface px-1 py-0.5 text-xs">
                GOOGLE_SHEET_QUIZ_URL
              </code>{" "}
              in{" "}
              <code className="border border-border bg-surface px-1 py-0.5 text-xs">
                .env.local
              </code>{" "}
              or Vercel Environment Variables.
            </p>
            <p className="mt-2 text-sm">
              Supported columns:{" "}
              <code className="border border-border bg-surface px-1 py-0.5 text-xs">
                Question, Option A, Option B, Option C, Option D, Answer
              </code>{" "}
              (plus optional{" "}
              <code className="border border-border bg-surface px-1 py-0.5 text-xs">
                Subject, Topic, Year, Difficulty, Explanation
              </code>
              ).
            </p>
          </Callout>
        )}

        {bank.error && (
          <Callout type="caution" title="Spreadsheet load issue — showing starter bank">
            <p>{bank.error}</p>
          </Callout>
        )}
      </div>
    );
  }

  // ---- ACTIVE QUESTION VIEW ----
  if (phase === "active") {
    const question = sessionQuestions[currentIndex];
    const selectedOption = answers[question.id];
    const isAnswered = selectedOption !== undefined;
    const isCorrect =
      submittedCurrent && selectedOption === question.correctIndex;
    const progressPercent =
      ((currentIndex + 1) / sessionQuestions.length) * 100;
    const hasReported = reportedIds.includes(question.id);

    const selectOption = (optIndex: number) => {
      if (submittedCurrent) return;
      setAnswers((prev) => ({ ...prev, [question.id]: optIndex }));
    };

    const submitAnswer = () => {
      if (!isAnswered) return;
      setSubmittedCurrent(true);
    };

    const goNext = () => {
      setReportOpen(false);
      setReportNote("");
      if (currentIndex + 1 < sessionQuestions.length) {
        setCurrentIndex((i) => i + 1);
        setSubmittedCurrent(false);
      } else {
        setPhase("results");
      }
    };

    const submitReport = () => {
      setReportedIds((prev) =>
        prev.includes(question.id) ? prev : [...prev, question.id]
      );
      setReportOpen(false);
      setReportNote("");
    };

    return (
      <div className="max-w-[760px] border border-border bg-surface">
        {/* Progress bar (4px crimson) */}
        <div className="h-1 w-full bg-background">
          <div
            className="h-1 bg-primary-bg transition-[width] duration-150 ease-out"
            style={{ width: `${progressPercent}%` }}
          />
        </div>

        <div className="p-6 md:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm font-semibold tabular-nums text-text-primary">
                Question {currentIndex + 1} of {sessionQuestions.length}
              </span>
              <Badge variant="neutral">{question.topic}</Badge>
              <Badge variant="brand">
                {question.source === "sheet" ? "Question bank" : "Sample bank"}
              </Badge>
            </div>
            <span
              className={`text-sm font-semibold tabular-nums ${
                secondsLeft < 60 ? "text-error" : "text-text-secondary"
              }`}
              aria-label="Time remaining"
            >
              Time remaining: {formatTime(secondsLeft)}
            </span>
          </div>

          <fieldset className="mt-6">
            <legend className="text-[18px] font-medium leading-relaxed text-text-primary">
              {question.question}
            </legend>

            <div className="mt-5 space-y-3">
              {question.options.map((opt, idx) => {
                const isSelected = selectedOption === idx;
                const isCorrectOption = idx === question.correctIndex;
                let borderAndBg =
                  "border-border bg-surface hover:border-text-primary";

                if (submittedCurrent) {
                  if (isCorrectOption) {
                    borderAndBg = "border-2 border-success bg-success-tint";
                  } else if (isSelected && !isCorrectOption) {
                    borderAndBg = "border-2 border-error bg-error-tint";
                  } else {
                    borderAndBg =
                      "border-border bg-background text-text-secondary";
                  }
                } else if (isSelected) {
                  borderAndBg = "border-2 border-primary bg-primary-tint";
                }

                return (
                  <label
                    key={`${question.id}-opt-${idx}`}
                    className={`flex min-h-[52px] cursor-pointer items-center gap-3 border px-4 py-3 text-base transition-colors duration-150 ease-out ${borderAndBg} ${
                      submittedCurrent ? "cursor-default" : ""
                    }`}
                  >
                    <input
                      type="radio"
                      name={`question-${question.id}`}
                      checked={isSelected}
                      disabled={submittedCurrent}
                      onChange={() => selectOption(idx)}
                      className="h-4 w-4 accent-[var(--color-primary-bg)]"
                    />
                    <span className="flex-1 text-[15px] leading-snug text-text-primary">
                      {opt}
                    </span>
                    {submittedCurrent && isCorrectOption && (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-success">
                        <CheckSquareIcon width={16} height={16} />
                        Correct
                      </span>
                    )}
                    {submittedCurrent && isSelected && !isCorrectOption && (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-error">
                        <XSquareIcon width={16} height={16} />
                        Selected
                      </span>
                    )}
                  </label>
                );
              })}
            </div>
          </fieldset>

          {submittedCurrent && (
            <div
              className={`mt-6 border border-l-4 p-5 ${
                isCorrect
                  ? "border-border border-l-success bg-success-tint"
                  : "border-border border-l-error bg-error-tint"
              }`}
              role="status"
              aria-live="polite"
            >
              <div
                className={`flex items-center gap-2 text-sm font-semibold ${
                  isCorrect ? "text-success" : "text-error"
                }`}
              >
                {isCorrect ? (
                  <CheckSquareIcon width={18} height={18} />
                ) : (
                  <XSquareIcon width={18} height={18} />
                )}
                <span>{isCorrect ? "Correct answer" : "Incorrect answer"}</span>
              </div>
              <p className="mt-2 text-[15px] leading-relaxed text-text-primary">
                {question.explanation}
              </p>
            </div>
          )}

          <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-border pt-5">
            {!submittedCurrent ? (
              <Button
                variant="primary"
                disabled={!isAnswered}
                onClick={submitAnswer}
              >
                Check answer
              </Button>
            ) : (
              <Button variant="primary" onClick={goNext}>
                <span>
                  {currentIndex + 1 < sessionQuestions.length
                    ? "Next question"
                    : "View results"}
                </span>
                <ArrowRightIcon width={16} height={16} />
              </Button>
            )}

            <div className="flex items-center gap-4">
              {hasReported ? (
                <span className="text-xs font-semibold text-success">
                  Issue noted locally for review.
                </span>
              ) : (
                <button
                  type="button"
                  onClick={() => setReportOpen((o) => !o)}
                  className="inline-flex min-h-[44px] items-center gap-1.5 text-xs font-semibold text-text-secondary underline underline-offset-4 hover:text-primary"
                >
                  <AlertTriangleIcon width={14} height={14} />
                  <span>Report an error</span>
                </button>
              )}
              <button
                type="button"
                onClick={returnToSetup}
                className="inline-flex min-h-[44px] items-center gap-1 text-xs font-semibold text-text-secondary underline underline-offset-4 hover:text-primary"
              >
                <ArrowLeftIcon width={14} height={14} />
                <span>Exit</span>
              </button>
            </div>
          </div>

          {reportOpen && !hasReported && (
            <div className="mt-4 border border-border bg-background p-4">
              <label
                htmlFor={reportFieldId}
                className="mb-1.5 block text-sm font-semibold text-text-primary"
              >
                Describe the issue with this question
              </label>
              <textarea
                id={reportFieldId}
                rows={2}
                value={reportNote}
                onChange={(e) => setReportNote(e.target.value)}
                placeholder="For example, ambiguous wording or wrong answer key"
                className="w-full border border-border bg-surface p-3 text-sm text-text-primary focus:border-border-strong"
              />
              <div className="mt-3 flex flex-wrap gap-3">
                <Button variant="secondary" onClick={submitReport}>
                  Submit report
                </Button>
                <Button
                  variant="tertiary"
                  onClick={() => setReportOpen(false)}
                >
                  Cancel
                </Button>
              </div>
              <p className="mt-2 text-xs text-text-secondary">
                Reports stay in this browser session.
              </p>
            </div>
          )}
        </div>
      </div>
    );
  }

  // ---- RESULTS & REVIEW ----
  const total = sessionQuestions.length;
  const correctCount = sessionQuestions.reduce(
    (acc, q) => (answers[q.id] === q.correctIndex ? acc + 1 : acc),
    0
  );
  const percent = total > 0 ? Math.round((correctCount / total) * 100) : 0;

  const topicMap = new Map<string, { correct: number; total: number }>();
  sessionQuestions.forEach((q) => {
    const entry = topicMap.get(q.topic) ?? { correct: 0, total: 0 };
    entry.total += 1;
    if (answers[q.id] === q.correctIndex) entry.correct += 1;
    topicMap.set(q.topic, entry);
  });

  const topicRows = Array.from(topicMap.entries()).map(([topic, stats]) => ({
    topic,
    score: `${stats.correct} / ${stats.total}`,
    accuracy: `${Math.round((stats.correct / stats.total) * 100)}%`,
  }));

  return (
    <div className="max-w-[820px] space-y-8">
      <div className="border border-border bg-surface p-6 md:p-8">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="brand">
            {yearFilter === "All" ? "Mixed years" : yearFilter}
          </Badge>
          <Badge variant="neutral">
            {subjectFilter === "All" ? "All subjects" : subjectFilter}
          </Badge>
        </div>
        <h2 className="mt-4">Test results</h2>
        <div className="mt-6 grid grid-cols-1 gap-4 border-y border-border py-5 sm:grid-cols-3">
          <div>
            <p className="overline-label text-text-secondary">Score</p>
            <p className="mt-1 font-serif text-3xl font-bold tabular-nums text-primary">
              {correctCount} / {total}
            </p>
          </div>
          <div>
            <p className="overline-label text-text-secondary">Accuracy</p>
            <p className="mt-1 font-serif text-3xl font-bold tabular-nums text-text-primary">
              {percent}%
            </p>
          </div>
          <div>
            <p className="overline-label text-text-secondary">Time left</p>
            <p className="mt-1 font-serif text-3xl font-bold tabular-nums text-text-primary">
              {formatTime(secondsLeft)}
            </p>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap gap-3">
          <Button
            variant="primary"
            onClick={() =>
              setPhase((p) => (p === "review" ? "results" : "review"))
            }
          >
            {phase === "review" ? "Hide answer review" : "Review answers"}
          </Button>
          <Button variant="secondary" onClick={startRandomSession}>
            New random test
          </Button>
          <Button variant="tertiary" onClick={returnToSetup}>
            Change filters
          </Button>
        </div>
      </div>

      <DataTable
        caption="Topic-wise breakdown"
        columns={[
          { key: "topic", label: "Topic" },
          { key: "score", label: "Score", align: "right" },
          { key: "accuracy", label: "Accuracy", align: "right" },
        ]}
        rows={topicRows}
      />

      {phase === "review" && (
        <section className="space-y-4">
          <h2>Answer review</h2>
          {sessionQuestions.map((q, idx) => {
            const chosen = answers[q.id];
            const ok = chosen === q.correctIndex;
            return (
              <article
                key={q.id}
                className="border border-border bg-surface p-5"
              >
                <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-semibold uppercase tracking-[0.06em] text-text-secondary">
                    Question {idx + 1} · {q.topic}
                  </span>
                  <Badge variant={ok ? "success" : "error"}>
                    {ok ? "Correct" : "Incorrect"}
                  </Badge>
                </div>
                <p className="text-base font-semibold text-text-primary">
                  {q.question}
                </p>
                <p className="mt-3 text-sm text-text-secondary">
                  Your answer:{" "}
                  <strong className="text-text-primary">
                    {chosen !== undefined ? q.options[chosen] : "Not answered"}
                  </strong>
                </p>
                <p className="mt-1 text-sm text-success">
                  Correct answer: <strong>{q.options[q.correctIndex]}</strong>
                </p>
                <p className="mt-3 border-t border-border pt-3 text-sm leading-relaxed text-text-secondary">
                  {q.explanation}
                </p>
              </article>
            );
          })}
        </section>
      )}
    </div>
  );
}
