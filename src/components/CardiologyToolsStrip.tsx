"use client";

import { useId, useState } from "react";
import { Badge } from "@/components/Badge";
import { BeatingHeartDemo } from "@/components/BeatingHeartDemo";

type ToolTab = "cycle" | "calc" | "ranges" | "conduction";

const CONDUCTION_STEPS = [
  {
    id: "sa",
    node: "SA Node",
    timeMs: "0 ms",
    wave: "Before P wave",
    summary:
      "Primary pacemaker in the upper right atrium near the SVC junction (intrinsic rate 60–100 bpm).",
  },
  {
    id: "atria",
    node: "Atrial Depolarization",
    timeMs: "0–80 ms",
    wave: "P wave",
    summary:
      "Electrical impulse sweeps across both atria via internodal pathways and Bachmann's bundle.",
  },
  {
    id: "av",
    node: "AV Node Delay",
    timeMs: "80–160 ms",
    wave: "PR segment",
    summary:
      "Physiological delay lets ventricles fill completely before systole begins (intrinsic rate 40–60 bpm).",
  },
  {
    id: "his",
    node: "Bundle of His & Branches",
    timeMs: "160–180 ms",
    wave: "QRS onset",
    summary:
      "Rapid conduction down the right and left bundle branches (anterior and posterior fascicles).",
  },
  {
    id: "purkinje",
    node: "Purkinje Fibers",
    timeMs: "180–220 ms",
    wave: "QRS complex",
    summary:
      "Synchronized ventricular depolarization from apex to base produces a narrow QRS (< 120 ms).",
  },
  {
    id: "repol",
    node: "Ventricular Repolarization",
    timeMs: "220–420 ms",
    wave: "ST segment & T wave",
    summary:
      "Myocytes reset electrical potential for the next cycle. Prolonged QTc increases arrhythmia risk.",
  },
] as const;

const ECG_INTERVALS = [
  { param: "Heart rate", normal: "60–100 bpm", note: "Adults at rest" },
  { param: "PR interval", normal: "120–200 ms", note: "3–5 small boxes" },
  { param: "QRS duration", normal: "70–110 ms", note: "< 3 small boxes" },
  { param: "QTc (Bazett)", normal: "≤ 450 ms (M) · ≤ 460 ms (F)", note: "Watch > 500 ms" },
  { param: "QRS axis", normal: "−30° to +90°", note: "Leads I & aVF" },
];

const NORMAL_PRESSURES = [
  { chamber: "Right atrium (mean)", mmhg: "2–6", kpa: "0.3–0.8" },
  { chamber: "Right ventricle", mmhg: "15–30 / 2–6", kpa: "2.0–4.0 / 0.3–0.8" },
  { chamber: "Pulmonary artery", mmhg: "15–30 / 8–12", kpa: "2.0–4.0 / 1.1–1.6" },
  { chamber: "PCWP (mean)", mmhg: "6–12", kpa: "0.8–1.6" },
  { chamber: "Left ventricle", mmhg: "100–140 / 4–12", kpa: "13.3–18.7 / 0.5–1.6" },
  { chamber: "Aorta", mmhg: "100–140 / 60–90", kpa: "13.3–18.7 / 8.0–12.0" },
];

