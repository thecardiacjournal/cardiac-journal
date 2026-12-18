"use client";

import { useEffect, useId, useRef, useState } from "react";
import {
  ANIMATION_MODULES,
  type AnimationModule,
  type AnimationVisualId,
} from "@/content/animations";
import { Badge } from "./Badge";
import {
  MaximizeIcon,
  MinimizeIcon,
  PauseIcon,
  PlayIcon,
  RotateCcwIcon,
} from "./Icons";

function AnimationStage({
  visualId,
  progress,
}: {
  visualId: AnimationVisualId;
  progress: number;
}) {
  if (visualId === "cardiac-cycle") {
    // 0-0.25 filling, 0.25-0.41 atrial kick, 0.41-0.56 isovolumetric contraction, 0.56-0.81 ejection, 0.81-1 relaxation
    const isSystole = progress >= 0.41 && progress < 0.81;
    const isEjection = progress >= 0.56 && progress < 0.81;
    const isFilling = progress < 0.41;
    const isAtrialKick = progress >= 0.25 && progress < 0.41;
    const lvScale = isEjection
      ? 1 - 0.14 * Math.sin(((progress - 0.56) / 0.25) * Math.PI)
      : isFilling
      ? 0.94 + 0.08 * (progress / 0.41)
      : 0.96;

    const ecgX = 60 + progress * 520;

    return (
      <svg
        viewBox="0 0 640 360"
        className="h-auto w-full bg-surface"
        role="img"
        aria-label="Cardiac cycle schematic animation"
      >
        <rect width="640" height="360" fill="var(--color-surface)" />
        {/* Labels */}
        <text x="28" y="34" fontSize="12" fontWeight="600" fill="var(--color-text-secondary)" fontFamily="Inter, system-ui, sans-serif">
          PHASE: {isFilling ? (isAtrialKick ? "ATRIAL SYSTOLE" : "VENTRICULAR FILLING") : isEjection ? "VENTRICULAR EJECTION" : isSystole ? "ISOVOLUMETRIC CONTRACTION (S1)" : "ISOVOLUMETRIC RELAXATION (S2)"}
        </text>

        {/* Left Heart Schematic */}
        <g transform="translate(110, 58)">
          {/* Aorta */}
          <rect x="115" y="10" width="52" height="58" fill={isEjection ? "var(--color-primary-tint)" : "var(--color-background)"} stroke="var(--color-text-primary)" strokeWidth="2" />
          <text x="128" y="43" fontSize="12" fontWeight="600" fill="var(--color-text-primary)" fontFamily="Inter, system-ui, sans-serif">Ao</text>
          {/* Aortic valve */}
          <line x1="115" y1="68" x2={isEjection ? 124 : 167} y2={isEjection ? 52 : 68} stroke="var(--color-primary)" strokeWidth="4" />

          {/* Left Atrium */}
          <rect x="30" y="38" width="76" height="56" fill={isAtrialKick ? "var(--color-primary-tint)" : "var(--color-surface)"} stroke="var(--color-text-primary)" strokeWidth="2" />
          <text x="56" y="71" fontSize="13" fontWeight="600" fill="var(--color-text-primary)" fontFamily="Inter, system-ui, sans-serif">LA</text>

          {/* Mitral valve */}
          <line x1="30" y1="94" x2={isFilling ? 48 : 106} y2={isFilling ? 116 : 94} stroke="var(--color-primary)" strokeWidth="4" />

          {/* Left Ventricle */}
          <g transform={`translate(105, 148) scale(${lvScale}) translate(-105, -148)`}>
            <rect x="30" y="96" width="138" height="106" fill={isSystole ? "var(--color-primary-tint)" : "var(--color-surface)"} stroke="var(--color-text-primary)" strokeWidth="3" />
            <text x="88" y="154" fontSize="16" fontWeight="700" fill="var(--color-text-primary)" fontFamily="Inter, system-ui, sans-serif">LV</text>
          </g>
        </g>

        {/* Valve State Panel */}
        <g transform="translate(360, 74)" fontFamily="Inter, system-ui, sans-serif">
          <rect x="0" y="0" width="248" height="126" fill="var(--color-background)" stroke="var(--color-border)" />
          <text x="16" y="28" fontSize="11" fontWeight="600" fill="var(--color-text-secondary)">VALVE &amp; SOUND STATUS</text>
          <text x="16" y="58" fontSize="14" fontWeight="600" fill="var(--color-text-primary)">
            Mitral valve: <tspan fill={isFilling ? "var(--color-success)" : "var(--color-primary)"}>{isFilling ? "OPEN" : "CLOSED"}</tspan>
          </text>
          <text x="16" y="84" fontSize="14" fontWeight="600" fill="var(--color-text-primary)">
            Aortic valve: <tspan fill={isEjection ? "var(--color-success)" : "var(--color-primary)"}>{isEjection ? "OPEN" : "CLOSED"}</tspan>
          </text>
          <text x="16" y="110" fontSize="12" fill="var(--color-text-secondary)">
            Heart sound cue: {progress >= 0.41 && progress < 0.56 ? "S1 (Lub — AV close)" : progress >= 0.81 ? "S2 (Dub — SL close)" : "Quiet"}
          </text>
        </g>

        {/* Synchronized ECG Strip */}
        <g transform="translate(0, 265)">
          <line x1="60" y1="45" x2="580" y2="45" stroke="var(--color-border)" strokeWidth="1" />
          <path
            d="M 60 45 L 185 45 Q 208 22 232 45 L 268 45 L 278 58 L 292 -4 L 306 62 L 318 45 L 430 45 Q 465 14 500 45 L 580 45"
            fill="none"
            stroke="var(--color-text-primary)"
            strokeWidth="2.2"
          />
          <line x1={ecgX} y1="-10" x2={ecgX} y2="75" stroke="var(--color-primary)" strokeWidth="2.5" />
          <text x="60" y="76" fontSize="10" fontWeight="600" fill="var(--color-text-secondary)" fontFamily="Inter, system-ui, sans-serif">
            P wave (atrial kick) · QRS (S1 / systole) · T wave (S2 / relaxation)
          </text>
        </g>
      </svg>
    );
  }

  if (visualId === "conduction-system") {
    const activeNode =
      progress < 0.2 ? 0 : progress < 0.4 ? 1 : progress < 0.6 ? 2 : progress < 0.8 ? 3 : 4;

    const col = (i: number) =>
      activeNode === i
        ? "var(--color-primary)"
        : activeNode > i
        ? "var(--color-text-primary)"
        : "var(--color-border)";

    return (
      <svg
        viewBox="0 0 640 360"
        className="h-auto w-full bg-surface"
        role="img"
        aria-label="Electrical conduction pathway animation"
      >
        <rect width="640" height="360" fill="var(--color-surface)" />
        {/* Stylized Heart Outline */}
        <path
          d="M 180 78 Q 140 165 180 250 Q 250 326 320 330 Q 395 326 460 250 Q 500 165 440 78 Q 370 50 320 82 Q 260 46 180 78 Z"
          fill="var(--color-background)"
          stroke="var(--color-text-primary)"
          strokeWidth="2"
        />

        {/* Internodal tracts */}
        <path d="M 225 112 Q 275 130 302 162" fill="none" stroke={col(1)} strokeWidth="4" />
        <path d="M 225 112 Q 335 88 395 118" fill="none" stroke={col(1)} strokeWidth="4" />

        {/* Bundle of His & Branches */}
        <line x1="302" y1="162" x2="318" y2="205" stroke={col(3)} strokeWidth="5" />
        <path d="M 318 205 L 258 282" fill="none" stroke={col(3)} strokeWidth="4" />
        <path d="M 318 205 L 382 282" fill="none" stroke={col(3)} strokeWidth="4" />

        {/* Purkinje Fibers */}
        <path d="M 258 282 L 204 240 M 258 282 L 222 285" fill="none" stroke={col(4)} strokeWidth="3.5" />
        <path d="M 382 282 L 436 240 M 382 282 L 418 285" fill="none" stroke={col(4)} strokeWidth="3.5" />

        {/* Nodes */}
        <circle cx="225" cy="112" r="14" fill={activeNode === 0 ? "var(--color-primary)" : "var(--color-surface)"} stroke="var(--color-text-primary)" strokeWidth="2" />
        <circle cx="302" cy="162" r="12" fill={activeNode === 2 ? "var(--color-primary)" : "var(--color-surface)"} stroke="var(--color-text-primary)" strokeWidth="2" />

        {/* Direct Labels */}
        <g fontSize="12" fontWeight="600" fontFamily="Inter, system-ui, sans-serif">
          <text x="68" y="116" fill={activeNode === 0 ? "var(--color-primary)" : "var(--color-text-primary)"}>1. SA Node (60–100/min)</text>
          <text x="415" y="116" fill={activeNode === 1 ? "var(--color-primary)" : "var(--color-text-primary)"}>2. Atrial Pathways</text>
          <text x="34" y="166" fill={activeNode === 2 ? "var(--color-primary)" : "var(--color-text-primary)"}>3. AV Node (PR Delay)</text>
          <text x="462" y="212" fill={activeNode === 3 ? "var(--color-primary)" : "var(--color-text-primary)"}>4. His &amp; Bundle Branches</text>
          <text x="448" y="274" fill={activeNode === 4 ? "var(--color-primary)" : "var(--color-text-primary)"}>5. Purkinje Fibers</text>
        </g>
      </svg>
    );
  }

  // coronary-circulation
  const step = progress < 0.25 ? 0 : progress < 0.5 ? 1 : progress < 0.75 ? 2 : 3;
  const vCol = (i: number) => (step === i ? "var(--color-primary)" : "var(--color-text-primary)");
  const vW = (i: number) => (step === i ? 6 : 3.5);

  return (
    <svg
      viewBox="0 0 640 360"
      className="h-auto w-full bg-surface"
      role="img"
      aria-label="Coronary artery perfusion schematic animation"
    >
      <rect width="640" height="360" fill="var(--color-surface)" />
      <path
        d="M 210 82 Q 160 175 215 268 Q 275 322 332 325 Q 400 322 448 250 Q 486 168 424 88 Z"
        fill="var(--color-background)"
        stroke="var(--color-border)"
        strokeWidth="2"
      />
      {/* Aortic root */}
      <rect x="292" y="24" width="56" height="62" fill={step === 0 ? "var(--color-primary-tint)" : "var(--color-surface)"} stroke={vCol(0)} strokeWidth={step === 0 ? 3 : 2} />
      <text x="303" y="60" fontSize="12" fontWeight="600" fill="var(--color-text-primary)" fontFamily="Inter, system-ui, sans-serif">Aorta</text>

      {/* Left main + LAD */}
      <path d="M 348 76 L 378 96 L 355 292" fill="none" stroke={vCol(1)} strokeWidth={vW(1)} />
      {/* LCx */}
      <path d="M 378 96 Q 436 128 456 205" fill="none" stroke={vCol(2)} strokeWidth={vW(2)} />
      {/* RCA */}
      <path d="M 292 76 Q 230 105 214 198 Q 212 248 256 286" fill="none" stroke={vCol(3)} strokeWidth={vW(3)} />

      <g fontSize="12" fontWeight="600" fontFamily="Inter, system-ui, sans-serif">
        <text x="48" y="138" fill={step === 3 ? "var(--color-primary)" : "var(--color-text-primary)"}>RCA (II, III, aVF)</text>
        <text x="48" y="158" fontSize="11" fontWeight="400" fill="var(--color-text-secondary)">Inferior wall, RV, SA/AV nodes</text>

        <text x="476" y="128" fill={step === 2 ? "var(--color-primary)" : "var(--color-text-primary)"}>LCx (I, aVL, V5–V6)</text>
        <text x="476" y="148" fontSize="11" fontWeight="400" fill="var(--color-text-secondary)">Lateral LV wall</text>

        <text x="380" y="294" fill={step === 1 ? "var(--color-primary)" : "var(--color-text-primary)"}>LAD (V1–V4)</text>
        <text x="380" y="314" fontSize="11" fontWeight="400" fill="var(--color-text-secondary)">Anterior wall &amp; septum</text>
      </g>
    </svg>
  );
}

