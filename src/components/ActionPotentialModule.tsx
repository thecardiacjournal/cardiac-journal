"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Badge } from "@/components/Badge";
import { PauseIcon, PlayIcon, RotateCcwIcon } from "@/components/Icons";

type CellMode = "ventricular" | "pacemaker";
type DrugClass = "none" | "class1" | "class2" | "class3" | "class4";

interface PhaseInfo {
  id: string;
  phase: string;
  title: string;
  startPct: number;
  endPct: number;
  ions: string;
  direction: string;
  voltage: string;
  summary: string;
  clinicalPearl: string;
}

const VENTRICULAR_PHASES: readonly PhaseInfo[] = [
  {
    id: "v0",
    phase: "Phase 0",
    title: "Rapid Depolarization",
    startPct: 6,
    endPct: 14,
    ions: "Fast voltage-gated Na⁺ channels open",
    direction: "Na⁺ IN",
    voltage: "−90 mV → +20 mV",
    summary:
      "Once threshold (−70 mV) is reached, massive rapid Na⁺ influx drives the steep upstroke. Slope determines conduction velocity across the ventricles.",
    clinicalPearl: "Class I antiarrhythmics block fast Na⁺ channels, slowing Phase 0 and widening QRS.",
  },
  {
    id: "v1",
    phase: "Phase 1",
    title: "Initial Repolarization",
    startPct: 14,
    endPct: 22,
    ions: "Na⁺ channels inactivate; transient outward K⁺ (Ito) opens",
    direction: "K⁺ OUT",
    voltage: "+20 mV → 0 mV",
    summary:
      "A brief notch caused by rapid inactivation of Na⁺ channels paired with a short burst of K⁺ exiting the myocyte.",
    clinicalPearl: "Prominent Ito notch in right ventricular epicardium contributes to Brugada-type ST changes.",
  },
  {
    id: "v2",
    phase: "Phase 2",
    title: "Plateau Phase",
    startPct: 22,
    endPct: 54,
    ions: "L-type Ca²⁺ influx balances delayed rectifier K⁺ efflux",
    direction: "Ca²⁺ IN = K⁺ OUT",
    voltage: "≈ 0 mV (flat)",
    summary:
      "Sustained Ca²⁺ entry triggers sarcoplasmic reticulum Ca²⁺ release (CICR) for contraction while keeping membrane potential nearly flat — preventing tetany.",
    clinicalPearl: "Forms the ST segment on surface ECG. Hypercalcemia shortens Phase 2 (short QT).",
  },
  {
    id: "v3",
    phase: "Phase 3",
    title: "Rapid Repolarization",
    startPct: 54,
    endPct: 78,
    ions: "L-type Ca²⁺ closes; delayed rectifier K⁺ (IKr/IKs) dominates",
    direction: "K⁺ OUT",
    voltage: "0 mV → −90 mV",
    summary:
      "Unopposed K⁺ efflux restores the negative resting membrane potential and prepares the ventricle for diastolic relaxation.",
    clinicalPearl: "Forms the T wave. Class III drugs (amiodarone, sotalol) prolong Phase 3 and the QT interval.",
  },
  {
    id: "v4",
    phase: "Phase 4",
    title: "Resting Potential",
    startPct: 78,
    endPct: 100,
    ions: "Inward rectifier K⁺ (IK1) & Na⁺/K⁺-ATPase pump",
    direction: "3 Na⁺ OUT / 2 K⁺ IN",
    voltage: "−90 mV (stable)",
    summary:
      "High K⁺ permeability holds ventricular myocytes firmly at −90 mV until the next electrical impulse arrives from the Purkinje network.",
    clinicalPearl: "Digoxin inhibits Na⁺/K⁺-ATPase, increasing intracellular Ca²⁺ for positive inotropy.",
  },
];

