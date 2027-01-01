"use client";

import { useState } from "react";
import { Badge } from "@/components/Badge";

type PaceMode = "normal_ddd" | "ftc" | "undersense" | "oversense";

const PACE_MODES: Record<
  PaceMode,
  {
    title: string;
    short: string;
    badge: string;
    variant: "success" | "error" | "warning" | "info";
    ecgCue: string;
    fix: string;
    path: string;
    spikes: number[];
  }
> = {
  normal_ddd: {
    title: "Normal AV Sequential Pacing (DDD)",
    short: "Normal DDD",
    badge: "Normal",
    variant: "success",
    ecgCue: "Sharp atrial pacing spike → small P wave → AV delay → ventricular pacing spike → wide LBBB-like QRS + discordant T wave.",
    fix: "No action needed — verify capture & sensing thresholds on routine check.",
    path: "M 0 54 L 30 54 L 32 32 L 34 54 C 42 54 46 44 54 44 C 62 44 66 54 74 54 L 96 54 L 98 20 L 100 54 L 108 18 L 122 80 L 136 54 L 160 54 C 172 54 180 34 196 34 C 212 34 220 54 232 54 L 270 54 L 272 32 L 274 54 C 282 54 286 44 294 44 C 302 44 306 54 314 54 L 336 54 L 338 20 L 340 54 L 348 18 L 362 80 L 376 54 L 400 54 C 412 54 420 34 436 34 C 452 34 460 54 472 54 L 500 54",
    spikes: [32, 98, 272, 338],
  },
  ftc: {
    title: "Failure to Capture",
    short: "Fail to Capture",
    badge: "Emergency",
    variant: "error",
    ecgCue: "Regular pacing spikes appear on screen with NO following QRS complex (flatline after spike)!",
    fix: "Increase pacing output (mA) immediately; check lead dislodgement, battery depletion, hyperkalemia, acidosis, or myocardial infarction.",
    path: "M 0 54 L 44 54 L 46 18 L 48 54 L 56 20 L 70 80 L 84 54 L 124 54 L 168 54 L 170 18 L 172 54 L 248 54 L 292 54 L 294 18 L 296 54 L 372 54 L 416 54 L 418 18 L 420 54 L 500 54",
    spikes: [46, 170, 294, 418],
  },
  undersense: {
    title: "Failure to Sense (Undersensing)",
    short: "Undersensing",
    badge: "R-on-T Risk",
    variant: "warning",
    ecgCue: "Intrinsic QRS occurs normally, yet pacemaker fails to see it and fires a spike right on top of the intrinsic wave or T wave!",
    fix: "Increase sensitivity (lower mV threshold number, e.g., 5 mV → 2 mV); inspect lead integrity / fibrosis.",
    path: "M 0 54 L 50 54 L 58 22 L 66 68 L 74 54 L 106 54 L 108 18 L 110 54 L 120 38 C 128 38 136 54 146 54 L 220 54 L 228 22 L 236 68 L 244 54 L 270 54 L 272 18 L 274 54 L 284 20 L 298 80 L 312 54 L 380 54 L 388 22 L 396 68 L 404 54 L 434 54 L 436 18 L 438 54 L 500 54",
    spikes: [108, 272, 436],
  },
  oversense: {
    title: "Oversensing (Inappropriate Inhibition)",
    short: "Oversensing",
    badge: "Asystole Risk",
    variant: "error",
    ecgCue: "Pacemaker mistakes noise (myopotentials, T-wave, lead fracture, EMI) for a QRS and stops firing → long pause / bradycardia!",
    fix: "Place magnet to convert temporarily to asynchronous mode (VOO/DOO) if unstable; decrease sensitivity (raise mV value).",
    path: "M 0 54 L 44 54 L 46 18 L 48 54 L 56 20 L 70 80 L 84 54 L 130 54 L 134 50 L 138 58 L 142 52 L 146 56 L 150 54 L 228 54 L 232 49 L 236 59 L 240 54 L 320 54 L 388 54 L 390 18 L 392 54 L 400 20 L 414 80 L 428 54 L 500 54",
    spikes: [46, 390],
  },
};