export function AnimationLabClient() {
  const scrubId = useId();
  const speedId = useId();
  const [activeModule, setActiveModule] = useState<AnimationModule>(
    ANIMATION_MODULES[0]
  );
  const [playing, setPlaying] = useState(false); // Never autoplay
  const [progress, setProgress] = useState(0); // 0 to 1
  const [speed, setSpeed] = useState(1);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const playerContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!playing) return;
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReduced) {
      return;
    }

    let frameId = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      const dt = (now - lastTime) / 1000;
      lastTime = now;
      setProgress((prev) => {
        const next = prev + (dt * speed) / activeModule.durationSeconds;
        if (next >= 1) return 0;
        return next;
      });
      frameId = window.requestAnimationFrame(tick);
    };

    frameId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(frameId);
  }, [playing, speed, activeModule.durationSeconds]);

  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener("fullscreenchange", onFsChange);
    return () => document.removeEventListener("fullscreenchange", onFsChange);
  }, []);

  const toggleFullscreen = async () => {
    if (!playerContainerRef.current) return;
    if (document.fullscreenElement) {
      await document.exitFullscreen();
    } else {
      await playerContainerRef.current.requestFullscreen();
    }
  };

  const selectModule = (mod: AnimationModule) => {
    setActiveModule(mod);
    setPlaying(false);
    setProgress(0);
  };

  const activeStepIndex = activeModule.steps.findIndex(
    (s) => progress >= s.progressStart && progress <= s.progressEnd
  );
  const currentStepIdx = activeStepIndex === -1 ? 0 : activeStepIndex;

  return (
    <div className="space-y-10">
      {/* Module picker cards */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {ANIMATION_MODULES.map((mod) => {
          const isCurrent = mod.slug === activeModule.slug;
          return (
            <button
              key={mod.slug}
              type="button"
              onClick={() => selectModule(mod)}
              aria-pressed={isCurrent}
              className={`flex flex-col items-start border p-5 text-left transition-colors duration-150 ease-out ${
                isCurrent
                  ? "border-2 border-primary bg-primary-tint"
                  : "border-border bg-surface hover:border-primary"
              }`}
            >
              <Badge variant={isCurrent ? "brand" : "neutral"}>
                {mod.category}
              </Badge>
              <span className="mt-3 font-serif text-lg font-bold leading-snug text-text-primary">
                {mod.title}
              </span>
              <span className="mt-2 text-xs text-text-secondary">
                {mod.steps.length} steps · {mod.durationSeconds} s loop (manual play)
              </span>
            </button>
          );
        })}
      </div>

      {/* Player + transcript */}
      <div
        ref={playerContainerRef}
        className="grid grid-cols-1 gap-6 border border-border bg-background p-4 md:p-6 lg:grid-cols-12"
      >
        <div className="lg:col-span-8">
          <div className="border border-border bg-surface p-2">
            <AnimationStage
              visualId={activeModule.visualId}
              progress={progress}
            />
          </div>

          {/* Controls bar */}
          <div className="mt-3 flex flex-wrap items-center gap-3 border border-border bg-surface p-3">
            <button
              type="button"
              onClick={() => setPlaying((p) => !p)}
              aria-label={playing ? "Pause animation" : "Play animation"}
              className="inline-flex h-11 items-center gap-2 border-2 border-primary-bg bg-primary-bg px-4 text-sm font-semibold text-text-on-primary transition-colors duration-150 ease-out hover:border-primary-bg-hover hover:bg-primary-bg-hover"
            >
              {playing ? (
                <>
                  <PauseIcon width={16} height={16} />
                  <span>Pause</span>
                </>
              ) : (
                <>
                  <PlayIcon width={16} height={16} />
                  <span>Play</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                setPlaying(false);
                setProgress(0);
              }}
              aria-label="Reset animation"
              className="inline-flex h-11 w-11 items-center justify-center border border-border bg-surface text-text-primary hover:border-primary hover:text-primary"
            >
              <RotateCcwIcon width={16} height={16} />
            </button>

            <div className="min-w-[140px] flex-1">
              <label htmlFor={scrubId} className="sr-only">
                Animation timeline
              </label>
              <input
                id={scrubId}
                type="range"
                min={0}
                max={100}
                value={Math.round(progress * 100)}
                onChange={(e) => {
                  setPlaying(false);
                  setProgress(Number(e.target.value) / 100);
                }}
                className="w-full accent-[var(--color-primary-bg)]"
              />
            </div>

            <div className="flex items-center gap-2">
              <label htmlFor={speedId} className="text-xs font-semibold text-text-secondary">
                Speed
              </label>
              <select
                id={speedId}
                value={speed}
                onChange={(e) => setSpeed(Number(e.target.value))}
                className="h-11 border border-border bg-surface px-2 text-sm text-text-primary"
              >
                <option value={0.5}>0.5×</option>
                <option value={1}>1×</option>
                <option value={1.5}>1.5×</option>
                <option value={2}>2×</option>
              </select>
            </div>

            <button
              type="button"
              onClick={toggleFullscreen}
              aria-label={isFullscreen ? "Exit fullscreen" : "Enter fullscreen"}
              className="inline-flex h-11 w-11 items-center justify-center border border-border bg-surface text-text-primary hover:border-primary hover:text-primary"
            >
              {isFullscreen ? (
                <MinimizeIcon width={16} height={16} />
              ) : (
                <MaximizeIcon width={16} height={16} />
              )}
            </button>
          </div>

          <p className="mt-2 text-xs text-text-secondary">
            {activeModule.attribution} · Last reviewed {activeModule.lastReviewed} · Silent animation, no autoplay.
          </p>
        </div>

        {/* Step list / Transcript */}
        <aside className="border border-border bg-surface p-5 lg:col-span-4">
          <p className="overline-label text-primary">Step-by-step transcript</p>
          <h2 className="mt-2 text-lg">{activeModule.title}</h2>
          <ol className="mt-4 space-y-2">
            {activeModule.steps.map((step, idx) => {
              const active = idx === currentStepIdx;
              return (
                <li key={step.title}>
                  <button
                    type="button"
                    onClick={() => {
                      setPlaying(false);
                      setProgress(step.progressStart + 0.01);
                    }}
                    className={`w-full border-l-2 p-3 text-left transition-colors duration-150 ease-out ${
                      active
                        ? "border-primary bg-primary-tint"
                        : "border-border bg-background hover:border-text-primary"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 text-xs font-semibold">
                      <span className={active ? "text-primary" : "text-text-primary"}>
                        {idx + 1}. {step.title}
                      </span>
                      <span className="tabular-nums text-text-secondary">
                        {step.timeRange}
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-text-secondary">
                      {step.description}
                    </p>
                  </button>
                </li>
              );
            })}
          </ol>
        </aside>
      </div>
    </div>
  );
}
