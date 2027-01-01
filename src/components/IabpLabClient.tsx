"use client";

import { useMemo, useState } from "react";
import { Badge } from "@/components/Badge";

type IabpMode = "normal" | "early_inf" | "late_inf" | "early_def" | "late_def";

const MODES: Record<
  IabpMode,
  {
    label: string;
    short: string;
    badge: string;
    variant: "success" | "error" | "warning";
    cue: string;
    effect: string;
    fix: string;
    // Key points for 1:2 arterial pressure waveform (unassisted -> assisted)
    path: string;
  }
> = {
  normal: {
    label: "Normal 1:2 IABP Timing",
    short: "Normal 1:2",
    badge: "Optimal",
    variant: "success",
    cue: "Balloon inflates sharply AT the dicrotic notch (V-shape) creating augmented diastolic peak > systolic peak; deflates just before next systole → lower assisted end-diastolic pressure & peak systole.",
    effect: "↑ Coronary perfusion (diastolic augmentation) + ↓ LV afterload & O₂ demand.",
    fix: "Maintain dicrotic notch V-shape alignment.",
    path: "M 0 118 L 28 118 L 46 52 L 66 86 L 86 108 L 106 118 L 138 118 L 156 54 L 176 88 L 182 32 L 210 74 L 228 128 L 252 68 L 274 96 L 296 118 L 328 118 L 346 52 L 366 86 L 386 108 L 406 118 L 438 118 L 456 54 L 476 88 L 482 32 L 500 56",
  },
  early_inf: {
    label: "Early Inflation",
    short: "Early Inflation",
    badge: "Dangerous",
    variant: "error",
    cue: "Balloon inflates BEFORE the dicrotic notch (during aortic ejection!) — notch disappears inside the augmented peak.",
    effect: "Premature AV closure → ↑↑ LV afterload, ↑ myocardial O₂ demand, ↑ MR/AR, ↓ CO!",
    fix: "Delay inflation slightly to align right AT the dicrotic notch.",
    path: "M 0 118 L 28 118 L 46 52 L 66 86 L 86 108 L 106 118 L 138 118 L 156 54 L 164 36 L 198 76 L 224 118 L 254 66 L 276 98 L 298 118 L 328 118 L 346 52 L 366 86 L 386 108 L 406 118 L 438 118 L 456 54 L 464 36 L 500 72",
  },
  late_inf: {
    label: "Late Inflation",
    short: "Late Inflation",
    badge: "Suboptimal",
    variant: "warning",
    cue: "Wide, flat U-shaped dip after the dicrotic notch before balloon inflation; weak/short diastolic augmentation.",
    effect: "Suboptimal coronary perfusion (missed early diastole peak).",
    fix: "Shift inflation earlier so it sits sharply AT the dicrotic notch.",
    path: "M 0 118 L 28 118 L 46 52 L 66 86 L 86 108 L 106 118 L 138 118 L 156 54 L 176 92 L 198 102 L 210 62 L 226 116 L 252 58 L 274 88 L 296 118 L 328 118 L 346 52 L 366 86 L 386 108 L 406 118 L 438 118 L 456 54 L 476 92 L 496 100 L 500 84",
  },
  early_def: {
    label: "Early Deflation",
    short: "Early Deflation",
    badge: "Suboptimal",
    variant: "warning",
    cue: "Sharp premature pressure drop BEFORE next systole with a flat rebound; assisted systole stays as high as unassisted systole.",
    effect: "No afterload reduction + possible retrograde coronary flow.",
    fix: "Delay deflation until just before the R wave / aortic valve opening.",
    path: "M 0 118 L 28 118 L 46 52 L 66 86 L 86 108 L 106 118 L 138 118 L 156 54 L 176 88 L 184 36 L 198 122 L 224 114 L 248 52 L 270 86 L 296 118 L 328 118 L 346 52 L 366 86 L 386 108 L 406 118 L 438 118 L 456 54 L 476 88 L 484 36 L 500 96",
  },
  late_def: {
    label: "Late Deflation",
    short: "Late Deflation",
    badge: "Dangerous",
    variant: "error",
    cue: "Balloon stays inflated as next LV systole starts → assisted end-diastolic pressure is HIGHER than unassisted EDP; slow widened assisted systolic upstroke.",
    effect: "Severe ↑ afterload & LV work! Heart literally pumps against an inflated balloon.",
    fix: "Advance deflation EARLIER so assisted EDP drops cleanly below unassisted EDP!",
    path: "M 0 118 L 28 118 L 46 52 L 66 86 L 86 108 L 106 118 L 138 118 L 156 54 L 176 88 L 184 36 L 224 72 L 238 104 L 266 56 L 286 94 L 306 118 L 328 118 L 346 52 L 366 86 L 386 108 L 406 118 L 438 118 L 456 54 L 476 88 L 484 36 L 500 58",
  },
};