const PACEMAKER_PHASES: readonly PhaseInfo[] = [
  {
    id: "p4",
    phase: "Phase 4",
    title: "Spontaneous Pacemaker Drift",
    startPct: 0,
    endPct: 44,
    ions: "If funny current (Na⁺/K⁺) + T-type Ca²⁺ channels",
    direction: "Slow Na⁺/Ca²⁺ IN",
    voltage: "−60 mV → −40 mV",
    summary:
      "SA nodal cells have NO stable resting potential. Slow diastolic depolarization gradually climbs toward threshold (−40 mV), creating automaticity.",
    clinicalPearl: "β-blockers (Class II) flatten Phase 4 slope to slow HR; ivabradine selectively blocks If.",
  },
  {
    id: "p0",
    phase: "Phase 0",
    title: "Slow Upstroke Depolarization",
    startPct: 44,
    endPct: 60,
    ions: "L-type voltage-gated Ca²⁺ channels open (no fast Na⁺)",
    direction: "Ca²⁺ IN",
    voltage: "−40 mV → +10 mV",
    summary:
      "Because fast Na⁺ channels stay inactivated at −60 mV, the SA/AV node relies on slower L-type Ca²⁺ influx for depolarization.",
    clinicalPearl: "Class IV non-dihydropyridine CCBs (verapamil, diltiazem) slow Phase 0 in SA/AV nodes.",
  },
  {
    id: "p3",
    phase: "Phase 3",
    title: "Repolarization",
    startPct: 60,
    endPct: 92,
    ions: "Ca²⁺ closes; delayed rectifier K⁺ channels open",
    direction: "K⁺ OUT",
    voltage: "+10 mV → −60 mV",
    summary:
      "K⁺ efflux brings membrane potential back down to the maximum diastolic potential (−60 mV), which immediately re-activates the If funny current.",
    clinicalPearl: "Note: SA & AV nodal action potentials have NO Phase 1 and NO Phase 2 plateau!",
  },
];

const DRUG_TARGETS: Record<
  DrugClass,
  {
    label: string;
    short: string;
    description: string;
    affectedIds: string[];
  }
> = {
  none: {
    label: "No drug overlay",
    short: "Baseline",
    description: "Viewing normal physiological action potential waveform.",
    affectedIds: [],
  },
  class1: {
    label: "Class I · Na⁺ Blockers",
    short: "Class I",
    description:
      "Lidocaine, flecainide, procainamide — block fast Na⁺ channels, reducing Phase 0 slope in ventricular myocytes (QRS widens).",
    affectedIds: ["v0"],
  },
  class2: {
    label: "Class II · β-Blockers",
    short: "Class II",
    description:
      "Metoprolol, bisoprolol, propranolol — blunt sympathetic cAMP drive, flattening SA/AV Phase 4 pacemaker slope to lower heart rate.",
    affectedIds: ["p4"],
  },
  class3: {
    label: "Class III · K⁺ Blockers",
    short: "Class III",
    description:
      "Amiodarone, sotalol, ibutilide — delay K⁺ efflux in Phase 3, lengthening action potential duration, ERP, and QT interval.",
    affectedIds: ["v3", "p3"],
  },
  class4: {
    label: "Class IV · Ca²⁺ Blockers",
    short: "Class IV",
    description:
      "Verapamil, diltiazem — block L-type Ca²⁺ channels, slowing SA/AV nodal Phase 0 upstroke and prolonging AV conduction (PR interval).",
    affectedIds: ["p0", "v2"],
  },
};

function sampleVentricular(t: number): number {
  // Returns voltage in mV for t in [0, 1]
  if (t < 0.06) return -90;
  if (t < 0.12) {
    const p = (t - 0.06) / 0.06;
    return -90 + 112 * p;
  }
  if (t < 0.19) {
    const p = (t - 0.12) / 0.07;
    return 22 - 18 * Math.sin(p * Math.PI * 0.65);
  }
  if (t < 0.54) {
    const p = (t - 0.19) / 0.35;
    return 5 - 12 * p;
  }
  if (t < 0.78) {
    const p = (t - 0.54) / 0.24;
    const ease = p * p * (3 - 2 * p);
    return -7 - 83 * ease;
  }
  return -90;
}

function samplePacemaker(t: number): number {
  // Returns voltage in mV for t in [0, 1]
  if (t < 0.44) {
    const p = t / 0.44;
    return -60 + 20 * Math.pow(p, 1.15);
  }
  if (t < 0.58) {
    const p = (t - 0.44) / 0.14;
    const ease = p * p * (3 - 2 * p);
    return -40 + 50 * ease;
  }
  if (t < 0.92) {
    const p = (t - 0.58) / 0.34;
    const ease = p * p * (3 - 2 * p);
    return 10 - 70 * ease;
  }
  const p = (t - 0.92) / 0.08;
  return -60 + 3 * p;
}

