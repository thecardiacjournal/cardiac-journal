"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { PauseIcon, PlayIcon } from "@/components/Icons";

type RhythmId = "nsr" | "afib" | "aflutter" | "vt";

interface MonitorRhythm {
  id: RhythmId;
  label: string;
  hr: number;
  spo2: number;
  clue: string;
  rrSec: number;
}

const RHYTHMS: MonitorRhythm[] = [
  {
    id: "nsr",
    label: "NSR",
    hr: 72,
    spo2: 98,
    clue: "Regular rhythm · 1 P wave per QRS · PR 120–200 ms",
    rrSec: 0.833,
  },
  {
    id: "afib",
    label: "AFib",
    hr: 110,
    spo2: 95,
    clue: "Irregularly irregular R–R · Absent P waves · Fibrillatory baseline",
    rrSec: 0.545,
  },
  {
    id: "aflutter",
    label: "Flutter",
    hr: 100,
    spo2: 96,
    clue: "Classic sawtooth flutter waves (~300/min atrial rate)",
    rrSec: 0.6,
  },
  {
    id: "vt",
    label: "VT",
    hr: 176,
    spo2: 89,
    clue: "Regular wide-complex tachycardia · QRS ≥ 120 ms · Urgent",
    rrSec: 0.341,
  },
];

function gaussian(x: number, mu: number, sigma: number, amp: number): number {
  const z = (x - mu) / sigma;
  return amp * Math.exp(-0.5 * z * z);
}

// Irregular beat pattern for AFib (phase lengths in seconds)
const AFIB_INTERVALS = [0.46, 0.72, 0.39, 0.64, 0.51, 0.78, 0.43, 0.59];
const AFIB_TOTAL_LEN = AFIB_INTERVALS.reduce((a, b) => a + b, 0);

function sampleWaveforms(
  rhythm: RhythmId,
  timeSec: number
): { ecg: number; pleth: number; isRPeak: boolean } {
  if (rhythm === "nsr") {
    const rr = 0.833;
    const p = (timeSec % rr) / rr;
    const ecg =
      gaussian(p, 0.18, 0.028, 0.15) + // P wave
      gaussian(p, 0.315, 0.008, -0.14) + // Q
      gaussian(p, 0.335, 0.011, 1.05) + // R
      gaussian(p, 0.36, 0.009, -0.26) + // S
      gaussian(p, 0.6, 0.055, 0.32); // T wave
    const pleth =
      gaussian(p, 0.52, 0.075, 0.82) + gaussian(p, 0.7, 0.055, 0.32);
    return { ecg, pleth, isRPeak: p > 0.32 && p < 0.36 };
  }

  if (rhythm === "aflutter") {
    const rr = 0.6; // 3:1 conduction (~100 bpm ventricular, ~300/min atrial)
    const p = (timeSec % rr) / rr;
    const fCycle = (timeSec * 5) % 1;
    const sawtooth =
      fCycle < 0.75 ? -0.17 + (fCycle / 0.75) * 0.3 : 0.13 - ((fCycle - 0.75) / 0.25) * 0.3;
    const qrs =
      gaussian(p, 0.32, 0.011, -0.12) +
      gaussian(p, 0.34, 0.013, 0.96) +
      gaussian(p, 0.368, 0.012, -0.24);
    const ecg = sawtooth + qrs;
    const pleth =
      gaussian(p, 0.54, 0.08, 0.72) + gaussian(p, 0.74, 0.05, 0.26);
    return { ecg, pleth, isRPeak: p > 0.325 && p < 0.36 };
  }

  if (rhythm === "vt") {
    const rr = 0.341; // ~176 bpm
    const p = (timeSec % rr) / rr;
    const ecg =
      0.86 * Math.sin(p * Math.PI * 2 - 0.2) +
      0.16 * Math.sin(p * Math.PI * 4);
    const pleth = 0.42 + 0.36 * Math.sin(p * Math.PI * 2 - 1.2);
    return { ecg, pleth, isRPeak: p > 0.22 && p < 0.3 };
  }

  // AFib: irregularly irregular R-R intervals + chaotic fibrillatory baseline
  let rem = timeSec % AFIB_TOTAL_LEN;
  let curLen = AFIB_INTERVALS[0];
  for (const seg of AFIB_INTERVALS) {
    if (rem < seg) {
      curLen = seg;
      break;
    }
    rem -= seg;
  }
  const p = rem / curLen;
  const fib =
    0.048 * Math.sin(timeSec * 37) +
    0.036 * Math.sin(timeSec * 53 + 1.2) +
    0.025 * Math.cos(timeSec * 71);
  const ecg =
    fib +
    gaussian(p, 0.28, 0.014, -0.1) +
    gaussian(p, 0.31, 0.016, 0.98) +
    gaussian(p, 0.345, 0.015, -0.22) +
    gaussian(p, 0.58, 0.065, 0.24);
  const pleth =
    gaussian(p, 0.5, 0.085, 0.65) + gaussian(p, 0.69, 0.055, 0.22);
  return { ecg, pleth, isRPeak: p > 0.29 && p < 0.34 };
}

