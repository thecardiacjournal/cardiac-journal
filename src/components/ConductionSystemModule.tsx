"use client";

import { useEffect, useRef, useState } from "react";
import { Badge } from "@/components/Badge";
import { PauseIcon, PlayIcon } from "@/components/Icons";

interface ConductionStage {
  id: string;
  label: string;
  shortLabel: string;
  startPct: number;
  endPct: number;
  timing: string;
  intrinsicRate: string;
  ecgCorrelate: string;
  summary: string;
  pathology: string;
}

const STAGES: ConductionStage[] = [
  {
    id: "sa",
    label: "Sinoatrial (SA) Node",
    shortLabel: "SA Node",
    startPct: 0,
    endPct: 12,
    timing: "0 ms",
    intrinsicRate: "60–100 bpm",
    ecgCorrelate: "Impulse initiation (just before P wave)",
    summary:
      "Located in the upper posterior wall of the right atrium near the SVC opening. Acts as the heart's natural primary pacemaker via spontaneous Phase 4 depolarization.",
    pathology: "Sinus bradycardia, sinus tachycardia, sick sinus syndrome, sinus pause/arrest.",
  },
  {
    id: "atria",
    label: "Internodal Pathways & Bachmann's Bundle",
    shortLabel: "Atria",
    startPct: 12,
    endPct: 26,
    timing: "0–80 ms",
    intrinsicRate: "Conductive only",
    ecgCorrelate: "P wave",
    summary:
      "Three internodal tracts spread excitation through the right atrium to the AV node, while Bachmann's bundle rapidly activates the left atrium for synchronized contraction.",
    pathology: "LAE (broad notched P mitrale), RAE (peaked P pulmonale), AFib, Atrial Flutter.",
  },
  {
    id: "av",
    label: "Atrioventricular (AV) Node",
    shortLabel: "AV Node",
    startPct: 26,
    endPct: 44,
    timing: "80–160 ms",
    intrinsicRate: "40–60 bpm (backup)",
    ecgCorrelate: "PR segment (isoelectric delay)",
    summary:
      "Slows conduction deliberately by ~100 ms so the atria finish emptying ('atrial kick') before ventricular systole starts. Also shields ventricles from dangerously fast atrial rates.",
    pathology: "1st° AV block, Mobitz I (Wenckebach), AVNRT (reentrant SVT), junctional escape.",
  },
  {
    id: "his",
    label: "Bundle of His",
    shortLabel: "Bundle of His",
    startPct: 44,
    endPct: 54,
    timing: "160–175 ms",
    intrinsicRate: "40–60 bpm",
    ecgCorrelate: "End of PR / QRS onset",
    summary:
      "The sole normal electrical bridge crossing the fibrous skeleton between the atria and ventricles. Splits inside the interventricular septum into right and left bundle branches.",
    pathology: "Mobitz II AV block, complete infra-nodal (3rd°) heart block, His-bundle pacing target.",
  },
  {
    id: "branches",
    label: "Right & Left Bundle Branches (Anterior / Posterior Fascicles)",
    shortLabel: "Bundle Branches",
    startPct: 54,
    endPct: 68,
    timing: "175–195 ms",
    intrinsicRate: "20–40 bpm",
    ecgCorrelate: "Septal q & main R deflection",
    summary:
      "Conducts rapidly down both sides of the septum. The left bundle divides into a thin anterior fascicle and a thick dual-perfused posterior fascicle.",
    pathology: "LBBB (WiLLiaM), RBBB (MaRRoW), LAFB, LPFB, bifascicular & trifascicular blocks.",
  },
  {
    id: "purkinje",
    label: "Purkinje Fiber Network",
    shortLabel: "Purkinje",
    startPct: 68,
    endPct: 80,
    timing: "195–220 ms",
    intrinsicRate: "20–40 bpm",
    ecgCorrelate: "Peak R to end of S (QRS < 120 ms)",
    summary:
      "Fastest conducting cardiac tissue (~4 m/s). Fans upward from apex to base across both ventricular walls, triggering coordinated mechanical ejection.",
    pathology: "PVCs, monomorphic VT, ventricular fibrillation (VFib), idioventricular escape.",
  },
  {
    id: "repol",
    label: "Ventricular Repolarization",
    shortLabel: "Repolarization",
    startPct: 80,
    endPct: 100,
    timing: "220–420 ms",
    intrinsicRate: "Recovery phase",
    ecgCorrelate: "ST segment & T wave",
    summary:
      "Myocytes restore resting negative membrane potential via potassium efflux, preparing both ventricles for diastolic filling and the next electrical impulse.",
    pathology: "STEMI/NSTEMI ST changes, hyperkalemia peaked T, hypokalemia U wave, Long QT / Torsades.",
  },
];

