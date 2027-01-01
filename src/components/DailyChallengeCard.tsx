"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Badge } from "@/components/Badge";
import { ArrowRightIcon } from "@/components/Icons";
import {
  getTodayKey,
  readStudySession,
  subscribeStudySession,
  updateStudySession,
} from "@/lib/study-session";

interface DailyQuestion {
  topic: string;
  question: string;
  options: string[];
  correct: number;
  explanation: string;
  href: string;
}

const DAILY_POOL: readonly DailyQuestion[] = [
  {
    topic: "Cath Lab",
    question: "Which gantry view is known as the 'Spider View' for evaluating the Left Main bifurcation?",
    options: ["RAO Cranial", "LAO Caudal", "AP Cranial", "LAO Neutral"],
    correct: 1,
    explanation: "LAO Caudal (45°/30°) opens up the Left Main bifurcation with LAD and LCx spreading like spider legs.",
    href: "/angiography",
  },
  {
    topic: "Emergency",
    question: "In an inferior STEMI with hypotension, raised JVP, and clear lungs, which drug MUST be avoided?",
    options: ["Aspirin", "Sublingual Nitroglycerin", "IV saline bolus", "Primary PCI"],
    correct: 1,
    explanation: "This is classic Right Ventricular MI (RVMI), which is preload-dependent. Nitrates collapse RV filling!",
    href: "/emergency-icu",
  },
  {
    topic: "Echo",
    question: "Which landmark separates a pericardial effusion from a pleural effusion in PLAX?",
    options: ["Left atrium", "Mitral valve", "Descending aorta", "RVOT"],
    correct: 2,
    explanation: "Pericardial fluid tracks ANTERIOR to the descending aorta; pleural fluid tracks POSTERIOR to it.",
    href: "/echo-windows",
  },
  {
    topic: "Auscultation",
    question: "Which extra heart sound is NEVER heard in Atrial Fibrillation?",
    options: ["S1", "S2", "S3", "S4"],
    correct: 3,
    explanation: "S4 requires active atrial contraction ('atrial kick'), which is lost in Atrial Fibrillation!",
    href: "/heart-sounds",
  },
  {
    topic: "ICU / ABG",
    question: "In metabolic acidosis with HCO₃⁻ = 12 mEq/L, what is the Winter's expected PaCO₂ range?",
    options: ["16–20 mmHg", "24–28 mmHg", "35–45 mmHg", "48–52 mmHg"],
    correct: 1,
    explanation: "Winter's formula: (1.5 × 12) + 8 ± 2 = 26 ± 2 → 24–28 mmHg.",
    href: "/abg-lab",
  },
  {
    topic: "EP / ECG",
    question: "What is the first-line IV medication for Torsades de Pointes even with normal serum Mg²⁺?",
    options: ["Amiodarone", "Magnesium sulfate 2 g IV", "Adenosine", "Verapamil"],
    correct: 1,
    explanation: "Give IV MgSO₄ 2 g immediately! Avoid amiodarone because it prolongs QT further.",
    href: "/emergency-icu",
  },
  {
    topic: "IABP",
    question: "In normal 1:2 IABP counterpulsation, when should the balloon inflate?",
    options: ["Before systole", "Right at the dicrotic notch", "During mid-systole", "At the P wave"],
    correct: 1,
    explanation: "Inflating right at the dicrotic notch augments coronary diastolic perfusion cleanly without raising LV afterload.",
    href: "/iabp-lab",
  },
];

function getTodayIndex(): number {
  const today = getTodayKey();
  let hash = 0;
  for (let i = 0; i < today.length; i++) {
    hash = (hash * 31 + today.charCodeAt(i)) >>> 0;
  }
  return hash % DAILY_POOL.length;
}

export function DailyChallengeCard() {
  // Default deterministically for Next.js 16 static prerender; switch to today's
  // date-seeded challenge immediately on client mount.
  const [challengeIdx, setChallengeIdx] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [doneToday, setDoneToday] = useState(false);

  const challenge = DAILY_POOL[challengeIdx] ?? DAILY_POOL[0];

  useEffect(() => {
    const sync = () => {
      setChallengeIdx(getTodayIndex());
      const s = readStudySession();
      setDoneToday(s.dailyChallengeDoneDate === getTodayKey());
    };
    const id = window.requestAnimationFrame(sync);
    const unsub = subscribeStudySession(sync);
    return () => {
      window.cancelAnimationFrame(id);
      unsub();
    };
  }, []);

  const choose = (idx: number) => {
    if (picked !== null) return;
    setPicked(idx);
    updateStudySession((prev) => ({
      ...prev,
      dailyChallengeDoneDate: getTodayKey(),
    }));
  };

  return (
    <section className="border border-border border-t-4 border-t-primary bg-surface p-6 md:p-8">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="overline-label text-primary">
            Daily Challenge · {challenge.topic}
          </span>
          <span
            aria-hidden="true"
            className="live-dot inline-block h-2 w-2 bg-primary"
          />
        </div>
        <Badge variant={doneToday ? "success" : "brand"} uppercase>
          {doneToday ? "Completed today" : "Case of the day"}
        </Badge>
      </div>

      <h3 className="mt-3 font-serif text-xl leading-snug text-text-primary md:text-2xl">
        {challenge.question}
      </h3>

      <div className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        {challenge.options.map((opt, idx) => {
          const isPicked = picked === idx;
          const isCorrect = idx === challenge.correct;
          let cls =
            "border-border bg-background text-text-primary hover:border-primary";
          if (picked !== null) {
            if (isCorrect)
              cls = "border-success bg-success-tint text-text-primary";
            else if (isPicked)
              cls = "border-error bg-error-tint text-text-primary";
            else cls = "border-border bg-background text-text-secondary";
          }
          return (
            <button
              key={opt}
              type="button"
              disabled={picked !== null}
              onClick={() => choose(idx)}
              className={`min-h-[46px] border px-4 py-2.5 text-left text-sm font-semibold transition-colors ${cls}`}
            >
              {opt}
            </button>
          );
        })}
      </div>

      {picked !== null && (
        <div className="answer-panel-reveal mt-4 flex flex-col justify-between gap-3 border border-border border-l-4 border-l-primary bg-background p-4 sm:flex-row sm:items-center">
          <p className="text-sm text-text-primary">
            <strong
              className={
                picked === challenge.correct ? "text-success" : "text-error"
              }
            >
              {picked === challenge.correct ? "Spot on! " : "Good try! "}
            </strong>
            {challenge.explanation}
          </p>
          <Link
            href={challenge.href}
            className="prose-link inline-flex shrink-0 items-center gap-1.5 text-xs font-semibold"
          >
            <span>Open Lab</span>
            <ArrowRightIcon width={13} height={13} />
          </Link>
        </div>
      )}
    </section>
  );
}
