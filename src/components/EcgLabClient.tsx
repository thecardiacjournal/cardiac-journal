"use client";

import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { Badge } from "@/components/Badge";
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  PauseIcon,
  PlayIcon,
  SearchIcon,
} from "@/components/Icons";
import {
  ECG_LAB_CATEGORIES,
  ECG_LAB_PATTERNS,
  type EcgLabCategory,
  type EcgLabId,
  type EcgLabPattern,
} from "@/lib/ecg-lab-data";
import { sampleEcgLabWaveform } from "@/lib/ecg-lab-waveforms";

function getMonitorPalette(theme: string | undefined) {
  if (theme === "light") {
    return {
      bg: "#FFFFFF",
      minor: "rgba(163, 15, 45, 0.08)",
      major: "rgba(163, 15, 45, 0.18)",
      ecg: "#A30F2D",
      ecgGlow: "rgba(163, 15, 45, 0.25)",
      pleth: "#1F4E79",
      plethGlow: "rgba(31, 78, 121, 0.22)",
      dot: "#A30F2D",
      label: "#4A4A4A",
    };
  }
  if (theme === "crimson") {
    return {
      bg: "#130508",
      minor: "rgba(251, 113, 133, 0.08)",
      major: "rgba(251, 113, 133, 0.2)",
      ecg: "#FB7185",
      ecgGlow: "rgba(251, 113, 133, 0.44)",
      pleth: "#38BDF8",
      plethGlow: "rgba(56, 189, 248, 0.34)",
      dot: "#FFF1F2",
      label: "#E2B9BF",
    };
  }
  return {
    bg: "#0A0F18",
    minor: "rgba(225, 29, 72, 0.08)",
    major: "rgba(225, 29, 72, 0.18)",
    ecg: "#FB7185",
    ecgGlow: "rgba(251, 113, 133, 0.4)",
    pleth: "#38BDF8",
    plethGlow: "rgba(56, 189, 248, 0.3)",
    dot: "#FFFFFF",
    label: "#94A3B8",
  };
}

function difficultyVariant(d: EcgLabPattern["difficulty"]) {
  if (d === "Core") return "success" as const;
  if (d === "Intermediate") return "warning" as const;
  return "brand" as const;
}

