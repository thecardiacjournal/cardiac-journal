"use client";

import { useState } from "react";
import { Badge } from "@/components/Badge";

interface OsceStep {
  question: string;
  options: string[];
  correct: number;
  explanation: string;
}

interface OsceCase {
  id: string;
  title: string;
  setting: string;
  vignette: string;
  steps: OsceStep[];
}

const CASES: readonly OsceCase[] = [
  {
    id: "rvmi",
    title: "Hypotensive Inferior STEMI",
    setting: "Emergency Dept",
    vignette:
      "58M presents with crushing chest pain & diaphoresis. BP 84/52 mmHg, HR 58 bpm, JVP elevated, lungs CLEAR bilaterally. 12-lead shows ST elevation in II, III, aVF (III > II).",
    steps: [
      {
        question: "What additional ECG lead is MOST critical right now?",
        options: ["V4R (right-sided)", "Lewis lead", "aVR repeat only", "Signal-averaged ECG"],
        correct: 0,
        explanation: "Inferior STEMI + hypotension + raised JVP + clear lungs = classic Right Ventricular MI (RVMI). Check V4R for ST elevation ≥1 mm!",
      },
      {
        question: "Which medication MUST be AVOIDED?",
        options: ["Aspirin 300 mg chewed", "IV Sublingual Nitroglycerin", "IV normal saline bolus", "Emergent PCI activation"],
        correct: 1,
        explanation: "RVMI is strictly preload-dependent. Nitrates and aggressive diuretics collapse RV filling and cause catastrophic shock!",
      },
    ],
  },
  {
    id: "tamponade",
    title: "Post-PCI Sudden Collapse",
    setting: "CCU / Cath Recovery",
    vignette:
      "66F 1 hour after complex PCI becomes anxious, cool, BP 78/50 mmHg, HR 128 bpm, muffled heart sounds, distended neck veins, clear lungs.",
    steps: [
      {
        question: "Which diagnosis must be ruled out FIRST at bedside?",
        options: ["Acute coronary stent thrombosis", "Cardiac Tamponade (coronary perforation)", "Benign vasovagal syncope", "Asthma attack"],
        correct: 1,
        explanation: "Beck's triad (hypotension, muffled heart sounds, raised JVP) post-PCI demands immediate exclusion of cardiac tamponade!",
      },
      {
        question: "What immediate bedside test & definitive rescue are indicated?",
        options: ["Bedside Echo + urgent pericardiocentesis", "CT chest with contrast first", "High-dose furosemide IV", "Discharge after fluids"],
        correct: 0,
        explanation: "Confirm pericardial effusion with RA/RV diastolic collapse on echo → emergent pericardiocentesis saves the patient.",
      },
    ],
  },
  {
    id: "torsades",
    title: "Syncope with Wide Polymorphic QRS",
    setting: "ICU Monitor",
    vignette:
      "44F on IV haloperidol & azithromycin has recurrent 10-second polymorphic VT episodes twisting around the baseline. Baseline QTc was 540 ms. Currently awake between runs.",
    steps: [
      {
        question: "What is the FIRST-LINE IV medication (even if lab Mg²⁺ is normal)?",
        options: ["Amiodarone 300 mg IV", "Magnesium sulfate 2 g IV", "Diltiazem 20 mg IV", "Digoxin 0.5 mg IV"],
        correct: 1,
        explanation: "Torsades de Pointes = polymorphic VT + long QT. Give IV MgSO₄ 2 g immediately! Avoid amiodarone (prolongs QT further).",
      },
      {
        question: "If the patient becomes pulseless or unstable, what do you do immediately?",
        options: ["Wait for electrolytes", "Unsynchronized defibrillation + CPR", "Oral beta-blocker", "Carotid sinus massage"],
        correct: 1,
        explanation: "Polymorphic VT cannot reliably synchronize — perform immediate unsynchronized defibrillation + CPR.",
      },
    ],
  },
  {
    id: "hyperk",
    title: "Dialysis Patient with Peaked T Waves",
    setting: "ER / Resus Bay",
    vignette:
      "61M missed 2 hemodialysis sessions. HR 44 bpm, wide QRS (160 ms), absent P waves, tall tented T waves. K⁺ returns 7.4 mEq/L.",
    steps: [
      {
        question: "What is the VERY FIRST drug to protect the myocardium?",
        options: ["Oral Kayexalate", "IV Calcium Gluconate 10%", "Furosemide alone", "Atropine 1 mg only"],
        correct: 1,
        explanation: "ECG changes in severe hyperkalemia = imminent sine wave / VF. Stabilize the membrane immediately with IV Calcium gluconate!",
      },
      {
        question: "Which pair shifts K⁺ inside cells within 15–30 minutes?",
        options: ["Regular Insulin + Dextrose IV", "Normal saline alone", "Heparin + Aspirin", "Warfarin + Vit K"],
        correct: 0,
        explanation: "Insulin activates Na⁺/K⁺-ATPase driving K⁺ intracellularly (pair with dextrose to prevent hypoglycemia), then arrange definitive removal (dialysis).",
      },
    ],
  },
  {
    id: "svt",
    title: "Stable Narrow-Complex Tachycardia",
    setting: "ER",
    vignette:
      "29F palpitations for 40 min. BP 118/76, SpO₂ 99%, talking comfortably. ECG shows regular narrow-complex tachycardia at 188 bpm with no clear P waves.",
    steps: [
      {
        question: "After vagal maneuvers fail, what is the 1st-line medication?",
        options: ["Synchronized cardioversion at 200 J", "Adenosine 6 mg rapid IV push + flush", "Procainamide infusion", "Atropine 1 mg IV"],
        correct: 1,
        explanation: "Stable regular narrow-complex SVT (likely AVNRT): Adenosine 6 mg rapid IV push (followed by 12 mg if needed).",
      },
      {
        question: "What warning should you tell the patient right before pushing Adenosine?",
        options: ["Expect 5–15s of chest tightness, flushing & pause feeling", "You will fall asleep for 2 hours", "Permanent pacemaker is guaranteed", "No sensation at all"],
        correct: 0,
        explanation: "Half-life is <10 seconds; warning the patient prevents panic during the transient AV block / chest heaviness.",
      },
    ],
  },
];