export function IabpLabClient() {
  const [mode, setMode] = useState<IabpMode>("normal");
  const info = useMemo(() => MODES[mode], [mode]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2 border border-border bg-surface p-4">
        {(Object.keys(MODES) as IabpMode[]).map((k) => (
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
            {MODES[k].short}
          </button>
        ))}
      </div>

      <section className="border border-border bg-surface p-5 md:p-6">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-serif text-xl md:text-2xl">{info.label}</h2>
          <Badge variant={info.variant} uppercase>
            {info.badge}
          </Badge>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:items-center">
          <div className="relative overflow-hidden border border-border bg-background p-3 lg:col-span-9">
            <div className="monitor-sweep-overlay">
              <div className="monitor-sweep-bar" />
            </div>
            <svg
              viewBox="0 0 500 156"
              className="w-full"
              role="img"
              aria-label={`IABP arterial pressure waveform demonstrating ${info.label}`}
            >
              {[40, 80, 120].map((y) => (
                <line
                  key={y}
                  x1="0"
                  y1={y}
                  x2="500"
                  y2={y}
                  stroke="var(--color-ecg-grid-minor)"
                  strokeWidth="1"
                />
              ))}
              <line
                x1="0"
                y1="118"
                x2="500"
                y2="118"
                stroke="var(--color-border-strong)"
                strokeDasharray="4 4"
                strokeWidth="1"
                opacity="0.6"
              />
              <text
                x="6"
                y="112"
                fontSize="9"
                fill="var(--color-text-secondary)"
              >
                Unassisted EDP
              </text>
              <text
                x="184"
                y="22"
                textAnchor="middle"
                fontSize="9.5"
                fontWeight="700"
                fill="var(--color-primary)"
              >
                Diastolic Aug.
              </text>
              <path
                d={info.path}
                fill="none"
                stroke="var(--color-primary)"
                strokeWidth="2.5"
              />
            </svg>
          </div>

          {/* Animated Aortic Balloon Inflation / Deflation Schematic */}
          <div className="flex flex-col items-center justify-center border border-border bg-background p-3 lg:col-span-3">
            <p className="overline-label mb-1 text-[10px] text-text-secondary">
              Descending Aorta
            </p>
            <svg
              viewBox="0 0 110 124"
              className="w-full max-w-[110px]"
              aria-label="Animated descending aorta balloon inflating in diastole and deflating in systole"
            >
              <rect
                x="28"
                y="8"
                width="54"
                height="108"
                fill="var(--color-surface)"
                stroke="var(--color-border-strong)"
                strokeWidth="1.5"
              />
              <line
                x1="55"
                y1="18"
                x2="55"
                y2="122"
                stroke="var(--color-text-secondary)"
                strokeWidth="2"
              />
              <ellipse
                cx="55"
                cy="62"
                rx="18"
                ry="34"
                fill="var(--color-primary)"
                className="iabp-balloon-anim"
              />
            </svg>
            <p className="mt-1 text-center text-[10px] text-text-secondary">
              Inflates: Diastole · Deflates: Systole
            </p>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="border border-border bg-background p-4">
            <p className="overline-label text-primary">Waveform cue</p>
            <p className="mt-1.5 text-sm text-text-secondary">{info.cue}</p>
          </div>
          <div className="border border-border bg-background p-4">
            <p className="overline-label text-warning">Hemodynamic effect</p>
            <p className="mt-1.5 text-sm text-text-primary">{info.effect}</p>
          </div>
          <div className="border border-border bg-background p-4">
            <p className="overline-label text-success">How to fix</p>
            <p className="mt-1.5 text-sm text-text-primary">{info.fix}</p>
          </div>
        </div>
      </section>
    </div>
  );
}
