"use client";

import { useMemo, useState } from "react";
import { useEffect, useRef } from "react";
import { Badge } from "@/components/Badge";
import { PauseIcon, PlayIcon } from "@/components/Icons";

type LoopPresetId =
  | "normal"
  | "preload"
  | "afterload"
  | "contractility"
  | "hfref";

interface LoopPreset {
  id: LoopPresetId;
  label: string;
  edv: number; // mL
  esv: number; // mL
  edp: number; // mmHg
  peakP: number; // mmHg
  openP: number; // aortic valve opening pressure (DBP proxy)
  espvrSlope: number; // visual slope factor
  summary: string;
  vivaPearl: string;
}

const LOOP_PRESETS: readonly LoopPreset[] = [
  {
    id: "normal",
    label: "Normal",
    edv: 120,
    esv: 50,
    edp: 8,
    peakP: 120,
    openP: 80,
    espvrSlope: 1,
    summary:
      "Baseline left ventricular loop representing healthy resting physiology with normal preload, afterload, and contractility.",
    vivaPearl:
      "Loop width = Stroke Volume (EDV − ESV). Area inside the loop = Stroke Work.",
  },
  {
    id: "preload",
    label: "↑ Preload",
    edv: 150,
    esv: 52,
    edp: 13,
    peakP: 128,
    openP: 82,
    espvrSlope: 1,
    summary:
      "Higher venous return or fluid loading stretches ventricular fibers (Frank–Starling mechanism), widening the loop rightward and boosting stroke volume.",
    vivaPearl:
      "Seen in IV fluid bolus or early mitral/aortic regurgitation. ESV barely moves if contractility is unchanged.",
  },
  {
    id: "afterload",
    label: "↑ Afterload",
    edv: 126,
    esv: 68,
    edp: 10,
    peakP: 152,
    openP: 108,
    espvrSlope: 1,
    summary:
      "Higher arterial resistance (hypertension or aortic stenosis) forces the LV to generate greater pressure before ejection, narrowing the loop and leaving higher ESV.",
    vivaPearl:
      "Loop becomes taller and narrower → higher peak wall stress, lower stroke volume, lower EF.",
  },
  {
    id: "contractility",
    label: "↑ Contractility",
    edv: 118,
    esv: 34,
    edp: 7,
    peakP: 136,
    openP: 82,
    espvrSlope: 1.45,
    summary:
      "Positive inotropy (exercise, dobutamine, sympathetic surge) steepens the ESPVR line, ejecting more blood down to a much smaller ESV.",
    vivaPearl:
      "Classic exam sign: leftward shift of the ESPVR slope with higher SV and higher EF.",
  },
  {
    id: "hfref",
    label: "Systolic HF (HFrEF)",
    edv: 168,
    esv: 118,
    edp: 22,
    peakP: 102,
    openP: 74,
    espvrSlope: 0.52,
    summary:
      "Impaired myocardial contractility flattens ESPVR and shifts the entire loop far right with elevated filling pressure (EDP) and markedly reduced EF.",
    vivaPearl:
      "Despite a huge EDV, SV falls to ~50 mL and EF drops below 40% (dilated, weak LV).",
  },
];

const PV_PHASES = [
  {
    id: "fill",
    label: "1. Ventricular Filling",
    range: [0, 0.25] as const,
    valves: "Mitral OPEN · Aortic CLOSED",
    sound: "S3/S4 (if abnormal)",
    note: "Passive filling then atrial kick increases LV volume from ESV up to EDV along the EDPVR curve.",
  },
  {
    id: "ivc",
    label: "2. Isovolumetric Contraction",
    range: [0.25, 0.5] as const,
    valves: "Both CLOSED",
    sound: "S1 ('Lub')",
    note: "Mitral valve snaps shut at EDV. Pressure rises steeply at constant volume until exceeding aortic pressure.",
  },
  {
    id: "eject",
    label: "3. Ventricular Ejection",
    range: [0.5, 0.75] as const,
    valves: "Aortic OPEN · Mitral CLOSED",
    sound: "Quiet (unless murmur)",
    note: "Aortic valve opens and blood is pumped into the aorta until LV pressure falls below aortic pressure at ESV.",
  },
  {
    id: "ivr",
    label: "4. Isovolumetric Relaxation",
    range: [0.75, 1] as const,
    valves: "Both CLOSED",
    sound: "S2 ('Dub')",
    note: "Aortic valve snaps shut at ESV. LV pressure drops rapidly at constant volume until falling below LA pressure.",
  },
] as const;

