"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Badge } from "@/components/Badge";
import { RotateCcwIcon } from "@/components/Icons";

type DeckCategory =
  | "All"
  | "ECG Criteria"
  | "Echo Normals"
  | "Cath Hemodynamics"
  | "Pharmacology"
  | "Cardiac Cycle";

interface Flashcard {
  id: string;
  deck: Exclude<DeckCategory, "All">;
  front: string;
  back: string;
  hint: string;
}

interface Sm2Progress {
  intervalDays: number;
  ease: number;
  reps: number;
  dueAt: number;
}

const STORAGE_KEY = "tcj-flashcards-sm2-v1";

const FLASHCARDS: readonly Flashcard[] = [
  // ECG Criteria
  { id: "ecg-1", deck: "ECG Criteria", front: "Normal PR interval range?", back: "120–200 ms (3–5 small boxes)", hint: "Prolonged >200 ms = 1st° AV block" },
  { id: "ecg-2", deck: "ECG Criteria", front: "Normal QRS duration?", back: "< 120 ms (70–110 ms; < 3 small boxes)", hint: "≥120 ms = BBB / ventricular origin" },
  { id: "ecg-3", deck: "ECG Criteria", front: "Sokolow–Lyon criteria for LVH?", back: "S in V1 + R in V5 or V6 ≥ 35 mm (or R in aVL ≥ 11 mm)", hint: "Often with LV strain pattern" },
  { id: "ecg-4", deck: "ECG Criteria", front: "Mnemonic for RBBB vs. LBBB in V1 & V6?", back: "RBBB = MaRRoW (RSR' in V1, wide S in V6)\nLBBB = WiLLiaM (W in V1, M/broad R in V6)", hint: "Check QRS ≥ 120 ms first" },
  { id: "ecg-5", deck: "ECG Criteria", front: "Classic hyperkalemia ECG progression?", back: "Tall peaked T waves → Flat/absent P → Prolonged PR → Wide QRS → Sine wave → VF", hint: "Calcium gluconate stabilizes membrane" },
  { id: "ecg-6", deck: "ECG Criteria", front: "Difference between Mobitz I (Wenckebach) and Mobitz II?", back: "Mobitz I: progressive PR prolongation until dropped QRS (AV node).\nMobitz II: constant PR with sudden dropped QRS (His–Purkinje — needs pacemaker!).", hint: "Mobitz II risks complete heart block" },
  { id: "ecg-7", deck: "ECG Criteria", front: "ECG hallmark of acute pericarditis?", back: "Diffuse concave-up ('saddle') ST elevation + PR depression (PR elevation in aVR)", hint: "Reciprocal changes absent except aVR/V1" },
  { id: "ecg-8", deck: "ECG Criteria", front: "Marked QTc threshold for Torsades de Pointes risk?", back: "QTc ≥ 500 ms (Normal: ≤450 ms M, ≤460 ms F)", hint: "Treat Torsades with IV MgSO₄" },
  // Echo Normals
  { id: "echo-1", deck: "Echo Normals", front: "Normal Left Ventricular Ejection Fraction (LVEF)?", back: "55%–70% (≥50% preserved; 41–49% HFmrEF; ≤40% HFrEF)", hint: "Simpson's biplane is gold standard" },
  { id: "echo-2", deck: "Echo Normals", front: "Severe Aortic Stenosis (AS) echo cutoffs?", back: "Vmax ≥ 4.0 m/s · Mean gradient ≥ 40 mmHg · AVA < 1.0 cm²", hint: "Continuity equation for AVA" },
  { id: "echo-3", deck: "Echo Normals", front: "Normal Left Atrial Volume Index (LAVI)?", back: "≤ 34 mL/m² (Severely enlarged > 48 mL/m²)", hint: "Biplane A4C + A2C indexed to BSA" },
  { id: "echo-4", deck: "Echo Normals", front: "Severe Mitral Stenosis (MS) echo cutoffs?", back: "MVA < 1.5 cm² (very severe < 1.0 cm²) · Mean gradient > 10 mmHg", hint: "Pressure Half-Time: MVA = 220 / PHT" },
  { id: "echo-5", deck: "Echo Normals", front: "Normal TAPSE cutoff (RV systolic function)?", back: "≥ 17 mm (< 17 mm suggests RV dysfunction)", hint: "Measured by M-mode at lateral tricuspid annulus" },
  { id: "echo-6", deck: "Echo Normals", front: "Pericardial vs. Pleural effusion landmark in PLAX?", back: "Pericardial runs ANTERIOR to descending aorta.\nPleural runs POSTERIOR to descending aorta.", hint: "Check just behind the LA wall" },
  // Cath Hemodynamics
  { id: "cath-1", deck: "Cath Hemodynamics", front: "Normal Right Atrial (RA) mean pressure?", back: "2–6 mmHg", hint: "Waves: a, c, v · descents: x, y" },
  { id: "cath-2", deck: "Cath Hemodynamics", front: "Normal Pulmonary Artery (PA) pressure?", back: "15–30 / 8–12 mmHg (mean 12–16 mmHg)", hint: "PHTN defined by mean PAP > 20 mmHg" },
  { id: "cath-3", deck: "Cath Hemodynamics", front: "Normal PCWP (wedge) pressure?", back: "6–12 mmHg (approximates LA pressure)", hint: "Pre-capillary PHTN has PCWP ≤ 15 mmHg" },
  { id: "cath-4", deck: "Cath Hemodynamics", front: "Classic Cath hallmark of Cardiac Tamponade?", back: "Diastolic equalization of RA, RVEDP, PADP, PCWP & LVEDP (~15–20 mmHg) + blunted y-descent", hint: "Rigid fluid shell equalizes all chambers" },
  { id: "cath-5", deck: "Cath Hemodynamics", front: "Classic Cath hallmark of Constrictive Pericarditis?", back: "Dip-and-plateau ('square-root sign') in RV/LV + deep rapid y-descent (Friedreich's sign)", hint: "Abrupt mid-diastolic filling halt" },
  { id: "cath-6", deck: "Cath Hemodynamics", front: "Significant left-to-right shunt threshold (Qp:Qs)?", back: "Qp:Qs ≥ 1.5 : 1 (normal = 1.0)", hint: "Formula: (Ao − MV) / (PV − PA)" },
  // Pharmacology
  { id: "pharm-1", deck: "Pharmacology", front: "Antidote for Heparin overdose?", back: "Protamine sulfate (1 mg per ~100 U heparin)", hint: "Watch for anaphylaxis/hypotension" },
  { id: "pharm-2", deck: "Pharmacology", front: "Antidote for Warfarin toxicity?", back: "Vitamin K (phytonadione) + 4-factor PCC (or FFP if bleeding)", hint: "INR reversal" },
  { id: "pharm-3", deck: "Pharmacology", front: "First-line drug to terminate stable narrow-complex SVT (AVNRT)?", back: "Adenosine 6 mg rapid IV push (followed by 12 mg if needed)", hint: "Warn patient about brief chest tightness/flushing" },
  { id: "pharm-4", deck: "Pharmacology", front: "Antidote / reversal for Digoxin toxicity?", back: "Digoxin-specific Fab fragments (Digibind) + correct K⁺/Mg²⁺", hint: "Scooped ST 'reverse tick' = effect, not toxicity" },
  { id: "pharm-5", deck: "Pharmacology", front: "Vaughan Williams action of Amiodarone (Class III)?", back: "Blocks K⁺ channels → prolongs Phase 3 repolarization, APD, ERP & QT interval", hint: "Monitor thyroid, lungs, liver" },
  // Cardiac Cycle
  { id: "cyc-1", deck: "Cardiac Cycle", front: "What valves produce S1 and S2 heart sounds?", back: "S1 = AV valves close (Mitral + Tricuspid)\nS2 = Semilunar valves close (Aortic + Pulmonic)", hint: "Closure, not opening, makes the sound" },
  { id: "cyc-2", deck: "Cardiac Cycle", front: "Which gallop is NEVER heard in Atrial Fibrillation?", back: "S4 gallop — because it requires active atrial contraction ('atrial kick')!", hint: "Late diastolic presystolic sound" },
  { id: "cyc-3", deck: "Cardiac Cycle", front: "Conduction speed in Purkinje fibers?", back: "~4 m/s (fastest cardiac tissue; AV node is slowest ~0.05 m/s)", hint: "Enables synchronous apex-to-base squeeze" },
  { id: "cyc-4", deck: "Cardiac Cycle", front: "Normal cardiac output (CO) & Cardiac Index (CI)?", back: "CO: 4–8 L/min · CI: 2.5–4.0 L/min/m²", hint: "CO = HR × SV / 1000" },
];