function voltageToY(mv: number): number {
  // Map +35 mV -> y=22, -100 mV -> y=198
  const clamped = Math.max(-100, Math.min(35, mv));
  return 22 + ((35 - clamped) / 135) * 176;
}

function buildPath(mode: CellMode, drug: DrugClass): string {
  const steps = 160;
  const pts: string[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    let tSample = t;
    if (mode === "ventricular" && drug === "class1") {
      // Slower Phase 0 upstroke
      if (t >= 0.06 && t < 0.18) {
        tSample = 0.06 + ((t - 0.06) / 0.12) * 0.06;
      } else if (t >= 0.18) {
        tSample = Math.min(1, t - 0.06);
      }
    } else if (mode === "ventricular" && drug === "class3") {
      // Prolonged Phase 3 / APD
      if (t >= 0.54 && t < 0.9) {
        tSample = 0.54 + ((t - 0.54) / 0.36) * 0.24;
      } else if (t >= 0.9) {
        tSample = 0.78 + ((t - 0.9) / 0.1) * 0.22;
      }
    } else if (mode === "pacemaker" && drug === "class2") {
      // Flatter Phase 4 slope -> delayed peak
      if (t < 0.62) {
        tSample = (t / 0.62) * 0.44;
      } else {
        tSample = 0.44 + ((t - 0.62) / 0.38) * 0.56;
      }
    } else if (mode === "pacemaker" && drug === "class4") {
      // Slower Phase 0 Ca²⁺ upstroke
      if (t >= 0.44 && t < 0.68) {
        tSample = 0.44 + ((t - 0.44) / 0.24) * 0.14;
      } else if (t >= 0.68) {
        tSample = 0.58 + ((t - 0.68) / 0.32) * 0.42;
      }
    }

    const mv =
      mode === "ventricular"
        ? sampleVentricular(tSample)
        : samplePacemaker(tSample);
    const x = 48 + t * 442;
    const y = voltageToY(mv);
    pts.push(`${i === 0 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)}`);
  }
  return pts.join(" ");
}