export function CardiologyToolsStrip() {
  const [tab, setTab] = useState<ToolTab>("cycle");
  const [rangeMode, setRangeMode] = useState<"ecg" | "pressure">("ecg");
  const [largeBoxes, setLargeBoxes] = useState("4");
  const [qtMs, setQtMs] = useState("400");
  const [hrInput, setHrInput] = useState("75");
  const [stepIdx, setStepIdx] = useState(0);

  const boxesId = useId();
  const qtId = useId();
  const hrId = useId();

  const parsedBoxes = Number(largeBoxes);
  const calcHr =
    Number.isFinite(parsedBoxes) && parsedBoxes > 0
      ? Math.round(300 / parsedBoxes)
      : null;

  const hrBadge =
    calcHr === null
      ? null
      : calcHr < 60
        ? { label: "Bradycardia", variant: "warning" as const }
        : calcHr > 100
          ? { label: "Tachycardia", variant: "error" as const }
          : { label: "Normal range", variant: "success" as const };

  const parsedQt = Number(qtMs);
  const parsedHr = Number(hrInput);
  const rrSec =
    Number.isFinite(parsedHr) && parsedHr > 0 ? 60 / parsedHr : null;
  const qtcBazett =
    rrSec && Number.isFinite(parsedQt) && parsedQt > 0
      ? Math.round(parsedQt / Math.sqrt(rrSec))
      : null;
  const qtcFridericia =
    rrSec && Number.isFinite(parsedQt) && parsedQt > 0
      ? Math.round(parsedQt / Math.cbrt(rrSec))
      : null;

  const qtcBadge =
    qtcBazett === null
      ? null
      : qtcBazett >= 500
        ? { label: "Markedly prolonged", variant: "error" as const }
        : qtcBazett > 460
          ? { label: "Prolonged", variant: "warning" as const }
          : { label: "Normal range", variant: "success" as const };

  const activeStep = CONDUCTION_STEPS[stepIdx];

  return (
    <section className="section-spacing border-b border-border">
      <div className="page-container">
        <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <p className="overline-label text-primary">Interactive tools</p>
            <h2 className="mt-2">Quick bedside tools &amp; references</h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-text-secondary">
            Practical calculation helpers and standard resting reference values
            for study and viva revision.
          </p>
        </div>

        <div className="border border-border bg-surface">
          {/* Tab bar */}
          <div
            role="tablist"
            aria-label="Interactive cardiology tools"
            className="flex flex-wrap border-b border-border bg-background"
          >
            {(
              [
                { id: "cycle", label: "Cardiac cycle (live)" },
                { id: "calc", label: "HR & QTc calculator" },
                { id: "ranges", label: "Normal intervals & pressures" },
                { id: "conduction", label: "Conduction timeline" },
              ] as const
            ).map((item) => {
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setTab(item.id)}
                  className={`min-h-[48px] border-b-2 px-5 text-sm font-semibold transition-colors duration-150 ease-out ${
                    active
                      ? "border-primary bg-surface text-primary"
                      : "border-transparent text-text-secondary hover:text-text-primary"
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>

          <div className="p-5 md:p-8">
            {tab === "cycle" && (
              <div className="answer-panel-reveal">
                <BeatingHeartDemo />
              </div>
            )}

            {tab === "calc" && (
              <div className="answer-panel-reveal grid grid-cols-1 gap-6 lg:grid-cols-2">
                {/* Heart Rate from Large Boxes */}
                <div className="border border-border bg-background p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-serif text-base font-bold text-text-primary">
                      Heart rate (300 rule)
                    </h3>
                    {hrBadge && (
                      <Badge variant={hrBadge.variant} uppercase>
                        {hrBadge.label}
                      </Badge>
                    )}
                  </div>
                  <p className="mt-1 text-xs text-text-secondary">
                    Standard 25 mm/s paper speed · Regular rhythms
                  </p>

                  <div className="mt-4 flex flex-wrap items-end gap-4">
                    <div className="min-w-[160px] flex-1">
                      <label
                        htmlFor={boxesId}
                        className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.05em] text-text-secondary"
                      >
                        R–R interval (large boxes)
                      </label>
                      <input
                        id={boxesId}
                        type="number"
                        min="1"
                        max="15"
                        step="0.2"
                        value={largeBoxes}
                        onChange={(e) => setLargeBoxes(e.target.value)}
                        className="h-11 w-full border border-border bg-surface px-3 text-sm tabular-nums text-text-primary"
                      />
                    </div>
                    <div className="border border-border bg-surface px-5 py-2.5 text-center">
                      <span className="block text-[11px] font-semibold uppercase tracking-[0.06em] text-text-secondary">
                        Rate
                      </span>
                      <span className="font-serif text-2xl font-bold tabular-nums text-primary">
                        {calcHr !== null ? `${calcHr} bpm` : "—"}
                      </span>
                    </div>
                  </div>
                </div>

                {/* QTc Calculator */}
                <div className="border border-border bg-background p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-serif text-base font-bold text-text-primary">
                      Corrected QT (QTc)
                    </h3>
                    {qtcBadge && (
                      <Badge variant={qtcBadge.variant} uppercase>
                        {qtcBadge.label}
                      </Badge>
                    )}
                  </div>
                  <p className="mt-1 text-xs text-text-secondary">
                    Bazett (QT/√RR) and Fridericia (QT/∛RR)
                  </p>

                  <div className="mt-4 grid grid-cols-2 gap-3">
                    <div>
                      <label
                        htmlFor={qtId}
                        className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.05em] text-text-secondary"
                      >
                        QT (ms)
                      </label>
                      <input
                        id={qtId}
                        type="number"
                        min="150"
                        max="800"
                        value={qtMs}
                        onChange={(e) => setQtMs(e.target.value)}
                        className="h-11 w-full border border-border bg-surface px-3 text-sm tabular-nums text-text-primary"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor={hrId}
                        className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.05em] text-text-secondary"
                      >
                        HR (bpm)
                      </label>
                      <input
                        id={hrId}
                        type="number"
                        min="25"
                        max="250"
                        value={hrInput}
                        onChange={(e) => setHrInput(e.target.value)}
                        className="h-11 w-full border border-border bg-surface px-3 text-sm tabular-nums text-text-primary"
                      />
                    </div>
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-3">
                    <div className="border border-border bg-surface px-4 py-2.5">
                      <span className="block text-[11px] font-semibold uppercase tracking-[0.05em] text-text-secondary">
                        Bazett QTc
                      </span>
                      <span className="font-serif text-xl font-bold tabular-nums text-primary">
                        {qtcBazett !== null ? `${qtcBazett} ms` : "—"}
                      </span>
                    </div>
                    <div className="border border-border bg-surface px-4 py-2.5">
                      <span className="block text-[11px] font-semibold uppercase tracking-[0.05em] text-text-secondary">
                        Fridericia QTc
                      </span>
                      <span className="font-serif text-xl font-bold tabular-nums text-text-primary">
                        {qtcFridericia !== null ? `${qtcFridericia} ms` : "—"}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {tab === "ranges" && (
              <div className="answer-panel-reveal space-y-4">
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    aria-pressed={rangeMode === "ecg"}
                    onClick={() => setRangeMode("ecg")}
                    className={`min-h-[38px] border px-3.5 text-xs font-semibold transition-colors ${
                      rangeMode === "ecg"
                        ? "border-primary-bg bg-primary-bg text-text-on-primary"
                        : "border-border bg-background text-text-primary hover:border-primary"
                    }`}
                  >
                    Adult ECG intervals
                  </button>
                  <button
                    type="button"
                    aria-pressed={rangeMode === "pressure"}
                    onClick={() => setRangeMode("pressure")}
                    className={`min-h-[38px] border px-3.5 text-xs font-semibold transition-colors ${
                      rangeMode === "pressure"
                        ? "border-primary-bg bg-primary-bg text-text-on-primary"
                        : "border-border bg-background text-text-primary hover:border-primary"
                    }`}
                  >
                    Intracardiac pressures
                  </button>
                </div>

                <div className="overflow-x-auto border border-border">
                  {rangeMode === "ecg" ? (
                    <table className="w-full text-left text-sm">
                      <thead className="border-b border-border bg-background text-xs uppercase tracking-[0.06em] text-text-secondary">
                        <tr>
                          <th className="px-4 py-3 font-semibold">Parameter</th>
                          <th className="px-4 py-3 font-semibold">Normal range</th>
                          <th className="px-4 py-3 font-semibold">Clinical cue</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border">
                        {ECG_INTERVALS.map((row) => (
                          <tr key={row.param}>
                            <td className="px-4 py-3 font-semibold text-text-primary">
                              {row.param}
                            </td>
                            <td className="px-4 py-3 tabular-nums text-primary font-semibold">
                              {row.normal}
                            </td>
                            <td className="px-4 py-3 text-text-secondary">
                              {row.note}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  ) : (
                    <table className="w-full text-left text-sm">
                      <thead className="border-b border-border bg-background text-xs uppercase tracking-[0.06em] text-text-secondary">
                        <tr>
                          <th className="px-4 py-3 font-semibold">Chamber / vessel</th>
                          <th className="px-4 py-3 text-right font-semibold">mmHg</th>
                          <th className="px-4 py-3 text-right font-semibold">kPa</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border">
                        {NORMAL_PRESSURES.map((row) => (
                          <tr key={row.chamber}>
                            <td className="px-4 py-3 font-semibold text-text-primary">
                              {row.chamber}
                            </td>
                            <td className="px-4 py-3 text-right tabular-nums text-primary font-semibold">
                              {row.mmhg}
                            </td>
                            <td className="px-4 py-3 text-right tabular-nums text-text-secondary">
                              {row.kpa}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>
              </div>
            )}

            {tab === "conduction" && (
              <div className="answer-panel-reveal space-y-5">
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
                  {CONDUCTION_STEPS.map((step, idx) => {
                    const active = idx === stepIdx;
                    return (
                      <button
                        key={step.id}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setStepIdx(idx)}
                        className={`flex flex-col items-start border p-3 text-left transition-colors duration-150 ${
                          active
                            ? "border-primary bg-primary-tint text-primary"
                            : "border-border bg-background text-text-primary hover:border-primary"
                        }`}
                      >
                        <span className="text-[11px] font-semibold tabular-nums text-text-secondary">
                          {idx + 1} · {step.timeMs}
                        </span>
                        <span className="mt-1 text-xs font-bold leading-snug">
                          {step.node}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Progress bar */}
                <div className="h-1.5 w-full overflow-hidden border border-border bg-background">
                  <div
                    className="h-full bg-primary transition-[width] duration-300 ease-out"
                    style={{
                      width: `${((stepIdx + 1) / CONDUCTION_STEPS.length) * 100}%`,
                    }}
                  />
                </div>

                <div className="border border-border border-l-4 border-l-primary bg-background p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-serif text-lg font-bold text-text-primary">
                      {activeStep.node}
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      <Badge variant="brand">{activeStep.timeMs}</Badge>
                      <Badge variant="neutral">{activeStep.wave}</Badge>
                    </div>
                  </div>
                  <p className="mt-2.5 max-w-[65ch] text-sm leading-relaxed text-text-secondary">
                    {activeStep.summary}
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