const DECKS: readonly DeckCategory[] = [
  "All",
  "ECG Criteria",
  "Echo Normals",
  "Cath Hemodynamics",
  "Pharmacology",
  "Cardiac Cycle",
];

function computeNextSm2(
  prev: Sm2Progress | undefined,
  rating: 1 | 2 | 3 | 4,
  now: number
): Sm2Progress {
  const ease = prev?.ease ?? 2.5;
  const reps = prev?.reps ?? 0;
  const interval = prev?.intervalDays ?? 0;
  const DAY = 86_400_000;

  if (rating === 1) {
    // Again -> review soon (1 min)
    return { intervalDays: 0, ease: Math.max(1.3, ease - 0.2), reps: 0, dueAt: now + 60_000 };
  }
  if (rating === 2) {
    const nextDays = Math.max(0.5, interval > 0 ? interval * 1.2 : 0.5);
    return { intervalDays: nextDays, ease: Math.max(1.3, ease - 0.15), reps: reps + 1, dueAt: now + nextDays * DAY };
  }
  if (rating === 3) {
    const nextDays = reps === 0 ? 1 : reps === 1 ? 3 : Math.round(interval * ease);
    return { intervalDays: nextDays, ease, reps: reps + 1, dueAt: now + nextDays * DAY };
  }
  // Easy
  const nextDays = reps === 0 ? 4 : Math.round(Math.max(2, interval) * ease * 1.3);
  return { intervalDays: nextDays, ease: Math.min(3.2, ease + 0.15), reps: reps + 1, dueAt: now + nextDays * DAY };
}

