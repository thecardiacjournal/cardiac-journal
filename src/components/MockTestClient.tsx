"use client";

import { useEffect, useId, useState } from "react";
import { MOCK_TESTS, type MockTest } from "@/content/quizzes";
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

type Phase = "picker" | "start" | "active" | "results" | "review";

function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export function MockTestClient() {
  const reportFieldId = useId();
  const [yearFilter, setYearFilter] = useState<"All" | "Second Year" | "Third Year">("All");
  const [selectedTest, setSelectedTest] = useState<MockTest | null>(null);
  const [phase, setPhase] = useState<Phase>("picker");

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

  const filteredTests = MOCK_TESTS.filter(
    (test) => yearFilter === "All" || test.year === yearFilter
  );

  const openTestStart = (test: MockTest) => {
    setSelectedTest(test);
    setPhase("start");
  };

  const startTest = () => {
    if (!selectedTest) return;
    setAnswers({});
    setCurrentIndex(0);
    setSubmittedCurrent(false);
    setSecondsLeft(selectedTest.durationMinutes * 60);
    setReportOpen(false);
    setReportNote("");
    setPhase("active");
  };

  const returnToPicker = () => {
    setSelectedTest(null);
    setPhase("picker");
    setReportOpen(false);
  };

  // ---- PICKER ----
  if (phase === "picker" || !selectedTest) {
    return (
      <div>
        <div className="mb-6 flex flex-wrap items-center gap-2">
          {(["All", "Second Year", "Third Year"] as const).map((yr) => (
            <button
              key={yr}
              type="button"
              aria-pressed={yearFilter === yr}
              onClick={() => setYearFilter(yr)}
              className={`min-h-[44px] border px-4 text-sm font-semibold transition-colors duration-150 ease-out ${
                  yearFilter === yr
                    ? "border-primary-bg bg-primary-bg text-text-on-primary"
                    : "border-border bg-surface text-text-primary hover:border-primary hover:text-primary"
              }`}
            >
              {yr}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredTests.map((test) => (
            <article
              key={test.id}
              className="flex h-full flex-col justify-between border border-border bg-surface p-6"
            >
              <div>
                <div className="mb-4 flex flex-wrap items-center gap-2">
                  <Badge variant="brand">{test.year}</Badge>
                  <Badge variant="neutral">{test.difficulty}</Badge>
                  <Badge variant="info">AI-generated</Badge>
                </div>
                <h2 className="font-serif text-xl font-bold leading-snug text-text-primary">
                  {test.title}
                </h2>
                <p className="mt-2 text-sm text-text-secondary">
                  Subject: {test.subject}
                </p>
                <p className="mt-3 text-[15px] leading-relaxed text-text-secondary">
                  {test.description}
                </p>
              </div>

              <div className="mt-6 border-t border-border pt-4">
                <div className="mb-4 flex items-center justify-between text-xs font-medium text-text-secondary">
                  <span>{test.questions.length} questions</span>
                  <span>{test.durationMinutes} minutes</span>
                </div>
                <Button
                  variant="secondary"
                  className="w-full"
                  onClick={() => openTestStart(test)}
                >
                  Open test details
                </Button>
              </div>
            </article>
          ))}
        </div>
      </div>
    );
  }

  // ---- START SCREEN ----
  if (phase === "start") {
    return (
      <div className="max-w-[720px] border border-border bg-surface p-6 md:p-10">
        <button
          type="button"
          onClick={returnToPicker}
          className="prose-link mb-6 inline-flex min-h-[44px] items-center gap-1.5 text-sm font-semibold"
        >
          <ArrowLeftIcon width={15} height={15} />
          <span>Back to all mock tests</span>
        </button>

        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="brand">{selectedTest.year}</Badge>
          <Badge variant="neutral">{selectedTest.difficulty}</Badge>
          <Badge variant="info">AI-generated</Badge>
        </div>

        <h2 className="mt-4 font-serif text-2xl font-bold text-text-primary md:text-3xl">
          {selectedTest.title}
        </h2>
        <p className="mt-3 text-base leading-relaxed text-text-secondary">
          {selectedTest.description}
        </p>

        <dl className="mt-6 grid grid-cols-1 gap-4 border-y border-border py-5 sm:grid-cols-3">
          <div>
            <dt className="overline-label text-text-secondary">Questions</dt>
            <dd className="mt-1 text-lg font-semibold tabular-nums text-text-primary">
              {selectedTest.questions.length}
            </dd>
          </div>
          <div>
            <dt className="overline-label text-text-secondary">Timer</dt>
            <dd className="mt-1 text-lg font-semibold tabular-nums text-text-primary">
              {selectedTest.durationMinutes} min
            </dd>
          </div>
          <div>
            <dt className="overline-label text-text-secondary">Subject</dt>
            <dd className="mt-1 text-sm font-semibold text-text-primary">
              {selectedTest.subject}
            </dd>
          </div>
        </dl>

        <Callout type="clinical-note" title="About AI-generated questions" className="mt-6">
          Questions and explanations in this session carry an AI-generated label
          for study practice. Scores remain anonymous in your browser session.
          Use the &ldquo;Report an error&rdquo; link on any question if you spot
          an inaccuracy.
        </Callout>

        <div className="mt-8">
          <Button variant="primary" onClick={startTest}>
            Start mock test
          </Button>
        </div>
      </div>
    );
  }

  // ---- ACTIVE QUESTION VIEW ----
  if (phase === "active") {
    const question = selectedTest.questions[currentIndex];
    const selectedOption = answers[question.id];
    const isAnswered = selectedOption !== undefined;
    const isCorrect = submittedCurrent && selectedOption === question.correctIndex;
    const progressPercent =
      ((currentIndex + 1) / selectedTest.questions.length) * 100;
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
      if (currentIndex + 1 < selectedTest.questions.length) {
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
                Question {currentIndex + 1} of {selectedTest.questions.length}
              </span>
              <Badge variant="neutral">{question.topic}</Badge>
              <Badge variant="info">AI-generated</Badge>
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
                    borderAndBg = "border-border bg-background text-text-secondary";
                  }
                } else if (isSelected) {
                  borderAndBg = "border-2 border-primary bg-primary-tint";
                }

                return (
                  <label
                    key={opt}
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

          {/* Explanation panel after checking */}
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

          {/* Action bar */}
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
                  {currentIndex + 1 < selectedTest.questions.length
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
                placeholder="For example, ambiguous wording or incorrect unit"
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
                Reports are stored only in this browser session while no backend
                is attached.
              </p>
            </div>
          )}
        </div>
      </div>
    );
  }

  // ---- RESULTS & REVIEW ----
  const total = selectedTest.questions.length;
  const correctCount = selectedTest.questions.reduce(
    (acc, q) => (answers[q.id] === q.correctIndex ? acc + 1 : acc),
    0
  );
  const percent = Math.round((correctCount / total) * 100);

  const topicMap = new Map<string, { correct: number; total: number }>();
  selectedTest.questions.forEach((q) => {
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
          <Badge variant="brand">{selectedTest.year}</Badge>
          <Badge variant="info">AI-generated</Badge>
        </div>
        <h2 className="mt-4">Results: {selectedTest.title}</h2>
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
          <Button variant="secondary" onClick={startTest}>
            Retake
          </Button>
          <Button variant="tertiary" onClick={returnToPicker}>
            Choose another test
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
          {selectedTest.questions.map((q, idx) => {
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
                  Correct answer:{" "}
                  <strong>{q.options[q.correctIndex]}</strong>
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