export function OsceClient() {
  const [caseIdx, setCaseIdx] = useState(0);
  const [stepIdx, setStepIdx] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [answeredTotal, setAnsweredTotal] = useState(0);

  const activeCase = CASES[caseIdx];
  const activeStep = activeCase.steps[stepIdx];

  const selectOption = (optIdx: number) => {
    if (picked !== null) return;
    setPicked(optIdx);
    setAnsweredTotal((t) => t + 1);
    if (optIdx === activeStep.correct) {
      setScore((s) => s + 1);
    }
  };

  const next = () => {
    setPicked(null);
    if (stepIdx + 1 < activeCase.steps.length) {
      setStepIdx((s) => s + 1);
    } else {
      setCaseIdx((c) => (c + 1) % CASES.length);
      setStepIdx(0);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border border-border bg-surface p-4">
        <div className="flex flex-wrap gap-2">
          {CASES.map((c, idx) => (
            <button
              key={c.id}
              type="button"
              onClick={() => {
                setCaseIdx(idx);
                setStepIdx(0);
                setPicked(null);
              }}
              className={`min-h-[36px] border px-3 text-xs font-semibold ${
                idx === caseIdx
                  ? "border-primary-bg bg-primary-bg text-text-on-primary"
                  : "border-border bg-background text-text-primary hover:border-primary hover:text-primary"
              }`}
            >
              Case {idx + 1}
            </button>
          ))}
        </div>
        <Badge variant="brand">
          Score: {score} / {answeredTotal}
        </Badge>
      </div>

      <article className="border border-border border-t-4 border-t-primary bg-surface p-6 md:p-8">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="overline-label text-primary">
            {activeCase.setting} · Step {stepIdx + 1} of{" "}
            {activeCase.steps.length}
          </span>
          <Badge variant="neutral">{activeCase.title}</Badge>
        </div>

        <p className="mt-4 border-l-4 border-l-border bg-background p-4 text-base leading-relaxed text-text-primary">
          {activeCase.vignette}
        </p>

        <h2 className="mt-6 font-serif text-xl">{activeStep.question}</h2>

        <div className="mt-4 space-y-2.5">
          {activeStep.options.map((opt, idx) => {
            const isPicked = picked === idx;
            const isCorrect = idx === activeStep.correct;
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
                onClick={() => selectOption(idx)}
                className={`flex min-h-[48px] w-full items-center justify-between border px-4 py-3 text-left text-sm font-semibold transition-colors ${cls}`}
              >
                <span>{opt}</span>
                {picked !== null && isCorrect && (
                  <Badge variant="success" uppercase>
                    Correct
                  </Badge>
                )}
                {picked !== null && isPicked && !isCorrect && (
                  <Badge variant="error" uppercase>
                    Wrong
                  </Badge>
                )}
              </button>
            );
          })}
        </div>

        {picked !== null && (
          <div className="answer-panel-reveal mt-5 border border-border border-l-4 border-l-primary bg-background p-4">
            <p className="text-sm text-text-primary">
              <strong className="text-primary">Debrief:</strong>{" "}
              {activeStep.explanation}
            </p>
            <button
              type="button"
              onClick={next}
              className="mt-4 inline-flex min-h-[42px] items-center border-2 border-primary bg-primary-bg px-5 text-sm font-semibold text-text-on-primary hover:bg-primary-bg-hover"
            >
              {stepIdx + 1 < activeCase.steps.length
                ? "Next step →"
                : "Next case →"}
            </button>
          </div>
        )}
      </article>
    </div>
  );
}