export function EcgLabClient() {
  const searchId = useId();
  const monitorSectionRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pulseBoxRef = useRef<HTMLSpanElement>(null);

  const [activeId, setActiveId] = useState<EcgLabId>("lvh");
  const [categoryFilter, setCategoryFilter] = useState<"All" | EcgLabCategory>("All");
  const [query, setQuery] = useState("");
  const [playing, setPlaying] = useState(true);
  const [speedMm, setSpeedMm] = useState<25 | 50>(25);
  const [gainMm, setGainMm] = useState<5 | 10 | 20>(10);
  const [showPleth, setShowPleth] = useState(true);
  const [blindMode, setBlindMode] = useState(false);
  const [blindRevealed, setBlindRevealed] = useState(false);
  const [caliperMode, setCaliperMode] = useState(false);
  const [caliperPins, setCaliperPins] = useState<[number | null, number | null]>([
    null,
    null,
  ]);

  // Refs synced to RAF loop (zero React re-renders per frame)
  const activePatternRef = useRef<EcgLabPattern>(
    ECG_LAB_PATTERNS.find((p) => p.id === "lvh") ?? ECG_LAB_PATTERNS[0]
  );
  const playingRef = useRef(true);
  const speedRef = useRef<25 | 50>(25);
  const gainRef = useRef<5 | 10 | 20>(10);
  const plethRef = useRef(true);
  const resetBufRef = useRef<(() => void) | null>(null);

  const activePattern = useMemo(
    () => ECG_LAB_PATTERNS.find((p) => p.id === activeId) ?? ECG_LAB_PATTERNS[0],
    [activeId]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ECG_LAB_PATTERNS.filter((p) => {
      const matchesCat = categoryFilter === "All" || p.category === categoryFilter;
      const matchesQuery =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.shortName.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.clue.toLowerCase().includes(q) ||
        p.lead.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }, [categoryFilter, query]);

  const activeIdx = useMemo(
    () => ECG_LAB_PATTERNS.findIndex((p) => p.id === activeId),
    [activeId]
  );

  const selectPattern = useCallback((id: EcgLabId, scrollToMonitor = false) => {
    setActiveId(id);
    setBlindRevealed(false);
    setCaliperPins([null, null]);
    const next = ECG_LAB_PATTERNS.find((p) => p.id === id);
    if (next) {
      activePatternRef.current = next;
      resetBufRef.current?.();
    }
    if (scrollToMonitor && monitorSectionRef.current) {
      monitorSectionRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, []);

  const stepPattern = useCallback(
    (delta: number) => {
      const nextIdx =
        (activeIdx + delta + ECG_LAB_PATTERNS.length) % ECG_LAB_PATTERNS.length;
      selectPattern(ECG_LAB_PATTERNS[nextIdx].id, false);
    },
    [activeIdx, selectPattern]
  );

  useEffect(() => {
    playingRef.current = playing;
  }, [playing]);

  useEffect(() => {
    speedRef.current = speedMm;
    resetBufRef.current?.();
  }, [speedMm]);

  useEffect(() => {
    gainRef.current = gainMm;
  }, [gainMm]);

  useEffect(() => {
    plethRef.current = showPleth;
    resetBufRef.current?.();
  }, [showPleth]);

  // Live 60 fps offscreen-grid-cached <canvas> monitor
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const paletteRef = {
      current: getMonitorPalette(document.documentElement.dataset.theme),
    };

    let width = 0;
    let height = 0;
    let dpr = 1;
    let ecgBuf = new Float32Array(0);
    let plethBuf = new Float32Array(0);
    let headX = 0;
    let simTime = 0;
    let lastNow = performance.now();
    let rafId = 0;
    let inView = true;
    let pageVisible = !document.hidden;

    const gridCanvas = document.createElement("canvas");
    const gridCtx = gridCanvas.getContext("2d");

    const buildGridCache = () => {
      if (!gridCtx || width === 0 || height === 0) return;
      const pal = paletteRef.current;
      gridCanvas.width = Math.round(width * dpr);
      gridCanvas.height = Math.round(height * dpr);
      gridCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

      gridCtx.fillStyle = pal.bg;
      gridCtx.fillRect(0, 0, width, height);

      const minor = 12;
      const major = minor * 5;

      gridCtx.lineWidth = 1;
      gridCtx.strokeStyle = pal.minor;
      gridCtx.beginPath();
      for (let x = 0; x < width; x += minor) {
        gridCtx.moveTo(x + 0.5, 0);
        gridCtx.lineTo(x + 0.5, height);
      }
      for (let y = 0; y < height; y += minor) {
        gridCtx.moveTo(0, y + 0.5);
        gridCtx.lineTo(width, y + 0.5);
      }
      gridCtx.stroke();

      gridCtx.strokeStyle = pal.major;
      gridCtx.beginPath();
      for (let x = 0; x < width; x += major) {
        gridCtx.moveTo(x + 0.5, 0);
        gridCtx.lineTo(x + 0.5, height);
      }
      for (let y = 0; y < height; y += major) {
        gridCtx.moveTo(0, y + 0.5);
        gridCtx.lineTo(width, y + 0.5);
      }
      gridCtx.stroke();

      gridCtx.font = "600 10px Inter, system-ui, sans-serif";
      gridCtx.fillStyle = pal.label;
      gridCtx.fillText(activePatternRef.current.lead, 12, 20);
      if (plethRef.current) {
        gridCtx.fillStyle = pal.pleth;
        gridCtx.fillText("PLETH", 12, Math.round(height * 0.72));
      }
    };

    const fillBuffers = () => {
      if (width === 0) return;
      const windowSec = speedRef.current === 50 ? 2.1 : 4.2;
      for (let x = 0; x < width; x++) {
        const t = (x / width) * windowSec;
        const sample = sampleEcgLabWaveform(activePatternRef.current.id, t);
        ecgBuf[x] = sample.ecg;
        plethBuf[x] = sample.pleth;
      }
      headX = Math.floor(width * 0.78);
      simTime = (headX / width) * windowSec;
      buildGridCache();
    };

    resetBufRef.current = fillBuffers;

    const themeObserver = new MutationObserver(() => {
      paletteRef.current = getMonitorPalette(
        document.documentElement.dataset.theme
      );
      buildGridCache();
    });
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });

    const initSize = () => {
      const rect = canvas.getBoundingClientRect();
      const nextW = Math.max(260, Math.round(rect.width));
      const nextH = Math.max(200, Math.round(rect.height));
      if (nextW === width && nextH === height) return;
      width = nextW;
      height = nextH;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ecgBuf = new Float32Array(width);
      plethBuf = new Float32Array(width);
      fillBuffers();
    };

    initSize();
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(initSize) : null;
    ro?.observe(canvas);
    window.addEventListener("resize", initSize);

    const drawTrace = (
      buf: Float32Array,
      baseY: number,
      ampPx: number,
      stroke: string,
      glow: string,
      lineW: number,
      gapPx: number
    ) => {
      const gapStart = headX;
      const gapEnd = headX + gapPx;

      const drawSeg = (start: number, end: number) => {
        if (end - start < 2) return;
        ctx.beginPath();
        for (let x = start; x < end; x++) {
          const y = baseY - buf[x] * ampPx;
          if (x === start) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      };

      ctx.lineJoin = "round";
      ctx.lineCap = "round";

      ctx.strokeStyle = glow;
      ctx.lineWidth = lineW + 3;
      drawSeg(0, Math.min(width, gapStart));
      if (gapEnd < width) drawSeg(gapEnd, width);

      ctx.strokeStyle = stroke;
      ctx.lineWidth = lineW;
      drawSeg(0, Math.min(width, gapStart));
      if (gapEnd < width) drawSeg(gapEnd, width);
    };

    const renderFrame = (now: number) => {
      rafId = window.requestAnimationFrame(renderFrame);
      if (!inView || !pageVisible) {
        lastNow = now;
        return;
      }
      const dt = Math.min(0.05, (now - lastNow) / 1000);
      lastNow = now;
      if (width === 0 || height === 0) return;

      const windowSec = speedRef.current === 50 ? 2.1 : 4.2;
      const pxPerSec = width / windowSec;
      let isBeat = false;

      if (playingRef.current) {
        const steps = Math.max(1, Math.round(dt * pxPerSec));
        const dtStep = dt / steps;
        for (let s = 0; s < steps; s++) {
          simTime += dtStep;
          headX = (headX + 1) % width;
          const sample = sampleEcgLabWaveform(
            activePatternRef.current.id,
            simTime
          );
          ecgBuf[headX] = sample.ecg;
          plethBuf[headX] = sample.pleth;
          if (sample.isRPeak) isBeat = true;
        }
      }

      if (pulseBoxRef.current) {
        pulseBoxRef.current.style.transform = isBeat ? "scale(1.38)" : "scale(1)";
        pulseBoxRef.current.style.opacity = isBeat ? "1" : "0.75";
      }

      const pal = paletteRef.current;
      ctx.drawImage(gridCanvas, 0, 0, width, height);

      const hasPleth = plethRef.current;
      const gainFactor = gainRef.current / 10;
      const ecgBaseY = hasPleth ? height * 0.45 : height * 0.56;
      const ecgAmp = (hasPleth ? height * 0.27 : height * 0.34) * gainFactor;
      const gapPx = Math.max(18, Math.round(width * 0.04));

      drawTrace(ecgBuf, ecgBaseY, ecgAmp, pal.ecg, pal.ecgGlow, 2.2, gapPx);

      const curEcgY = ecgBaseY - ecgBuf[headX] * ecgAmp;
      ctx.fillStyle = pal.ecgGlow;
      ctx.beginPath();
      ctx.arc(headX, curEcgY, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = pal.dot;
      ctx.beginPath();
      ctx.arc(headX, curEcgY, 2.8, 0, Math.PI * 2);
      ctx.fill();

      if (hasPleth) {
        const plethBaseY = height * 0.88;
        const plethAmp = height * 0.16;
        drawTrace(
          plethBuf,
          plethBaseY,
          plethAmp,
          pal.pleth,
          pal.plethGlow,
          1.8,
          gapPx
        );
        const curPlethY = plethBaseY - plethBuf[headX] * plethAmp;
        ctx.fillStyle = pal.plethGlow;
        ctx.beginPath();
        ctx.arc(headX, curPlethY, 5.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = pal.pleth;
        ctx.beginPath();
        ctx.arc(headX, curPlethY, 2.3, 0, Math.PI * 2);
        ctx.fill();
      }
    };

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
            { threshold: 0.01 }
          )
        : null;
    io?.observe(canvas);

    rafId = window.requestAnimationFrame(renderFrame);

    return () => {
      resetBufRef.current = null;
      window.cancelAnimationFrame(rafId);
      ro?.disconnect();
      window.removeEventListener("resize", initSize);
      io?.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      themeObserver.disconnect();
    };
  }, []);

  const hideAnswer = blindMode && !blindRevealed;
  const windowSec = speedMm === 50 ? 2.1 : 4.2;
  const pinA = caliperPins[0];
  const pinB = caliperPins[1];
  const hasBothPins = pinA !== null && pinB !== null;
  const leftPin = hasBothPins ? Math.min(pinA, pinB) : null;
  const rightPin = hasBothPins ? Math.max(pinA, pinB) : null;
  const caliperMs = hasBothPins ? Math.round(Math.abs(pinB - pinA) * windowSec * 1000) : 0;
  const caliperBoxes = caliperMs / 40;
  const caliperBpm =
    caliperMs >= 200 && caliperMs <= 3000 ? Math.round(60000 / caliperMs) : null;

  const handleCanvasClick = (event: React.MouseEvent<HTMLCanvasElement>) => {
    if (!caliperMode) return;
    const rect = event.currentTarget.getBoundingClientRect();
    if (rect.width <= 0) return;
    const ratio = Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width));
    setCaliperPins(([a, b]) => {
      if (a === null || (a !== null && b !== null)) return [ratio, null];
      return [a, ratio];
    });
  };

  return (
    <div
      className="space-y-10"
      onKeyDown={(e) => {
        if (
          e.target instanceof HTMLInputElement ||
          e.target instanceof HTMLTextAreaElement
        ) {
          return;
        }
        if (e.key === " ") {
          e.preventDefault();
          setPlaying((p) => !p);
        } else if (e.key === "ArrowRight") {
          stepPattern(1);
        } else if (e.key === "ArrowLeft") {
          stepPattern(-1);
        }
      }}
      tabIndex={0}
    >
      {/* Live Monitor + Criteria Panel */}
      <div
        ref={monitorSectionRef}
        className="scroll-mt-24 grid grid-cols-1 gap-6 lg:grid-cols-12"
      >
        {/* Left: Live Monitor */}
        <section className="overflow-hidden border border-border bg-surface lg:col-span-8">
          {/* Header bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-background px-4 py-3">
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-[0.06em] text-text-secondary">
              <span
                aria-hidden="true"
                className={`inline-block h-2 w-2 bg-primary ${playing ? "live-dot" : "opacity-40"}`}
              />
              <span>
                {playing ? "Live" : "Paused"} · {activePattern.lead} · {speedMm} mm/s · {gainMm} mm/mV
              </span>
            </div>

            <div className="flex items-center gap-3">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold tabular-nums text-primary">
                <span
                  ref={pulseBoxRef}
                  aria-hidden="true"
                  className="inline-block h-2.5 w-2.5 bg-primary transition-transform duration-100"
                />
                <span>{activePattern.hr} bpm</span>
              </span>
              {showPleth && (
                <span className="text-xs font-bold tabular-nums text-info">
                  SpO₂ {activePattern.spo2}%
                </span>
              )}
              <button
                type="button"
                onClick={() => setPlaying((p) => !p)}
                aria-label={playing ? "Pause monitor" : "Play monitor"}
                className="inline-flex h-8 w-8 items-center justify-center border border-border bg-surface text-text-primary transition-colors hover:border-primary hover:text-primary"
              >
                {playing ? (
                  <PauseIcon width={13} height={13} />
                ) : (
                  <PlayIcon width={13} height={13} />
                )}
              </button>
            </div>
          </div>

          {/* Canvas Monitor */}
          <div className="relative h-[250px] w-full sm:h-[300px] lg:h-[340px]">
            <canvas
              ref={canvasRef}
              onClick={handleCanvasClick}
              aria-label={`Live ECG Lab monitor showing ${hideAnswer ? "mystery rhythm" : activePattern.name}`}
              className={`block h-full w-full ${caliperMode ? "cursor-crosshair" : ""}`}
            />

            {caliperMode && (
              <div className="pointer-events-none absolute inset-0">
                {pinA !== null && (
                  <div
                    className="absolute inset-y-0 w-px bg-warning"
                    style={{ left: `${pinA * 100}%` }}
                  >
                    <span className="absolute left-1 top-2 bg-warning px-1 text-[10px] font-bold text-background">
                      A
                    </span>
                  </div>
                )}
                {pinB !== null && (
                  <div
                    className="absolute inset-y-0 w-px bg-warning"
                    style={{ left: `${pinB * 100}%` }}
                  >
                    <span className="absolute left-1 top-2 bg-warning px-1 text-[10px] font-bold text-background">
                      B
                    </span>
                  </div>
                )}
                {leftPin !== null && rightPin !== null && (
                  <div
                    className="absolute inset-y-0 border-x border-warning/70 bg-warning/15"
                    style={{
                      left: `${leftPin * 100}%`,
                      width: `${(rightPin - leftPin) * 100}%`,
                    }}
                  />
                )}
                <div className="absolute bottom-2 right-2 flex flex-wrap items-center gap-2 border border-warning bg-surface/95 px-2.5 py-1 text-[11px] font-semibold tabular-nums text-text-primary">
                  {hasBothPins ? (
                    <>
                      <span>Δt: {caliperMs} ms</span>
                      <span className="text-text-secondary">
                        ({caliperBoxes.toFixed(1)} sm box)
                      </span>
                      {caliperBpm !== null && (
                        <span className="text-primary">≈ {caliperBpm} bpm</span>
                      )}
                    </>
                  ) : (
                    <span>
                      {pinA === null
                        ? "Click waveform to place caliper A"
                        : "Click waveform to place caliper B"}
                    </span>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Controls strip */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border bg-background px-4 py-3">
            <div className="flex flex-wrap items-center gap-2">
              <div className="flex border border-border bg-surface">
                {([25, 50] as const).map((s) => (
                  <button
                    key={s}
                    type="button"
                    aria-pressed={speedMm === s}
                    onClick={() => {
                      setSpeedMm(s);
                      setCaliperPins([null, null]);
                    }}
                    className={`min-h-[34px] px-2.5 text-[11px] font-semibold transition-colors ${
                      speedMm === s
                        ? "bg-primary-bg text-text-on-primary"
                        : "text-text-secondary hover:text-text-primary"
                    }`}
                  >
                    {s} mm/s
                  </button>
                ))}
              </div>

              <div className="flex border border-border bg-surface">
                {([5, 10, 20] as const).map((g) => (
                  <button
                    key={g}
                    type="button"
                    aria-pressed={gainMm === g}
                    onClick={() => setGainMm(g)}
                    className={`min-h-[34px] px-2.5 text-[11px] font-semibold transition-colors ${
                      gainMm === g
                        ? "bg-primary-bg text-text-on-primary"
                        : "text-text-secondary hover:text-text-primary"
                    }`}
                  >
                    {g} mm/mV
                  </button>
                ))}
              </div>

              <button
                type="button"
                aria-pressed={showPleth}
                onClick={() => setShowPleth((p) => !p)}
                className={`min-h-[34px] border px-2.5 text-[11px] font-semibold transition-colors ${
                  showPleth
                    ? "border-primary bg-primary-tint text-primary"
                    : "border-border bg-surface text-text-secondary hover:text-text-primary"
                }`}
              >
                SpO₂
              </button>

              <button
                type="button"
                aria-pressed={caliperMode}
                onClick={() => {
                  setCaliperMode((prev) => {
                    const next = !prev;
                    if (next) setPlaying(false);
                    setCaliperPins([null, null]);
                    return next;
                  });
                }}
                className={`min-h-[34px] border px-2.5 text-[11px] font-semibold transition-colors ${
                  caliperMode
                    ? "border-warning bg-warning-tint text-warning"
                    : "border-border bg-surface text-text-primary hover:border-primary hover:text-primary"
                }`}
              >
                {caliperMode ? "Calipers: ON" : "Calipers"}
              </button>

              <button
                type="button"
                aria-pressed={blindMode}
                onClick={() => {
                  setBlindMode((b) => !b);
                  setBlindRevealed(false);
                }}
                className={`min-h-[34px] border px-2.5 text-[11px] font-semibold transition-colors ${
                  blindMode
                    ? "border-primary-bg bg-primary-bg text-text-on-primary"
                    : "border-border bg-surface text-text-primary hover:border-primary hover:text-primary"
                }`}
              >
                {blindMode ? "Quiz mode: ON" : "Quiz mode"}
              </button>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => stepPattern(-1)}
                aria-label="Previous ECG pattern"
                className="inline-flex min-h-[34px] items-center gap-1 border border-border bg-surface px-2.5 text-[11px] font-semibold text-text-primary hover:border-primary hover:text-primary"
              >
                <ArrowLeftIcon width={13} height={13} />
                <span>Prev</span>
              </button>
              <span className="px-1 text-[11px] tabular-nums text-text-secondary">
                {activeIdx + 1} / {ECG_LAB_PATTERNS.length}
              </span>
              <button
                type="button"
                onClick={() => stepPattern(1)}
                aria-label="Next ECG pattern"
                className="inline-flex min-h-[34px] items-center gap-1 border border-border bg-surface px-2.5 text-[11px] font-semibold text-text-primary hover:border-primary hover:text-primary"
              >
                <span>Next</span>
                <ArrowRightIcon width={13} height={13} />
              </button>
            </div>
          </div>
        </section>

        {/* Right: Diagnostic Criteria Card */}
        <aside className="flex flex-col border border-border bg-surface p-5 lg:col-span-4">
          {hideAnswer ? (
            <div className="flex h-full flex-col justify-between gap-4">
              <div>
                <Badge variant="warning" uppercase>
                  Quiz mode active
                </Badge>
                <h2 className="mt-3 font-serif text-xl font-bold text-text-primary">
                  Identify this rhythm
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-text-secondary">
                  Evaluate rate, rhythm, P waves, PR interval, QRS width, and
                  ST–T morphology on the live monitor — use{" "}
                  <strong>50 mm/s</strong> or <strong>20 mm/mV</strong> if you
                  want to zoom in on fine deflections.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setBlindRevealed(true)}
                className="min-h-[44px] w-full border-2 border-primary bg-primary-bg px-4 text-xs font-semibold uppercase tracking-[0.06em] text-text-on-primary hover:bg-primary-hover"
              >
                Reveal diagnosis
              </button>
            </div>
          ) : (
            <div className="answer-panel-reveal space-y-4">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="brand">{activePattern.category}</Badge>
                  <Badge variant={difficultyVariant(activePattern.difficulty)}>
                    {activePattern.difficulty}
                  </Badge>
                </div>
                <h2 className="mt-2.5 font-serif text-xl font-bold leading-snug text-text-primary">
                  {activePattern.name}
                </h2>
                <p className="mt-1.5 text-xs leading-relaxed text-text-secondary">
                  {activePattern.clue}
                </p>
              </div>

              <dl className="grid grid-cols-2 gap-x-3 gap-y-2 border-y border-border py-3 text-xs">
                <div>
                  <dt className="font-semibold uppercase tracking-[0.05em] text-text-secondary">
                    Rhythm
                  </dt>
                  <dd className="mt-0.5 text-text-primary">{activePattern.rhythm}</dd>
                </div>
                <div>
                  <dt className="font-semibold uppercase tracking-[0.05em] text-text-secondary">
                    PR interval
                  </dt>
                  <dd className="mt-0.5 tabular-nums text-text-primary">
                    {activePattern.prInterval}
                  </dd>
                </div>
                <div>
                  <dt className="font-semibold uppercase tracking-[0.05em] text-text-secondary">
                    QRS
                  </dt>
                  <dd className="mt-0.5 tabular-nums text-text-primary">
                    {activePattern.qrsDuration}
                  </dd>
                </div>
                <div>
                  <dt className="font-semibold uppercase tracking-[0.05em] text-text-secondary">
                    ST–T
                  </dt>
                  <dd className="mt-0.5 text-text-primary">{activePattern.stT}</dd>
                </div>
                <div className="col-span-2">
                  <dt className="font-semibold uppercase tracking-[0.05em] text-text-secondary">
                    P wave
                  </dt>
                  <dd className="mt-0.5 text-text-primary">{activePattern.pWave}</dd>
                </div>
              </dl>

              <div>
                <h3 className="font-sans text-xs font-semibold uppercase tracking-[0.06em] text-primary">
                  Key diagnostic criteria
                </h3>
                <ul className="mt-2 list-disc space-y-1.5 pl-4 text-xs leading-relaxed text-text-primary">
                  {activePattern.criteria.map((c) => (
                    <li key={c}>{c}</li>
                  ))}
                </ul>
              </div>

              <div className="border-l-4 border-l-primary bg-background p-3 text-xs leading-relaxed text-text-secondary">
                <strong className="text-text-primary">Clinical pearl:</strong>{" "}
                {activePattern.pearl}
              </div>
            </div>
          )}
        </aside>
      </div>

      {/* Complete Searchable & Filterable ECG Library */}
      <section className="space-y-5 border-t border-border pt-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="overline-label text-primary">Interactive catalog</p>
            <h2 className="mt-1">
              All ECG patterns ({ECG_LAB_PATTERNS.length})
            </h2>
          </div>

          <div className="relative w-full max-w-xs">
            <label htmlFor={searchId} className="sr-only">
              Search ECG patterns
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
              placeholder="Search LVH, LAE, RBBB, WPW, AFib…"
              className="h-11 w-full border border-border bg-surface pl-9 pr-3 text-sm text-text-primary placeholder:text-text-secondary/70 hover:border-text-secondary focus:border-border-strong"
            />
          </div>
        </div>

        {/* Category Filter Pills */}
        <div
          className="flex flex-wrap gap-2"
          role="group"
          aria-label="Filter ECG patterns by category"
        >
          {(["All", ...ECG_LAB_CATEGORIES] as const).map((cat) => {
            const count =
              cat === "All"
                ? ECG_LAB_PATTERNS.length
                : ECG_LAB_PATTERNS.filter((p) => p.category === cat).length;
            const active = categoryFilter === cat;
            return (
              <button
                key={cat}
                type="button"
                aria-pressed={active}
                onClick={() => setCategoryFilter(cat)}
                className={`min-h-[38px] border px-3 text-xs font-semibold transition-colors ${
                  active
                    ? "border-primary-bg bg-primary-bg text-text-on-primary"
                    : "border-border bg-surface text-text-primary hover:border-primary hover:text-primary"
                }`}
              >
                {cat} ({count})
              </button>
            );
          })}
        </div>

        {/* Selector Grid */}
        {filtered.length === 0 ? (
          <div className="border border-border bg-surface p-6 text-sm text-text-secondary">
            No ECG patterns match your search.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filtered.map((pattern) => {
              const isActive = pattern.id === activeId;
              return (
                <button
                  key={pattern.id}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => selectPattern(pattern.id, true)}
                  className={`flex flex-col border p-4 text-left transition-colors duration-150 ${
                    isActive
                      ? "border-primary bg-primary-tint"
                      : "border-border bg-surface hover:border-primary"
                  }`}
                >
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <span className="text-[11px] font-semibold uppercase tracking-[0.06em] text-text-secondary">
                      {pattern.lead}
                    </span>
                    <span className="text-xs font-bold tabular-nums text-primary">
                      {pattern.hr} bpm
                    </span>
                  </div>
                  <span className="font-serif text-sm font-bold leading-snug text-text-primary">
                    {pattern.name}
                  </span>
                  <span className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-text-secondary">
                    {pattern.clue}
                  </span>
                  <div className="mt-3 flex flex-wrap items-center gap-1.5">
                    <Badge variant={difficultyVariant(pattern.difficulty)}>
                      {pattern.difficulty}
                    </Badge>
                    <span className="text-[10px] font-semibold uppercase tracking-[0.05em] text-text-secondary">
                      {pattern.qrsDuration}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
