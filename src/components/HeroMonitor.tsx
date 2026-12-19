"use client";

import Link from "next/link";
import { useState } from "react";
import {
  EcgWaveformSvg,
  type EcgWaveformId,
} from "@/components/diagrams/EcgWaveformSvg";

interface MonitorRhythm {
  id: EcgWaveformId;
  label: string;
  rate: string;
  clue: string;
  speedSec: string;
}

const RHYTHMS: MonitorRhythm[] = [
  {
    id: "nsr",
    label: "NSR",
    rate: "72 bpm",
    clue: "Regular rhythm · 1 P wave per QRS · PR 120–200 ms",
    speedSec: "3.2s",
  },
  {
    id: "afib",
    label: "AFib",
    rate: "110 bpm",
    clue: "Irregularly irregular R–R · Absent P waves · Fibrillatory baseline",
    speedSec: "2.4s",
  },
  {
    id: "aflutter",
    label: "Flutter",
    rate: "100 bpm",
    clue: "Classic sawtooth flutter waves (~300/min atrial rate)",
    speedSec: "2.6s",
  },
  {
    id: "vt",
    label: "VT",
    rate: "176 bpm",
    clue: "Regular wide-complex tachycardia · QRS ≥ 120 ms · Urgent",
    speedSec: "1.8s",
  },
];

export function HeroMonitor() {
  const [activeId, setActiveId] = useState<EcgWaveformId>("nsr");
  const active = RHYTHMS.find((r) => r.id === activeId) ?? RHYTHMS[0];

  return (
    <figure className="border border-border bg-background p-4">
      {/* Live monitor header bar */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-border pb-2.5">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.06em] text-text-secondary">
          <span
            aria-hidden="true"
            className="live-dot inline-block h-2 w-2 bg-primary"
          />
          <span>Lead II · 25 mm/s</span>
        </div>

        <div className="flex items-center gap-2 text-xs font-semibold tabular-nums text-primary">
          <span
            aria-hidden="true"
            style={{
              animationDuration:
                active.id === "vt"
                  ? "0.65s"
                  : active.id === "afib"
                    ? "0.95s"
                    : active.id === "aflutter"
                      ? "1.05s"
                      : "1.2s",
            }}
            className="heartbeat-pulse inline-block h-2.5 w-2.5 border border-primary bg-primary"
          />
          <span>{active.rate}</span>
        </div>
      </div>

      {/* True sweeping ECG monitor screen (base faded trace + live drawing layer + leading phosphor cursor) */}
      <div className="relative overflow-hidden border border-border bg-surface">
        {/* Background faded full grid & trace */}
        <div className="opacity-25">
          <EcgWaveformSvg
            key={`base-${active.id}`}
            waveformId={active.id}
            title={`${active.label} reference trace`}
            compact
          />
        </div>

        {/* Live sweeping drawn trace clipped left-to-right */}
        <div
          key={`draw-${active.id}`}
          style={{ animationDuration: active.speedSec }}
          className="ecg-draw-layer pointer-events-none absolute inset-0"
        >
          <EcgWaveformSvg
            waveformId={active.id}
            title={`${active.label} live sweep`}
            compact
          />
        </div>

        {/* Glowing vertical cursor bar riding along the active sweep edge */}
        <div
          key={`cur-${active.id}`}
          aria-hidden="true"
          style={{ animationDuration: active.speedSec }}
          className="ecg-cursor-track"
        >
          <div className="absolute inset-y-0 left-0 w-[2px] bg-primary" />
          <div className="absolute inset-y-0 left-0 w-10 -translate-x-full bg-gradient-to-r from-transparent to-primary/20" />
        </div>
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
              className={`min-h-[36px] border px-2 text-xs font-semibold transition-colors duration-150 ease-out ${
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
          href="/ecg-library"
          className="prose-link whitespace-nowrap font-semibold"
        >
          Open ECG Library
        </Link>
      </figcaption>
    </figure>
  );
}
