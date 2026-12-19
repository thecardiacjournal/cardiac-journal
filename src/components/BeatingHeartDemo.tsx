"use client";

import { useState, type CSSProperties } from "react";
import { Badge } from "@/components/Badge";
import { PauseIcon, PlayIcon } from "@/components/Icons";

const PHASES = [
  {
    name: "Atrial Systole",
    sound: "Pre-S1 (a wave)",
    valves: "AV open · Semilunar closed",
    detail: "Final 20% ventricular filling ('atrial kick') corresponds to the P wave.",
  },
  {
    name: "Ventricular Systole",
    sound: "S1 — LUB",
    valves: "AV closed · Semilunar opening",
    detail: "Isovolumetric contraction closes mitral/tricuspid valves, then ejects blood into aorta & PA.",
  },
  {
    name: "Ventricular Diastole",
    sound: "S2 — DUB",
    valves: "Semilunar closed · AV opening",
    detail: "Isovolumetric relaxation closes aortic/pulmonary valves, followed by passive filling.",
  },
] as const;

export function BeatingHeartDemo() {
  const [bpm, setBpm] = useState(72);
  const [playing, setPlaying] = useState(true);
  const [phaseIdx, setPhaseIdx] = useState(0);

  const cycleSec = `${(60 / bpm).toFixed(2)}s`;
  const style = { "--cycle-duration": cycleSec } as CSSProperties;
  const activePhase = PHASES[phaseIdx];

  return (
    <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12">
      {/* Animated 4-chamber schematic */}
      <div className="flex flex-col items-center justify-center border border-border bg-background p-6 lg:col-span-5">
        <div className="relative flex items-center justify-center" style={style}>
          {playing && (
            <span
              aria-hidden="true"
              style={{ animationDuration: cycleSec }}
              className="pulse-ring-anim pointer-events-none absolute h-36 w-36 border-2 border-primary/50"
            />
          )}
          <svg
            viewBox="0 0 220 200"
            width="210"
            height="190"
            role="img"
            aria-label={`Animated 4-chamber cardiac cycle schematic at ${bpm} beats per minute`}
            className="relative z-10 h-auto w-[210px]"
          >
            {/* Great vessels */}
            <path d="M 96 42 L 96 14" stroke="var(--color-primary)" strokeWidth="10" strokeLinecap="butt" />
            <path d="M 124 42 L 124 18" stroke="var(--color-info)" strokeWidth="10" strokeLinecap="butt" />

            {/* Right Atrium (viewer left) */}
            <g className={playing ? "atrium-animated" : undefined}>
              <rect
                x="44"
                y="46"
                width="62"
                height="48"
                fill="var(--color-info-tint)"
                stroke="var(--color-info)"
                strokeWidth="2.5"
              />
              <text x="75" y="74" textAnchor="middle" fontSize="13" fontWeight="700" fill="var(--color-info)">
                RA
              </text>
            </g>

            {/* Left Atrium (viewer right) */}
            <g className={playing ? "atrium-animated" : undefined}>
              <rect
                x="114"
                y="46"
                width="62"
                height="48"
                fill="var(--color-primary-tint)"
                stroke="var(--color-primary)"
                strokeWidth="2.5"
              />
              <text x="145" y="74" textAnchor="middle" fontSize="13" fontWeight="700" fill="var(--color-primary)">
                LA
              </text>
            </g>

            {/* Right Ventricle (viewer left) */}
            <g className={playing ? "ventricle-animated" : undefined}>
              <path
                d="M 44 102 L 106 102 L 106 168 L 62 178 Z"
                fill="var(--color-info-tint)"
                stroke="var(--color-info)"
                strokeWidth="2.5"
              />
              <text x="78" y="142" textAnchor="middle" fontSize="13" fontWeight="700" fill="var(--color-info)">
                RV
              </text>
            </g>

            {/* Left Ventricle (viewer right) */}
            <g className={playing ? "ventricle-animated" : undefined}>
              <path
                d="M 114 102 L 176 102 L 158 178 L 114 168 Z"
                fill="var(--color-primary-tint)"
                stroke="var(--color-primary)"
                strokeWidth="3"
              />
              <text x="142" y="142" textAnchor="middle" fontSize="13" fontWeight="700" fill="var(--color-primary)">
                LV
              </text>
            </g>
          </svg>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            className="inline-flex min-h-[38px] items-center gap-1.5 border border-border bg-surface px-3.5 text-xs font-semibold text-text-primary transition-colors hover:border-primary hover:text-primary"
          >
            {playing ? <PauseIcon width={14} height={14} /> : <PlayIcon width={14} height={14} />}
            <span>{playing ? "Pause" : "Play"}</span>
          </button>

          <label className="flex items-center gap-2 text-xs font-semibold tabular-nums text-text-secondary">
            <span>{bpm} bpm</span>
            <input
              type="range"
              min="45"
              max="140"
              value={bpm}
              onChange={(e) => setBpm(Number(e.target.value))}
              aria-label="Heart rate in beats per minute"
              className="w-28 accent-[var(--color-primary)]"
            />
          </label>
        </div>
      </div>

      {/* Phase controls */}
      <div className="space-y-4 lg:col-span-7">
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
          {PHASES.map((p, idx) => (
            <button
              key={p.name}
              type="button"
              aria-pressed={idx === phaseIdx}
              onClick={() => setPhaseIdx(idx)}
              className={`border p-3 text-left transition-colors ${
                idx === phaseIdx
                  ? "border-primary bg-primary-tint text-primary"
                  : "border-border bg-background text-text-primary hover:border-primary"
              }`}
            >
              <span className="block text-[11px] font-semibold uppercase tracking-[0.05em] text-text-secondary">
                {p.sound}
              </span>
              <span className="mt-1 block text-xs font-bold">{p.name}</span>
            </button>
          ))}
        </div>

        <div className="border border-border border-l-4 border-l-primary bg-background p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-serif text-lg font-bold text-text-primary">
              {activePhase.name}
            </h3>
            <Badge variant="brand">{activePhase.sound}</Badge>
          </div>
          <p className="mt-2 text-xs font-semibold uppercase tracking-[0.06em] text-text-secondary">
            {activePhase.valves}
          </p>
          <p className="mt-2 text-sm leading-relaxed text-text-primary">
            {activePhase.detail}
          </p>
        </div>
      </div>
    </div>
  );
}