export function ActionPotentialModule() {
  const [mode, setMode] = useState<CellMode>("ventricular");
  const [drug, setDrug] = useState<DrugClass>("none");
  const [playing, setPlaying] = useState(true);
  const [showRefractory, setShowRefractory] = useState(true);
  const [speed, setSpeed] = useState<0.5 | 1 | 2>(1);
  const [progress, setProgress] = useState(12);

  const progressRef = useRef(12);
  const playingRef = useRef(true);
  const speedRef = useRef(1);

  useEffect(() => {
    playingRef.current = playing;
  }, [playing]);

  useEffect(() => {
    speedRef.current = speed;
  }, [speed]);

  useEffect(() => {
    let raf = 0;
    let last = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(80, now - last);
      last = now;
      if (playingRef.current) {
        // One cycle every 5.2s at 1x speed
        progressRef.current =
          (progressRef.current + (dt / 5200) * 100 * speedRef.current) % 100;
        setProgress(progressRef.current);
      }
      raf = window.requestAnimationFrame(tick);
    };

    raf = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(raf);
  }, []);

  const phases =
    mode === "ventricular" ? VENTRICULAR_PHASES : PACEMAKER_PHASES;

  const activePhase = useMemo(() => {
    return (
      phases.find((p) => progress >= p.startPct && progress < p.endPct) ??
      phases[0]
    );
  }, [phases, progress]);

  const basePath = useMemo(() => buildPath(mode, "none"), [mode]);
  const drugPath = useMemo(
    () => (drug !== "none" ? buildPath(mode, drug) : null),
    [mode, drug]
  );

  const cursorX = 48 + (progress / 100) * 442;
  const cursorMv =
    mode === "ventricular"
      ? sampleVentricular(progress / 100)
      : samplePacemaker(progress / 100);
  const cursorY = voltageToY(cursorMv);

  const drugInfo = DRUG_TARGETS[drug];
  const isPhaseHighlightedByDrug = drugInfo.affectedIds.includes(
    activePhase.id
  );

  const thresholdY = voltageToY(mode === "ventricular" ? -70 : -40);
  const zeroY = voltageToY(0);

  return (
    <section
      id="action-potential"
      className="mt-14 scroll-mt-24 border border-border bg-surface p-5 md:p-8"
    >
      <div className="flex flex-col gap-4 border-b border-border pb-5 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-[640px]">
          <div className="flex flex-wrap items-center gap-2">
            <span className="overline-label text-primary">
              Electrophysiology Lab
            </span>
            <Badge variant="brand" uppercase>
              Interactive
            </Badge>
          </div>
          <h2 className="mt-2 font-serif text-2xl md:text-[28px]">
            Cardiac Action Potential &amp; Drug Targets
          </h2>
          <p className="mt-2 text-[15px] leading-relaxed text-text-secondary">
            Compare fast-response ventricular myocytes (Phases 0–4) with
            slow-response SA nodal pacemaker cells, toggle refractory periods,
            and overlay Vaughan Williams antiarrhythmic drug classes.
          </p>
        </div>

        {/* Cell Type Toggle */}
        <div
          role="group"
          aria-label="Action potential cell type"
          className="flex w-full flex-wrap border border-border bg-background p-1 sm:inline-flex sm:w-auto sm:flex-nowrap"
        >
          {(
            [
              { id: "ventricular", label: "Ventricular (0–4)" },
              { id: "pacemaker", label: "SA Node (Pacemaker)" },
            ] as const
          ).map((tab) => {
            const active = mode === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  setMode(tab.id);
                  progressRef.current = 0;
                  setProgress(0);
                }}
                className={`min-h-[38px] flex-1 whitespace-nowrap px-3 text-xs font-semibold transition-colors duration-150 sm:flex-none sm:px-3.5 ${
                  active
                    ? "bg-primary-bg text-text-on-primary"
                    : "text-text-primary hover:text-primary"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Grid */}
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Animated SVG Curve */}
        <div className="space-y-4 lg:col-span-8">
          <div className="border border-border bg-background p-3 sm:p-4">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-2">
                <span
                  aria-hidden="true"
                  className="live-dot inline-block h-2 w-2 bg-primary"
                />
                <span className="font-semibold text-text-primary">
                  {activePhase.phase}: {activePhase.title}
                </span>
              </div>
              <span className="font-mono text-text-secondary">
                Vm: {Math.round(cursorMv)} mV
              </span>
            </div>

            <svg
              viewBox="0 0 512 232"
              className="w-full"
              role="img"
              aria-label={`Animated ${mode === "ventricular" ? "ventricular myocyte" : "SA nodal pacemaker"} action potential curve`}
            >
              {/* Horizontal voltage grid lines */}
              {[20, 0, -40, -60, -90].map((mv) => {
                const y = voltageToY(mv);
                return (
                  <g key={mv}>
                    <line
                      x1="48"
                      y1={y}
                      x2="490"
                      y2={y}
                      stroke="var(--color-ecg-grid-minor)"
                      strokeWidth="1"
                    />
                    <text
                      x="42"
                      y={y + 4}
                      textAnchor="end"
                      fontSize="10"
                      fill="var(--color-text-secondary)"
                    >
                      {mv > 0 ? `+${mv}` : mv}
                    </text>
                  </g>
                );
              })}

              {/* Refractory period shading (ventricular mode) */}
              {mode === "ventricular" && showRefractory && (
                <g>
                  <rect
                    x={48 + 0.06 * 442}
                    y="22"
                    width={0.56 * 442}
                    height="176"
                    fill="var(--color-primary-tint)"
                    opacity="0.55"
                  />
                  <rect
                    x={48 + 0.62 * 442}
                    y="22"
                    width={0.14 * 442}
                    height="176"
                    fill="var(--color-warning-tint)"
                    opacity="0.6"
                  />
                  <text
                    x={48 + 0.34 * 442}
                    y="35"
                    textAnchor="middle"
                    fontSize="9"
                    fontWeight="600"
                    fill="var(--color-primary)"
                  >
                    ERP / ARP (no new beat)
                  </text>
                  <text
                    x={48 + 0.69 * 442}
                    y="35"
                    textAnchor="middle"
                    fontSize="9"
                    fontWeight="600"
                    fill="var(--color-warning)"
                  >
                    RRP
                  </text>
                </g>
              )}

              {/* Axes */}
              <line
                x1="48"
                y1="22"
                x2="48"
                y2="198"
                stroke="var(--color-border-strong)"
                strokeWidth="1.2"
              />
              <line
                x1="48"
                y1="198"
                x2="490"
                y2="198"
                stroke="var(--color-border-strong)"
                strokeWidth="1.2"
              />

              {/* Zero mV reference */}
              <line
                x1="48"
                y1={zeroY}
                x2="490"
                y2={zeroY}
                stroke="var(--color-border)"
                strokeDasharray="4 4"
                strokeWidth="1"
              />

              {/* Threshold reference */}
              <line
                x1="48"
                y1={thresholdY}
                x2="490"
                y2={thresholdY}
                stroke="var(--color-info)"
                strokeDasharray="3 3"
                strokeWidth="1"
                opacity="0.7"
              />
              <text
                x="488"
                y={thresholdY - 4}
                textAnchor="end"
                fontSize="9"
                fill="var(--color-info)"
              >
                Threshold ({mode === "ventricular" ? "−70 mV" : "−40 mV"})
              </text>

              {/* Baseline curve */}
              <path
                d={basePath}
                fill="none"
                stroke={drugPath ? "var(--color-text-secondary)" : "var(--color-primary)"}
                strokeWidth={drugPath ? "2" : "2.75"}
                strokeDasharray={drugPath ? "5 4" : undefined}
                opacity={drugPath ? 0.55 : 1}
              />

              {/* Antiarrhythmic drug overlay curve */}
              {drugPath && (
                <path
                  d={drugPath}
                  fill="none"
                  stroke="var(--color-primary)"
                  strokeWidth="2.75"
                />
              )}

              {/* Phase label chips along x-axis */}
              {phases.map((p) => {
                const centerX = 48 + (((p.startPct + p.endPct) / 2) / 100) * 442;
                const isActive = p.id === activePhase.id;
                return (
                  <text
                    key={p.id}
                    x={centerX}
                    y="216"
                    textAnchor="middle"
                    fontSize="10"
                    fontWeight={isActive ? "700" : "500"}
                    fill={
                      isActive
                        ? "var(--color-primary)"
                        : "var(--color-text-secondary)"
                    }
                  >
                    {p.phase.replace("Phase ", "P")}
                  </text>
                );
              })}

              {/* Vertical sweep line & glowing dot */}
              <line
                x1={cursorX}
                y1="22"
                x2={cursorX}
                y2="198"
                stroke="var(--color-primary)"
                strokeWidth="1"
                opacity="0.35"
              />
              <circle
                cx={cursorX}
                cy={cursorY}
                r="8"
                fill="var(--color-primary)"
                opacity="0.2"
              />
              <circle
                cx={cursorX}
                cy={cursorY}
                r="4.2"
                fill="var(--color-primary)"
                stroke="var(--color-surface)"
                strokeWidth="1.5"
              />

              {/* Y-axis unit label */}
              <text
                x="14"
                y="110"
                transform="rotate(-90 14 110)"
                textAnchor="middle"
                fontSize="10"
                fill="var(--color-text-secondary)"
              >
                Membrane Potential (mV)
              </text>
            </svg>

            {/* Controls Row */}
            <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-border pt-3">
              <button
                type="button"
                onClick={() => setPlaying((p) => !p)}
                className="inline-flex min-h-[38px] items-center gap-1.5 border border-primary bg-primary-bg px-3.5 text-xs font-semibold text-text-on-primary hover:bg-primary-bg-hover"
              >
                {playing ? (
                  <>
                    <PauseIcon width={14} height={14} />
                    <span>Pause</span>
                  </>
                ) : (
                  <>
                    <PlayIcon width={14} height={14} />
                    <span>Play</span>
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => {
                  progressRef.current = 0;
                  setProgress(0);
                }}
                aria-label="Restart cycle"
                className="inline-flex min-h-[38px] items-center gap-1.5 border border-border bg-surface px-3 text-xs font-semibold text-text-primary hover:border-primary hover:text-primary"
              >
                <RotateCcwIcon width={14} height={14} />
                <span>Restart</span>
              </button>

              <div className="flex items-center gap-1 border border-border bg-surface p-0.5">
                {([0.5, 1, 2] as const).map((s) => (
                  <button
                    key={s}
                    type="button"
                    aria-pressed={speed === s}
                    onClick={() => setSpeed(s)}
                    className={`min-h-[32px] px-2 text-xs font-semibold ${
                      speed === s
                        ? "bg-primary-tint text-primary"
                        : "text-text-secondary hover:text-text-primary"
                    }`}
                  >
                    {s}×
                  </button>
                ))}
              </div>

              {mode === "ventricular" && (
                <button
                  type="button"
                  aria-pressed={showRefractory}
                  onClick={() => setShowRefractory((v) => !v)}
                  className={`min-h-[38px] border px-3 text-xs font-semibold ${
                    showRefractory
                      ? "border-primary bg-primary-tint text-primary"
                      : "border-border bg-surface text-text-secondary hover:text-text-primary"
                  }`}
                >
                  {showRefractory ? "Hide ERP / RRP" : "Show ERP / RRP"}
                </button>
              )}

              <input
                type="range"
                min={0}
                max={99}
                step={0.5}
                value={progress}
                aria-label="Scrub action potential timeline"
                onChange={(e) => {
                  const val = Number(e.target.value);
                  setPlaying(false);
                  progressRef.current = val;
                  setProgress(val);
                }}
                className="w-full min-w-[120px] flex-1 accent-[var(--color-primary)] sm:ml-auto sm:w-auto sm:max-w-[180px]"
              />
            </div>
          </div>

          {/* Vaughan Williams Drug Class Toggle */}
          <div className="border border-border bg-background p-4">
            <p className="overline-label text-text-secondary">
              Vaughan Williams Drug Overlay
            </p>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {(["none", "class1", "class2", "class3", "class4"] as const).map(
                (key) => {
                  const active = drug === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setDrug(key)}
                      className={`min-h-[34px] border px-3 text-xs font-semibold transition-colors ${
                        active
                          ? "border-primary-bg bg-primary-bg text-text-on-primary"
                          : "border-border bg-surface text-text-primary hover:border-primary hover:text-primary"
                      }`}
                    >
                      {DRUG_TARGETS[key].short}
                    </button>
                  );
                }
              )}
            </div>
            <p className="mt-2.5 text-sm leading-relaxed text-text-secondary">
              <strong className="text-text-primary">{drugInfo.label}:</strong>{" "}
              {drugInfo.description}
            </p>
          </div>
        </div>

        {/* Phase Inspector Panel */}
        <div className="flex flex-col gap-4 lg:col-span-4">
          <div className="border border-border border-l-4 border-l-primary bg-background p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="overline-label text-primary">
                {activePhase.phase}
              </span>
              <Badge variant={isPhaseHighlightedByDrug ? "warning" : "neutral"}>
                {activePhase.direction}
              </Badge>
            </div>
            <h3 className="mt-2 font-serif text-xl">{activePhase.title}</h3>
            <p className="mt-1 font-mono text-xs text-text-secondary">
              {activePhase.voltage}
            </p>
            <p className="mt-3 text-sm leading-relaxed text-text-primary">
              {activePhase.summary}
            </p>
            <p className="mt-3 border-t border-border pt-3 text-xs text-text-secondary">
              <strong className="text-text-primary">Ion channels:</strong>{" "}
              {activePhase.ions}
            </p>
            <p className="mt-2 text-xs text-text-secondary">
              <strong className="text-primary">Exam pearl:</strong>{" "}
              {activePhase.clinicalPearl}
            </p>
          </div>

          {/* Clickable Phase List */}
          <div className="border border-border bg-background p-4">
            <p className="overline-label mb-2 text-text-secondary">
              Jump to phase
            </p>
            <div className="space-y-1.5">
              {phases.map((p) => {
                const isActive = p.id === activePhase.id;
                const drugHit = drugInfo.affectedIds.includes(p.id);
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      const mid = (p.startPct + p.endPct) / 2;
                      setPlaying(false);
                      progressRef.current = mid;
                      setProgress(mid);
                    }}
                    className={`flex w-full items-center justify-between border px-3 py-2 text-left text-xs transition-colors ${
                      isActive
                        ? "border-primary bg-primary-tint font-semibold text-primary"
                        : "border-border bg-surface text-text-primary hover:border-primary"
                    }`}
                  >
                    <span>
                      {p.phase}: {p.title}
                    </span>
                    {drugHit && (
                      <span className="ml-2 text-[10px] font-bold uppercase text-warning">
                        Drug
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