export function FlashcardsClient() {
  const [deck, setDeck] = useState<DeckCategory>("All");
  const [progress, setProgress] = useState<Record<string, Sm2Progress>>({});
  const [flipped, setFlipped] = useState(false);
  const [index, setIndex] = useState(0);

  // Hydrate saved SM-2 progress safely from localStorage on client
  useEffect(() => {
    const id = window.requestAnimationFrame(() => {
      try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as Record<string, Sm2Progress>;
          if (parsed && typeof parsed === "object") {
            setProgress(parsed);
          }
        }
      } catch {
        // Ignore storage errors in private browsing
      }
    });
    return () => window.cancelAnimationFrame(id);
  }, []);

  const persist = (next: Record<string, Sm2Progress>) => {
    setProgress(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage quota errors
    }
  };

  const filtered = useMemo(
    () =>
      deck === "All" ? FLASHCARDS : FLASHCARDS.filter((c) => c.deck === deck),
    [deck]
  );

  const safeIdx = filtered.length > 0 ? index % filtered.length : 0;
  const card = filtered[safeIdx];

  const masteredCount = useMemo(
    () =>
      FLASHCARDS.filter((c) => (progress[c.id]?.reps ?? 0) >= 2).length,
    [progress]
  );

  const rate = useCallback(
    (rating: 1 | 2 | 3 | 4) => {
      if (!card) return;
      const next = {
        ...progress,
        [card.id]: computeNextSm2(progress[card.id], rating, Date.now()),
      };
      persist(next);
      setFlipped(false);
      setIndex((i) => (i + 1) % filtered.length);
    },
    [card, filtered.length, progress]
  );

  // Keyboard shortcuts: Space to flip, 1-4 to grade when flipped
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      ) {
        return;
      }
      if (e.code === "Space") {
        e.preventDefault();
        setFlipped((f) => !f);
      } else if (flipped && ["1", "2", "3", "4"].includes(e.key)) {
        rate(Number(e.key) as 1 | 2 | 3 | 4);
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [flipped, rate]);

  const resetProgress = () => {
    persist({});
    setFlipped(false);
    setIndex(0);
  };

  const cardStatus = card ? progress[card.id] : undefined;

  return (
    <div className="space-y-6">
      {/* Deck filters + stats bar */}
      <div className="border border-border bg-surface p-4 md:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4">
          <div className="flex flex-wrap items-center gap-3 text-xs">
            <Badge variant="brand">
              {masteredCount} / {FLASHCARDS.length} Mastered
            </Badge>
            <span className="text-text-secondary">
              Saved locally in your browser · Zero account needed
            </span>
          </div>
          <button
            type="button"
            onClick={resetProgress}
            className="inline-flex min-h-[34px] items-center gap-1.5 border border-border bg-background px-3 text-xs font-semibold text-text-secondary hover:border-primary hover:text-primary"
          >
            <RotateCcwIcon width={13} height={13} />
            <span>Reset progress</span>
          </button>
        </div>

        <div className="flex flex-wrap gap-2">
          {DECKS.map((d) => {
            const active = deck === d;
            return (
              <button
                key={d}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  setDeck(d);
                  setIndex(0);
                  setFlipped(false);
                }}
                className={`min-h-[36px] border px-3 text-xs font-semibold transition-colors ${
                  active
                    ? "border-primary-bg bg-primary-bg text-text-on-primary"
                    : "border-border bg-background text-text-primary hover:border-primary hover:text-primary"
                }`}
              >
                {d}
              </button>
            );
          })}
        </div>

        <div className="mt-4 h-1.5 w-full overflow-hidden border border-border bg-background">
          <div
            className="h-full bg-primary transition-[width] duration-300"
            style={{
              width: `${(masteredCount / FLASHCARDS.length) * 100}%`,
            }}
          />
        </div>
      </div>

      {/* Active 3D Flipping Flashcard */}
      {card && (
        <div className="mx-auto max-w-[700px] space-y-4">
          <div className="flip-scene">
            <button
              type="button"
              onClick={() => setFlipped((f) => !f)}
              aria-label={flipped ? "Show question side" : "Reveal answer side"}
              data-flipped={flipped ? "true" : "false"}
              className="flip-card block cursor-pointer text-center"
            >
              {/* FRONT FACE */}
              <div className="flip-face absolute inset-0 flex flex-col items-center justify-center border border-border border-t-4 border-t-primary bg-surface p-7 transition-colors hover:border-primary md:p-9">
                <div className="mb-4 flex flex-wrap items-center justify-center gap-2">
                  <Badge variant="neutral" uppercase>
                    {card.deck}
                  </Badge>
                  <span className="text-xs text-text-secondary">
                    Card {safeIdx + 1} of {filtered.length}
                  </span>
                </div>
                <p className="overline-label text-primary">Question</p>
                <p className="mt-3 font-serif text-xl font-bold leading-snug text-text-primary sm:text-2xl md:text-[26px]">
                  {card.front}
                </p>
                <p className="mt-6 text-xs text-text-secondary">
                  Tap card or press{" "}
                  <kbd className="border border-border bg-background px-1.5 py-0.5 font-mono">
                    Space
                  </kbd>{" "}
                  to flip
                </p>
              </div>

              {/* BACK FACE */}
              <div className="flip-face flip-back absolute inset-0 flex flex-col items-center justify-center border border-success border-t-4 border-t-success bg-surface p-7 md:p-9">
                <div className="mb-3 flex flex-wrap items-center justify-center gap-2">
                  <Badge variant="success" uppercase>
                    Answer · {card.deck}
                  </Badge>
                </div>
                <p className="whitespace-pre-line font-serif text-lg font-bold leading-relaxed text-text-primary sm:text-xl md:text-2xl">
                  {card.back}
                </p>
                <p className="mt-4 max-w-[52ch] text-xs text-text-secondary">
                  Hint / pearl: {card.hint}
                </p>
              </div>
            </button>
          </div>

          {/* SM-2 Rating Buttons */}
          {flipped ? (
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              {(
                [
                  { r: 1 as const, label: "Again", sub: "1 min", cls: "border-error text-error hover:bg-error-tint" },
                  { r: 2 as const, label: "Hard", sub: "12 hrs", cls: "border-warning text-warning hover:bg-warning-tint" },
                  { r: 3 as const, label: "Good", sub: cardStatus?.reps ? `${Math.max(1, Math.round((cardStatus.intervalDays || 1) * cardStatus.ease))}d` : "1 day", cls: "border-primary text-primary hover:bg-primary-tint" },
                  { r: 4 as const, label: "Easy", sub: "4d+", cls: "border-success text-success hover:bg-success-tint" },
                ]
              ).map((btn) => (
                <button
                  key={btn.r}
                  type="button"
                  onClick={() => rate(btn.r)}
                  className={`flex min-h-[54px] flex-col items-center justify-center border bg-surface px-3 py-2 text-sm font-semibold transition-colors ${btn.cls}`}
                >
                  <span>
                    {btn.r}. {btn.label}
                  </span>
                  <span className="text-[10px] font-normal opacity-80">
                    {btn.sub}
                  </span>
                </button>
              ))}
            </div>
          ) : (
            <div className="flex flex-wrap justify-center gap-2.5">
              <button
                type="button"
                onClick={() =>
                  setIndex((i) => (i - 1 + filtered.length) % filtered.length)
                }
                className="min-h-[42px] border border-border bg-surface px-5 text-sm font-semibold text-text-primary hover:border-primary hover:text-primary"
              >
                ← Previous
              </button>
              <button
                type="button"
                onClick={() => setFlipped(true)}
                className="min-h-[42px] border-2 border-primary bg-primary-bg px-6 text-sm font-semibold text-text-on-primary hover:bg-primary-bg-hover"
              >
                Show Answer
              </button>
              <button
                type="button"
                onClick={() => setIndex((i) => (i + 1) % filtered.length)}
                className="min-h-[42px] border border-border bg-surface px-5 text-sm font-semibold text-text-primary hover:border-primary hover:text-primary"
              >
                Next →
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