function volToX(v: number): number {
  // 0 mL -> 54, 190 mL -> 468
  return 54 + (Math.max(0, Math.min(190, v)) / 190) * 414;
}

function pressToY(p: number): number {
  // 0 mmHg -> 212, 170 mmHg -> 24
  return 212 - (Math.max(0, Math.min(170, p)) / 170) * 188;
}

function pointOnLoop(preset: LoopPreset, t: number): { x: number; y: number } {
  const { edv, esv, edp, peakP, openP } = preset;
  const xEsv = volToX(esv);
  const xEdv = volToX(edv);
  const yOpen = pressToY(openP);
  const yEndSys = pressToY(openP + 16);
  const yPeak = pressToY(peakP);
  const yFillStart = pressToY(Math.max(2, edp - 4));
  const yEdp = pressToY(edp);

  if (t < 0.25) {
    // Bottom filling curve (ESV -> EDV)
    const u = t / 0.25;
    const x = xEsv + (xEdv - xEsv) * u;
    const y = yFillStart + (yEdp - yFillStart) * Math.pow(u, 1.8);
    return { x, y };
  }
  if (t < 0.5) {
    // Right edge: IVC (EDV vertical up)
    const u = (t - 0.25) / 0.25;
    return { x: xEdv, y: yEdp + (yOpen - yEdp) * u };
  }
  if (t < 0.75) {
    // Top ejection dome (EDV -> ESV)
    const u = (t - 0.5) / 0.25;
    const x = xEdv + (xEsv - xEdv) * u;
    const arch = Math.sin(u * Math.PI);
    const linearY = yOpen + (yEndSys - yOpen) * u;
    const y = linearY - arch * (linearY - yPeak) * 1.15;
    return { x, y };
  }
  // Left edge: IVR (ESV vertical down)
  const u = (t - 0.75) / 0.25;
  return { x: xEsv, y: yEndSys + (yFillStart - yEndSys) * u };
}

function buildLoopPath(preset: LoopPreset): string {
  const steps = 120;
  const pts: string[] = [];
  for (let i = 0; i <= steps; i++) {
    const p = pointOnLoop(preset, i / steps);
    pts.push(`${i === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`);
  }
  return `${pts.join(" ")} Z`;
}