const NBG_CODES = [
  { pos: "I", meaning: "Chamber(s) Paced", vals: "O · A · V · D (Dual)" },
  { pos: "II", meaning: "Chamber(s) Sensed", vals: "O · A · V · D (Dual)" },
  { pos: "III", meaning: "Response to Sensing", vals: "O · T (Trigger) · I (Inhibit) · D (Dual)" },
  { pos: "IV", meaning: "Rate Modulation", vals: "O · R (Activity sensor responsive)" },
  { pos: "V", meaning: "Multisite Pacing (CRT)", vals: "O · A · V · D (Biventricular)" },
] as const;

export function PacemakerLabClient() {
  const [mode, setMode] = useState<PaceMode>("normal_ddd");
  const info = PACE_MODES[mode];

  return (
    <div className="space-y-8">
      {/* Animated Failure Strip */}
      <section className="border border-border bg-surface p-5 md:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-4">
          <p className="overline-label text-primary">
            Select pacemaker tracing pattern
          </p>
          <Badge variant={info.variant} uppercase>
            {info.badge}
          </Badge>
        </div>

        <div className="flex flex-wrap gap-2">
          {(Object.keys(PACE_MODES) as PaceMode[]).map((k) => (
            <button
              key={k}
              type="button"
              aria-pressed={mode === k}
              onClick={() => setMode(k)}
              className={`min-h-[38px] border px-3.5 text-xs font-semibold ${
                mode === k
                  ? "border-primary-bg bg-primary-bg text-text-on-primary"
                  : "border-border bg-background text-text-primary hover:border-primary hover:text-primary"
              }`}
            >
              {PACE_MODES[k].short}
            </button>
          ))}
        </div>

        <div className="relative mt-5 overflow-hidden border border-border bg-background p-3">
          <div className="monitor-sweep-overlay">
            <div className="monitor-sweep-bar" />
          </div>
          <svg
            viewBox="0 0 500 100"
            className="w-full"
            role="img"
            aria-label={`Pacemaker ECG tracing showing ${info.title}`}
          >
            <line
              x1="0"
              y1="54"
              x2="500"
              y2="54"
              stroke="var(--color-ecg-grid-major)"
              strokeWidth="1"
            />
            {info.spikes.map((sx) => (
              <line
                key={sx}
                x1={sx}
                y1="10"
                x2={sx}
                y2="58"
                stroke="var(--color-info)"
                strokeWidth="1.5"
                strokeDasharray="2 2"
                opacity="0.7"
              />
            ))}
            <path
              d={info.path}
              fill="none"
              stroke="var(--color-primary)"
              strokeWidth="2.4"
            />
          </svg>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="border border-border border-l-4 border-l-primary bg-background p-4">
            <h2 className="font-serif text-lg">{info.title}</h2>
            <p className="mt-1.5 text-sm text-text-secondary">{info.ecgCue}</p>
          </div>
          <div className="border border-border border-l-4 border-l-warning bg-background p-4">
            <p className="overline-label text-warning">Bedside fix</p>
            <p className="mt-1.5 text-sm text-text-primary">{info.fix}</p>
          </div>
        </div>
      </section>

      {/* NBG 5-Letter Code Decoder */}
      <section className="border border-border bg-surface p-5 md:p-6">
        <h2 className="font-serif text-xl">NBG 5-Letter Pacemaker Code</h2>
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {NBG_CODES.map((c) => (
            <div key={c.pos} className="border border-border bg-background p-3.5">
              <p className="font-serif text-2xl font-bold text-primary">
                {c.pos}
              </p>
              <p className="mt-1 text-xs font-semibold text-text-primary">
                {c.meaning}
              </p>
              <p className="mt-1 text-[11px] text-text-secondary">{c.vals}</p>
            </div>
          ))}
        </div>
        <p className="mt-4 text-xs text-text-secondary">
          <strong className="text-primary">Magnet mode pearl:</strong> Placing a
          magnet on a <strong>Pacemaker</strong> switches it to asynchronous
          pacing (<code>DOO/VOO</code>) to stop oversensing; on an{" "}
          <strong>ICD</strong>, it suspends shocks (leaves pacing intact!).
        </p>
      </section>
    </div>
  );
}