const ECG_PATH =
  "M 0 46 L 44 46 C 50 46 54 34 62 34 C 70 34 74 46 80 46 L 138 46 L 146 54 L 154 12 L 164 60 L 172 46 L 208 46 C 220 46 226 24 242 24 C 258 24 264 46 276 46 L 320 46";

export function ConductionSystemModule() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef(0);
  const playingRef = useRef(true);
  const speedRef = useRef<0.5 | 1>(1);
  const ecgCursorRef = useRef<SVGGElement>(null);
  const pulseCircleRef = useRef<SVGCircleElement>(null);
  const phaseLabelRef = useRef<string>("sa");

  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState<0.5 | 1>(1);
  const [activeStageId, setActiveStageId] = useState<string>("sa");

  const activeStage =
    STAGES.find((s) => s.id === activeStageId) ?? STAGES[0];

  useEffect(() => {
    playingRef.current = playing;
  }, [playing]);

  useEffect(() => {
    speedRef.current = speed;
  }, [speed]);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let rafId = 0;
    let lastNow = performance.now();
    let inView = true;
    let pageVisible = !document.hidden;
    const CYCLE_SEC = 3.6;

    const applyVisuals = (pct: number) => {
      // Update Lead II ECG sweep cursor (0..320)
      if (ecgCursorRef.current) {
        const x = (pct / 100) * 320;
        ecgCursorRef.current.setAttribute("transform", `translate(${x.toFixed(1)}, 0)`);
      }

      // Compute glowing impulse dot coordinates along conduction tree
      if (pulseCircleRef.current) {
        let cx = 104;
        let cy = 62;
        if (pct < 12) {
          cx = 104;
          cy = 62;
        } else if (pct < 26) {
          const t = (pct - 12) / 14;
          cx = 104 + t * 34;
          cy = 62 + t * 44;
        } else if (pct < 44) {
          cx = 138;
          cy = 106;
        } else if (pct < 54) {
          const t = (pct - 44) / 10;
          cx = 138 + t * 14;
          cy = 106 + t * 24;
        } else if (pct < 68) {
          const t = (pct - 54) / 14;
          cx = 152 + t * 14;
          cy = 130 + t * 52;
        } else if (pct < 80) {
          const t = (pct - 68) / 12;
          cx = 166 + t * 44;
          cy = 182 - t * 36;
        } else {
          const t = (pct - 80) / 20;
          cx = 210 - t * 106;
          cy = 146 - t * 84;
        }
        pulseCircleRef.current.setAttribute("cx", cx.toFixed(1));
        pulseCircleRef.current.setAttribute("cy", cy.toFixed(1));
        pulseCircleRef.current.style.opacity = pct > 82 ? "0.28" : "1";
      }

      const nextStage =
        STAGES.find((s) => pct >= s.startPct && pct < s.endPct) ??
        STAGES[STAGES.length - 1];
      if (nextStage.id !== phaseLabelRef.current) {
        phaseLabelRef.current = nextStage.id;
        setActiveStageId(nextStage.id);
      }
    };

    const tick = (now: number) => {
      rafId = window.requestAnimationFrame(tick);
      if (!inView || !pageVisible) {
        lastNow = now;
        return;
      }
      const dt = Math.min(0.05, (now - lastNow) / 1000);
      lastNow = now;
      if (playingRef.current && !prefersReduced) {
        progressRef.current =
          (progressRef.current + (dt * speedRef.current * 100) / CYCLE_SEC) %
          100;
        applyVisuals(progressRef.current);
      }
    };

    applyVisuals(progressRef.current);

    const onVisibility = () => {
      pageVisible = !document.hidden;
      lastNow = performance.now();
    };
    document.addEventListener("visibilitychange", onVisibility);

    const io =
      typeof IntersectionObserver !== "undefined"
        ? new IntersectionObserver(
            (entries) => {
              inView = entries.some((e) => e.isIntersecting);
              if (inView) lastNow = performance.now();
            },
            { threshold: 0.05 }
          )
        : null;
    io?.observe(el);

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      io?.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  const jumpToStage = (stage: ConductionStage) => {
    setActiveStageId(stage.id);
    phaseLabelRef.current = stage.id;
    progressRef.current = (stage.startPct + stage.endPct) / 2;
    setPlaying(false);
    if (ecgCursorRef.current) {
      const x = (progressRef.current / 100) * 320;
      ecgCursorRef.current.setAttribute("transform", `translate(${x.toFixed(1)}, 0)`);
    }
  };

  const isActive = (id: string) => activeStageId === id;

  return (
    <section
      ref={sectionRef}
      aria-labelledby="module-02-heading"
      className="mt-14 border border-border bg-surface"
    >
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-background px-5 py-4">
        <div>
          <p className="overline-label text-primary">Module 02 · Interactive schematic</p>
          <h2 id="module-02-heading" className="mt-1 font-serif text-xl font-bold md:text-2xl">
            Cardiac Conduction System
          </h2>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex border border-border bg-surface">
            {([0.5, 1] as const).map((s) => (
              <button
                key={s}
                type="button"
                aria-pressed={speed === s}
                onClick={() => setSpeed(s)}
                className={`min-h-[34px] px-2.5 text-xs font-semibold transition-colors ${
                  speed === s
                    ? "bg-primary-bg text-text-on-primary"
                    : "text-text-secondary hover:text-text-primary"
                }`}
              >
                {s}×
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            aria-label={playing ? "Pause impulse simulation" : "Play impulse simulation"}
            className="inline-flex min-h-[34px] items-center gap-1.5 border border-border bg-surface px-3 text-xs font-semibold text-text-primary hover:border-primary hover:text-primary"
          >
            {playing ? <PauseIcon width={12} height={12} /> : <PlayIcon width={12} height={12} />}
            <span>{playing ? "Pause" : "Play"}</span>
          </button>
        </div>
      </div>

      {/* Main grid: Schematic + Details */}
      <div className="grid grid-cols-1 gap-6 p-5 lg:grid-cols-12">
        {/* Left: Stylized Heart Conduction Diagram + Synced Lead II ECG */}
        <div className="flex flex-col gap-4 lg:col-span-6">
          <div className="border border-border bg-background p-3">
            <svg
              viewBox="0 0 300 230"
              role="img"
              aria-label="Cardiac conduction system pathway showing SA node, AV node, Bundle of His, bundle branches, and Purkinje fibers"
              className="mx-auto block h-auto w-full max-w-[380px]"
            >
              {/* Stylized 4-chamber heart outline */}
              <path
                d="M 150 38 C 110 10 56 32 56 88 C 56 144 108 184 156 212 C 204 184 248 144 248 88 C 248 32 192 10 150 38 Z"
                fill="var(--color-primary-tint)"
                fillOpacity="0.45"
                stroke="var(--color-border-strong)"
                strokeWidth="2"
              />
              {/* Interatrial / interventricular septum divider */}
              <path
                d="M 144 42 L 152 106 L 158 206"
                fill="none"
                stroke="var(--color-border)"
                strokeWidth="2"
                strokeDasharray="4 4"
              />
              {/* AV valve plane */}
              <path
                d="M 62 102 Q 150 116 242 98"
                fill="none"
                stroke="var(--color-border)"
                strokeWidth="1.5"
              />

              {/* Internodal tracts & Bachmann's bundle */}
              <g
                stroke={isActive("atria") ? "var(--color-warning)" : "var(--color-primary)"}
                strokeWidth={isActive("atria") ? "3.2" : "2"}
                fill="none"
                opacity={isActive("atria") ? "1" : "0.65"}
              >
                <path d="M 104 62 Q 112 92 138 106" />
                <path d="M 104 62 Q 134 72 138 106" />
                <path d="M 104 62 Q 160 54 206 66" />
              </g>

              {/* Bundle of His */}
              <line
                x1="138"
                y1="106"
                x2="152"
                y2="132"
                stroke={isActive("his") ? "var(--color-warning)" : "var(--color-primary)"}
                strokeWidth={isActive("his") ? "4" : "2.6"}
                strokeLinecap="round"
              />

              {/* Right Bundle Branch */}
              <path
                d="M 152 132 Q 136 162 126 184"
                fill="none"
                stroke={isActive("branches") ? "var(--color-warning)" : "var(--color-primary)"}
                strokeWidth={isActive("branches") ? "3.4" : "2.2"}
                strokeLinecap="round"
              />

              {/* Left Bundle Branch + Anterior/Posterior Fascicles */}
              <path
                d="M 152 132 Q 172 152 186 180 M 164 146 Q 194 142 214 146"
                fill="none"
                stroke={isActive("branches") ? "var(--color-warning)" : "var(--color-primary)"}
                strokeWidth={isActive("branches") ? "3.4" : "2.2"}
                strokeLinecap="round"
              />

              {/* Purkinje Fibers */}
              <g
                stroke={isActive("purkinje") ? "var(--color-warning)" : "var(--color-info)"}
                strokeWidth={isActive("purkinje") ? "2.8" : "1.8"}
                fill="none"
                strokeLinecap="round"
                opacity={isActive("purkinje") ? "1" : "0.7"}
              >
                <path d="M 126 184 Q 98 168 82 140" />
                <path d="M 126 184 Q 108 178 96 164" />
                <path d="M 186 180 Q 214 166 226 134" />
                <path d="M 214 146 Q 224 128 228 118" />
              </g>

              {/* SA Node */}
              <circle
                cx="104"
                cy="62"
                r={isActive("sa") ? 9 : 7}
                fill={isActive("sa") ? "var(--color-warning)" : "var(--color-primary)"}
                stroke="var(--color-surface)"
                strokeWidth="2"
                className="cursor-pointer"
                onClick={() => jumpToStage(STAGES[0])}
              />

              {/* AV Node */}
              <ellipse
                cx="138"
                cy="106"
                rx={isActive("av") ? 10 : 8}
                ry={isActive("av") ? 7 : 5.5}
                fill={isActive("av") ? "var(--color-warning)" : "var(--color-primary)"}
                stroke="var(--color-surface)"
                strokeWidth="2"
                className="cursor-pointer"
                onClick={() => jumpToStage(STAGES[2])}
              />

              {/* Travelling impulse highlight */}
              <circle
                ref={pulseCircleRef}
                cx="104"
                cy="62"
                r="6"
                fill="var(--color-warning)"
                fillOpacity="0.85"
                stroke="var(--color-surface)"
                strokeWidth="1.5"
                pointerEvents="none"
              />

              {/* Crisp labels */}
              <text x="64" y="54" fontSize="9.5" fontWeight="700" fill="var(--color-text-primary)">
                SA Node
              </text>
              <text x="190" y="54" fontSize="9" fontWeight="600" fill="var(--color-text-secondary)">
                LA
              </text>
              <text x="90" y="108" fontSize="9.5" fontWeight="700" fill="var(--color-text-primary)">
                AV Node
              </text>
              <text x="160" y="128" fontSize="9" fontWeight="600" fill="var(--color-text-secondary)">
                His
              </text>
              <text x="72" y="192" fontSize="8.5" fontWeight="600" fill="var(--color-text-secondary)">
                Purkinje
              </text>
              <text x="200" y="182" fontSize="8.5" fontWeight="600" fill="var(--color-text-secondary)">
                LBB / Fascicles
              </text>
            </svg>
          </div>

          {/* Synchronized Lead II ECG Strip */}
          <div className="border border-border bg-background p-3">
            <div className="mb-1.5 flex items-center justify-between text-[10px] font-semibold uppercase tracking-[0.06em] text-text-secondary">
              <span>Synchronized Lead II ECG</span>
              <span className="text-primary">{activeStage.ecgCorrelate}</span>
            </div>
            <svg viewBox="0 0 320 72" className="block h-auto w-full">
              <line
                x1="0"
                y1="46"
                x2="320"
                y2="46"
                stroke="var(--color-ecg-grid-major)"
                strokeDasharray="3 3"
              />
              <path
                d={ECG_PATH}
                fill="none"
                stroke="var(--color-primary)"
                strokeWidth="2.2"
                strokeLinejoin="round"
                strokeLinecap="round"
              />
              <g ref={ecgCursorRef}>
                <line
                  x1="0"
                  y1="4"
                  x2="0"
                  y2="68"
                  stroke="var(--color-warning)"
                  strokeWidth="1.5"
                />
                <circle cx="0" cy="46" r="3.5" fill="var(--color-warning)" />
              </g>
            </svg>
          </div>
        </div>

        {/* Right: Stage Selector + Clinical Inspector */}
        <div className="flex flex-col justify-between gap-4 lg:col-span-6">
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Jump to conduction stage">
            {STAGES.map((stage, idx) => {
              const active = stage.id === activeStageId;
              return (
                <button
                  key={stage.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => jumpToStage(stage)}
                  className={`min-h-[34px] border px-2.5 text-[11px] font-semibold transition-colors ${
                    active
                      ? "border-primary-bg bg-primary-bg text-text-on-primary"
                      : "border-border bg-background text-text-primary hover:border-primary hover:text-primary"
                  }`}
                >
                  {idx + 1}. {stage.shortLabel}
                </button>
              );
            })}
          </div>

          <div className="flex-1 space-y-4 border border-border bg-background p-5">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="brand">{activeStage.timing}</Badge>
                <Badge variant="neutral">{activeStage.intrinsicRate}</Badge>
              </div>
              <h3 className="mt-2.5 font-serif text-lg font-bold text-text-primary">
                {activeStage.label}
              </h3>
            </div>

            <p className="text-sm leading-relaxed text-text-secondary">
              {activeStage.summary}
            </p>

            <dl className="grid grid-cols-1 gap-3 border-t border-border pt-3 text-xs sm:grid-cols-2">
              <div>
                <dt className="font-semibold uppercase tracking-[0.05em] text-primary">
                  ECG Correlate
                </dt>
                <dd className="mt-1 text-text-primary">
                  {activeStage.ecgCorrelate}
                </dd>
              </div>
              <div>
                <dt className="font-semibold uppercase tracking-[0.05em] text-primary">
                  Related Pathologies
                </dt>
                <dd className="mt-1 text-text-primary">
                  {activeStage.pathology}
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </div>
    </section>
  );
}