export function PressureVolumeLoopModule() {
  const [presetId, setPresetId] = useState<LoopPresetId>("normal");
  const [playing, setPlaying] = useState(true);
  const [t, setT] = useState(0.58);

  const tRef = useRef(0.58);
  const playRef = useRef(true);

  useEffect(() => {
    playRef.current = playing;
  }, [playing]);

  useEffect(() => {
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(80, now - last);
      last = now;
      if (playRef.current) {
        tRef.current = (tRef.current + dt / 4800) % 1;
        setT(tRef.current);
      }
      raf = window.requestAnimationFrame(tick);
    };
    raf = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(raf);
  }, []);

  const normal = LOOP_PRESETS[0];
  const preset =
    LOOP_PRESETS.find((item) => item.id === presetId) ?? LOOP_PRESETS[0];

  const sv = preset.edv - preset.esv;
  const ef = Math.round((sv / preset.edv) * 100);
  const normalSv = normal.edv - normal.esv;
  const normalEf = Math.round((normalSv / normal.edv) * 100);

  const normalPath = useMemo(() => buildLoopPath(normal), [normal]);
  const activePath = useMemo(() => buildLoopPath(preset), [preset]);
  const cursor = pointOnLoop(preset, t);

  const activePhase =
    PV_PHASES.find((p) => t >= p.range[0] && t < p.range[1]) ?? PV_PHASES[0];

  // ESPVR line passing near origin (V0 ≈ 10 mL) and top-left corner of active loop
  const espvrStart = { x: volToX(10), y: pressToY(0) };
  const topLeftX = volToX(preset.esv);
  const topLeftY = pressToY(preset.openP + 16);
  const espvrDx = topLeftX - espvrStart.x;
  const espvrDy = topLeftY - espvrStart.y;
  const espvrEnd = {
    x: espvrStart.x + espvrDx * 1.38,
    y: Math.max(24, espvrStart.y + espvrDy * 1.38),
  };

  return (
    <section
      id="pv-loop"
      className="mt-14 scroll-mt-24 border border-border bg-surface p-5 md:p-8"
    >
      <div className="flex flex-col gap-4 border-b border-border pb-5 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-[650px]">
          <div className="flex flex-wrap items-center gap-2">
            <span className="overline-label text-primary">
              Hemodynamics Lab
            </span>
            <Badge variant="brand" uppercase>
              Interactive
            </Badge>
          </div>
          <h2 className="mt-2 font-serif text-2xl md:text-[28px]">
            Left Ventricular Pressure–Volume Loop
          </h2>
          <p className="mt-2 text-[15px] leading-relaxed text-text-secondary">
            See how preload, afterload, contractility, and systolic heart
            failure reshape the LV pressure–volume loop compared with a dashed
            normal baseline.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setPlaying((p) => !p)}
          className="inline-flex min-h-[40px] shrink-0 items-center justify-center gap-1.5 border border-primary bg-primary-bg px-4 text-xs font-semibold text-text-on-primary hover:bg-primary-bg-hover"
        >
          {playing ? (
            <>
              <PauseIcon width={14} height={14} />
              <span>Pause loop</span>
            </>
          ) : (
            <>
              <PlayIcon width={14} height={14} />
              <span>Play loop</span>
            </>
          )}
        </button>
      </div>

      {/* Preset Selector */}
      <div
        role="group"
        aria-label="Hemodynamic condition presets"
        className="mt-5 flex flex-wrap gap-2"
      >
        {LOOP_PRESETS.map((item) => {
          const active = item.id === presetId;
          return (
            <button
              key={item.id}
              type="button"
              aria-pressed={active}
              onClick={() => setPresetId(item.id)}
              className={`min-h-[38px] border px-3.5 text-xs font-semibold transition-colors ${
                active
                  ? "border-primary-bg bg-primary-bg text-text-on-primary"
                  : "border-border bg-background text-text-primary hover:border-primary hover:text-primary"
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* SVG Loop */}
        <div className="border border-border bg-background p-3 sm:p-4 lg:col-span-7">
          <svg
            viewBox="0 0 492 250"
            className="w-full"
            role="img"
            aria-label={`Left ventricular pressure-volume loop showing ${preset.label} condition`}
          >
            {/* Grid */}
            {[40, 80, 120, 160].map((p) => {
              const y = pressToY(p);
              return (
                <g key={p}>
                  <line
                    x1="54"
                    y1={y}
                    x2="468"
                    y2={y}
                    stroke="var(--color-ecg-grid-minor)"
                    strokeWidth="1"
                  />
                  <text
                    x="48"
                    y={y + 4}
                    textAnchor="end"
                    fontSize="10"
                    fill="var(--color-text-secondary)"
                  >
                    {p}
                  </text>
                </g>
              );
            })}
            {[40, 80, 120, 160].map((v) => {
              const x = volToX(v);
              return (
                <g key={v}>
                  <line
                    x1={x}
                    y1="24"
                    x2={x}
                    y2="212"
                    stroke="var(--color-ecg-grid-minor)"
                    strokeWidth="1"
                  />
                  <text
                    x={x}
                    y="228"
                    textAnchor="middle"
                    fontSize="10"
                    fill="var(--color-text-secondary)"
                  >
                    {v}
                  </text>
                </g>
              );
            })}

            {/* Axes */}
            <line
              x1="54"
              y1="24"
              x2="54"
              y2="212"
              stroke="var(--color-border-strong)"
              strokeWidth="1.2"
            />
            <line
              x1="54"
              y1="212"
              x2="468"
              y2="212"
              stroke="var(--color-border-strong)"
              strokeWidth="1.2"
            />

            {/* ESPVR Line */}
            <line
              x1={espvrStart.x}
              y1={espvrStart.y}
              x2={espvrEnd.x}
              y2={espvrEnd.y}
              stroke="var(--color-info)"
              strokeWidth="1.4"
              strokeDasharray="4 3"
              opacity="0.8"
            />
            <text
              x={espvrEnd.x + 4}
              y={espvrEnd.y + 4}
              fontSize="9"
              fontWeight="600"
              fill="var(--color-info)"
            >
              ESPVR
            </text>

            {/* Ghost Normal Baseline */}
            {presetId !== "normal" && (
              <path
                d={normalPath}
                fill="none"
                stroke="var(--color-text-secondary)"
                strokeWidth="1.8"
                strokeDasharray="5 4"
                opacity="0.55"
              />
            )}

            {/* Active Loop */}
            <path
              d={activePath}
              fill="var(--color-primary-tint)"
              fillOpacity="0.6"
              stroke="var(--color-primary)"
              strokeWidth="2.6"
            />

            {/* Key corner markers: ESV / EDV */}
            <text
              x={volToX(preset.esv)}
              y="206"
              textAnchor="middle"
              fontSize="9"
              fontWeight="700"
              fill="var(--color-primary)"
            >
              ESV
            </text>
            <text
              x={volToX(preset.edv)}
              y="206"
              textAnchor="middle"
              fontSize="9"
              fontWeight="700"
              fill="var(--color-primary)"
            >
              EDV
            </text>

            {/* Traveling cardiac cycle cursor */}
            <circle
              cx={cursor.x}
              cy={cursor.y}
              r="9"
              fill="var(--color-primary)"
              opacity="0.22"
            />
            <circle
              cx={cursor.x}
              cy={cursor.y}
              r="4.5"
              fill="var(--color-primary)"
              stroke="var(--color-surface)"
              strokeWidth="1.5"
            />

            {/* Axis labels */}
            <text
              x="261"
              y="245"
              textAnchor="middle"
              fontSize="10"
              fill="var(--color-text-secondary)"
            >
              Left Ventricular Volume (mL)
            </text>
            <text
              x="14"
              y="118"
              transform="rotate(-90 14 118)"
              textAnchor="middle"
              fontSize="10"
              fill="var(--color-text-secondary)"
            >
              LV Pressure (mmHg)
            </text>
          </svg>

          {/* Phase Scrubber */}
          <div className="mt-3 grid grid-cols-2 gap-1.5 sm:grid-cols-4">
            {PV_PHASES.map((phase) => {
              const active = phase.id === activePhase.id;
              return (
                <button
                  key={phase.id}
                  type="button"
                  onClick={() => {
                    const mid = (phase.range[0] + phase.range[1]) / 2;
                    setPlaying(false);
                    tRef.current = mid;
                    setT(mid);
                  }}
                  className={`border px-2 py-2 text-[11px] font-semibold leading-tight transition-colors ${
                    active
                      ? "border-primary bg-primary-tint text-primary"
                      : "border-border bg-surface text-text-secondary hover:border-primary hover:text-text-primary"
                  }`}
                >
                  {phase.label.replace(/^[0-9]+\.\s*/, "")}
                </button>
              );
            })}
          </div>
        </div>

        {/* Live Telemetry & Viva Explanation */}
        <div className="flex flex-col gap-4 lg:col-span-5">
          <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-2">
            {[
              { label: "EDV", value: `${preset.edv} mL`, sub: "Preload proxy" },
              { label: "ESV", value: `${preset.esv} mL`, sub: "End-systolic vol" },
              {
                label: "Stroke Vol (SV)",
                value: `${sv} mL`,
                sub:
                  presetId === "normal"
                    ? "EDV − ESV"
                    : `${sv >= normalSv ? "+" : ""}${sv - normalSv} mL vs normal`,
              },
              {
                label: "Ejection Fraction",
                value: `${ef}%`,
                sub:
                  presetId === "normal"
                    ? "Normal 55–70%"
                    : `${ef >= normalEf ? "+" : ""}${ef - normalEf}% vs normal`,
              },
              { label: "Peak LVP", value: `${preset.peakP} mmHg`, sub: "Systolic peak" },
              { label: "LVEDP", value: `${preset.edp} mmHg`, sub: "Filling pressure" },
            ].map((stat) => (
              <div
                key={stat.label}
                className="border border-border bg-background p-3"
              >
                <dt className="overline-label text-[10px] text-text-secondary">
                  {stat.label}
                </dt>
                <dd className="mt-1 font-serif text-xl font-bold text-text-primary">
                  {stat.value}
                </dd>
                <p className="mt-0.5 text-[11px] text-text-secondary">
                  {stat.sub}
                </p>
              </div>
            ))}
          </dl>

          <div className="border border-border border-l-4 border-l-primary bg-background p-4">
            <p className="overline-label text-primary">{activePhase.label}</p>
            <p className="mt-1 text-xs font-semibold text-text-primary">
              {activePhase.valves} · {activePhase.sound}
            </p>
            <p className="mt-2 text-sm leading-relaxed text-text-secondary">
              {activePhase.note}
            </p>
          </div>

          <div className="border border-border bg-background p-4 text-sm">
            <p className="font-semibold text-text-primary">{preset.label}</p>
            <p className="mt-1 text-text-secondary">{preset.summary}</p>
            <p className="mt-2 border-t border-border pt-2 text-xs text-text-secondary">
              <strong className="text-primary">Viva pearl:</strong>{" "}
              {preset.vivaPearl}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