function getMonitorPalette(theme: string | undefined) {
  if (theme === "light") {
    return {
      bg: "#FFFFFF",
      minor: "rgba(163, 15, 45, 0.08)",
      major: "rgba(163, 15, 45, 0.18)",
      ecg: "#A30F2D",
      ecgGlow: "rgba(163, 15, 45, 0.28)",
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
      ecgGlow: "rgba(251, 113, 133, 0.45)",
      pleth: "#38BDF8",
      plethGlow: "rgba(56, 189, 248, 0.35)",
      dot: "#FFF1F2",
      label: "#E2B9BF",
    };
  }
  return {
    bg: "#0A0F18",
    minor: "rgba(225, 29, 72, 0.08)",
    major: "rgba(225, 29, 72, 0.18)",
    ecg: "#FB7185",
    ecgGlow: "rgba(251, 113, 133, 0.42)",
    pleth: "#38BDF8",
    plethGlow: "rgba(56, 189, 248, 0.32)",
    dot: "#FFFFFF",
    label: "#94A3B8",
  };
}

export function HeroMonitor() {
  const [activeId, setActiveId] = useState<RhythmId>("nsr");
  const [playing, setPlaying] = useState(true);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pulseBoxRef = useRef<HTMLSpanElement>(null);
  const rhythmRef = useRef<RhythmId>("nsr");
  const playingRef = useRef(true);

  const active = RHYTHMS.find((r) => r.id === activeId) ?? RHYTHMS[0];

  useEffect(() => {
    rhythmRef.current = activeId;
  }, [activeId]);

  useEffect(() => {
    playingRef.current = playing;
  }, [playing]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const paletteRef = { current: getMonitorPalette(document.documentElement.dataset.theme) };

    const WINDOW_SEC = 3.2; // 3.2 s sweep across monitor screen
    let width = 0;
    let height = 0;
    let dpr = 1;
    let ecgBuf: Float32Array = new Float32Array(0);
    let plethBuf: Float32Array = new Float32Array(0);
    let headX = 0;
    let simTime = 0;
    let lastNow = performance.now();
    let rafId = 0;
    let inView = true;
    let pageVisible = !document.hidden;

    // Offscreen grid cache (drawn once per resize/theme change instead of 60x/sec)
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
      gridCtx.fillText("II", 10, 18);
      gridCtx.fillStyle = pal.pleth;
      gridCtx.fillText("PLETH", 10, Math.round(height * 0.72));
    };

    const observer = new MutationObserver(() => {
      paletteRef.current = getMonitorPalette(document.documentElement.dataset.theme);
      buildGridCache();
    });
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });

    const initSize = () => {
      const rect = canvas.getBoundingClientRect();
      const nextW = Math.max(240, Math.round(rect.width));
      const nextH = Math.max(160, Math.round(rect.height));
      if (nextW === width && nextH === height) return;
      width = nextW;
      height = nextH;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      ecgBuf = new Float32Array(width);
      plethBuf = new Float32Array(width);
      for (let x = 0; x < width; x++) {
        const t = (x / width) * WINDOW_SEC;
        const sample = sampleWaveforms(rhythmRef.current, t);
        ecgBuf[x] = sample.ecg;
        plethBuf[x] = sample.pleth;
      }
      headX = Math.floor(width * 0.72);
      simTime = (headX / width) * WINDOW_SEC;
      buildGridCache();
    };

    initSize();
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(initSize) : null;
    ro?.observe(canvas);
    window.addEventListener("resize", initSize);

    const drawGrid = () => {
      ctx.drawImage(gridCanvas, 0, 0, width, height);
    };

    const drawTrace = (
      buf: Float32Array,
      baseY: number,
      ampPx: number,
      stroke: string,
      glow: string,
      lineW: number,
      gapPx: number
    ) => {
      // Draw in two spans around the moving erase gap for authentic oscilloscope look
      const gapStart = headX;
      const gapEnd = headX + gapPx;

      const drawSegment = (start: number, end: number) => {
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

      // Soft outer phosphor glow
      ctx.strokeStyle = glow;
      ctx.lineWidth = lineW + 3;
      drawSegment(0, Math.min(width, gapStart));
      if (gapEnd < width) drawSegment(gapEnd, width);

      // Sharp primary waveform
      ctx.strokeStyle = stroke;
      ctx.lineWidth = lineW;
      drawSegment(0, Math.min(width, gapStart));
      if (gapEnd < width) drawSegment(gapEnd, width);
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

      const pxPerSec = width / WINDOW_SEC;
      let isBeat = false;

      if (playingRef.current) {
        const steps = Math.max(1, Math.round(dt * pxPerSec));
        const dtStep = dt / steps;
        for (let s = 0; s < steps; s++) {
          simTime += dtStep;
          headX = (headX + 1) % width;
          const sample = sampleWaveforms(rhythmRef.current, simTime);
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
      drawGrid();

      const ecgBaseY = height * 0.44;
      const ecgAmp = height * 0.28;
      const plethBaseY = height * 0.88;
      const plethAmp = height * 0.16;
      const gapPx = Math.max(18, Math.round(width * 0.045));

      drawTrace(ecgBuf, ecgBaseY, ecgAmp, pal.ecg, pal.ecgGlow, 2.2, gapPx);
      drawTrace(plethBuf, plethBaseY, plethAmp, pal.pleth, pal.plethGlow, 1.8, gapPx);

      // Glowing leading phosphor dots at headX
      const curEcgY = ecgBaseY - ecgBuf[headX] * ecgAmp;
      const curPlethY = plethBaseY - plethBuf[headX] * plethAmp;

      ctx.fillStyle = pal.ecgGlow;
      ctx.beginPath();
      ctx.arc(headX, curEcgY, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = pal.dot;
      ctx.beginPath();
      ctx.arc(headX, curEcgY, 2.8, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = pal.plethGlow;
      ctx.beginPath();
      ctx.arc(headX, curPlethY, 5.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = pal.pleth;
      ctx.beginPath();
      ctx.arc(headX, curPlethY, 2.3, 0, Math.PI * 2);
      ctx.fill();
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
      window.cancelAnimationFrame(rafId);
      ro?.disconnect();
      window.removeEventListener("resize", initSize);
      io?.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      observer.disconnect();
    };
  }, []);

  return (
    <figure className="border border-border bg-background p-4">
      {/* Clean single ICU monitor status bar */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-border pb-2.5">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.06em] text-text-secondary">
          <span
            aria-hidden="true"
            className={`inline-block h-2 w-2 bg-primary ${playing ? "live-dot" : "opacity-40"}`}
          />
          <span>{playing ? "Live" : "Paused"} · Lead II · 25 mm/s</span>
        </div>

        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold tabular-nums text-primary">
            <span
              ref={pulseBoxRef}
              aria-hidden="true"
              className="inline-block h-2.5 w-2.5 bg-primary transition-transform duration-100"
            />
            <span>{active.hr} bpm</span>
          </span>
          <span className="text-xs font-bold tabular-nums text-info">
            SpO₂ {active.spo2}%
          </span>
          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            aria-label={playing ? "Pause monitor" : "Play monitor"}
            className="inline-flex h-7 w-7 items-center justify-center border border-border bg-surface text-text-primary transition-colors hover:border-primary hover:text-primary"
          >
            {playing ? <PauseIcon width={12} height={12} /> : <PlayIcon width={12} height={12} />}
          </button>
        </div>
      </div>

      {/* True 60fps scrolling dual-channel ICU monitor canvas */}
      <div className="relative h-[220px] w-full overflow-hidden border border-border sm:h-[245px]">
        <canvas
          ref={canvasRef}
          aria-label={`Live scrolling ${active.label} ECG and plethysmograph monitor`}
          className="block h-full w-full"
        />
      </div>

      {/* Rhythm selector pills */}
      <div
        className="mt-3 grid grid-cols-4 gap-1.5"
        role="group"
        aria-label="Preview rhythm"
      >
        {RHYTHMS.map((r) => {
          const isSelected = r.id === active.id;
          return (
            <button
              key={r.id}
              type="button"
              aria-pressed={isSelected}
              onClick={() => setActiveId(r.id)}
              className={`min-h-[36px] border px-2 text-xs font-semibold transition-colors duration-150 ease-out active:scale-[0.98] ${
                isSelected
                  ? "border-primary-bg bg-primary-bg text-text-on-primary"
                  : "border-border bg-surface text-text-primary hover:border-primary hover:text-primary"
              }`}
            >
              {r.label}
            </button>
          );
        })}
      </div>

      {/* Key bedside clue + link */}
      <figcaption className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-text-secondary">
        <span>{active.clue}</span>
        <Link
          href="/ecg-lab"
          className="prose-link whitespace-nowrap font-semibold"
        >
          Open ECG Lab
        </Link>
      </figcaption>
    </figure>
  );
}
