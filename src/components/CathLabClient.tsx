"use client";

import { useMemo, useState } from "react";
import { Badge } from "@/components/Badge";
import { Callout } from "@/components/Callout";

type CathPresetId =
  | "normal"
  | "tamponade"
  | "constrictive"
  | "as"
  | "ms"
  | "phtn";

interface ChamberRange {
  id: "RA" | "RV" | "PA" | "PCWP" | "LV" | "Ao";
  label: string;
  normal: string;
  current: string;
  peak: number;
  low: number;
  note: string;
}

interface CathPreset {
  id: CathPresetId;
  label: string;
  short: string;
  badge: string;
  summary: string;
  hallmark: string;
  chambers: ChamberRange[];
  sample: (t: number) => number; // Pressure mmHg across pullback t in [0..1]
}

const PULLBACK_SEGMENTS = [
  { id: "RA", label: "RA", start: 0, end: 0.16 },
  { id: "RV", label: "RV", start: 0.16, end: 0.34 },
  { id: "PA", label: "PA", start: 0.34, end: 0.52 },
  { id: "PCWP", label: "PCWP", start: 0.52, end: 0.67 },
  { id: "LV", label: "LV", start: 0.67, end: 0.84 },
  { id: "Ao", label: "Aorta", start: 0.84, end: 1 },
] as const;

function baseWave(
  t: number,
  cfg: {
    raMean: number;
    rvSys: number;
    rvEdp: number;
    paSys: number;
    paDia: number;
    pcwp: number;
    lvSys: number;
    lvEdp: number;
    aoSys: number;
    aoDia: number;
    dipAndPlateau?: boolean;
  }
): number {
  const pulse = (u: number, sharp = 2) =>
    Math.pow(Math.max(0, Math.sin(u * Math.PI)), sharp);

  if (t < 0.16) {
    // RA: a, c, v waves
    const u = (t / 0.16) * 2;
    const wave =
      Math.sin(u * Math.PI * 2) * 1.8 + Math.cos(u * Math.PI * 4) * 0.9;
    return cfg.raMean + wave;
  }
  if (t < 0.34) {
    // RV
    const u = ((t - 0.16) / 0.18) * 2 % 1;
    if (cfg.dipAndPlateau) {
      if (u < 0.38) return cfg.rvEdp + (cfg.rvSys - cfg.rvEdp) * pulse(u / 0.38, 1.8);
      if (u < 0.52) return 2; // sharp early diastolic dip!
      return cfg.rvEdp; // flat high plateau!
    }
    if (u < 0.42) return cfg.rvEdp + (cfg.rvSys - cfg.rvEdp) * pulse(u / 0.42, 1.6);
    return cfg.rvEdp * (0.4 + 0.6 * ((u - 0.42) / 0.58));
  }
  if (t < 0.52) {
    // PA with dicrotic notch
    const u = ((t - 0.34) / 0.18) * 2 % 1;
    if (u < 0.38) return cfg.paDia + (cfg.paSys - cfg.paDia) * pulse(u / 0.38, 1.4);
    const dicrotic = u > 0.4 && u < 0.48 ? 2.5 * Math.sin(((u - 0.4) / 0.08) * Math.PI) : 0;
    const decay = Math.exp(-((u - 0.38) / 0.62) * 1.6);
    return cfg.paDia + (cfg.paSys - cfg.paDia) * 0.35 * decay + dicrotic;
  }
  if (t < 0.67) {
    // PCWP (mirrors LA)
    const u = (t - 0.52) / 0.15;
    return cfg.pcwp + 2.5 * Math.sin(u * Math.PI * 4) + 1.2 * Math.cos(u * Math.PI * 8);
  }
  if (t < 0.84) {
    // LV
    const u = ((t - 0.67) / 0.17) * 2 % 1;
    if (cfg.dipAndPlateau) {
      if (u < 0.38) return cfg.lvEdp + (cfg.lvSys - cfg.lvEdp) * pulse(u / 0.38, 1.8);
      if (u < 0.52) return 4;
      return cfg.lvEdp;
    }
    if (u < 0.42) return cfg.lvEdp + (cfg.lvSys - cfg.lvEdp) * pulse(u / 0.42, 1.5);
    return cfg.lvEdp * (0.4 + 0.6 * ((u - 0.42) / 0.58));
  }
  // Aorta with dicrotic notch
  const u = ((t - 0.84) / 0.16) * 2 % 1;
  if (u < 0.38) return cfg.aoDia + (cfg.aoSys - cfg.aoDia) * pulse(u / 0.38, 1.3);
  const dicrotic = u > 0.4 && u < 0.48 ? 6 * Math.sin(((u - 0.4) / 0.08) * Math.PI) : 0;
  const decay = Math.exp(-((u - 0.38) / 0.62) * 1.5);
  return cfg.aoDia + (cfg.aoSys - cfg.aoDia) * 0.38 * decay + dicrotic;
}

const CATH_PRESETS: readonly CathPreset[] = [
  {
    id: "normal",
    label: "Normal Pullback",
    short: "Normal",
    badge: "Physiological",
    summary:
      "Classic right-to-left heart catheterization pullback pressures. Notice systolic equalization between RV/PA and LV/Ao, and low normal diastolic pressures.",
    hallmark: "No systolic gradient across pulmonic or aortic valves; mean RA ≈ 4 mmHg, PCWP ≈ 9 mmHg.",
    chambers: [
      { id: "RA", label: "Right Atrium", normal: "2–6 mmHg", current: "4 mmHg", peak: 6, low: 2, note: "a, c, v waves" },
      { id: "RV", label: "Right Ventricle", normal: "15–30 / 2–8", current: "25 / 4", peak: 25, low: 4, note: "Low filling pressure" },
      { id: "PA", label: "Pulmonary Artery", normal: "15–30 / 8–12", current: "25 / 10", peak: 25, low: 10, note: "Mean ≈ 15 mmHg" },
      { id: "PCWP", label: "Wedge (PCWP)", normal: "6–12 mmHg", current: "9 mmHg", peak: 12, low: 6, note: "LA pressure proxy" },
      { id: "LV", label: "Left Ventricle", normal: "100–140 / 4–12", current: "120 / 8", peak: 120, low: 8, note: "Rapid systolic rise" },
      { id: "Ao", label: "Aorta", normal: "100–140 / 60–90", current: "120 / 80", peak: 120, low: 80, note: "Dicrotic notch" },
    ],
    sample: (t) =>
      baseWave(t, {
        raMean: 4,
        rvSys: 25,
        rvEdp: 4,
        paSys: 25,
        paDia: 10,
        pcwp: 9,
        lvSys: 120,
        lvEdp: 8,
        aoSys: 120,
        aoDia: 80,
      }),
  },
  {
    id: "tamponade",
    label: "Cardiac Tamponade",
    short: "Tamponade",
    badge: "Emergency",
    summary:
      "Elevated pericardial pressure compresses all four chambers evenly, causing diastolic pressure equalization across RA, RVEDP, PADP, PCWP, and LVEDP.",
    hallmark: "Equalization of diastolic pressures (~18–20 mmHg) + blunted y-descent + pulsus paradoxus.",
    chambers: [
      { id: "RA", label: "Right Atrium", normal: "2–6", current: "18 mmHg", peak: 20, low: 16, note: "Prominent x, blunted y" },
      { id: "RV", label: "Right Ventricle", normal: "15–30 / 2–8", current: "32 / 18", peak: 32, low: 18, note: "Elevated EDP" },
      { id: "PA", label: "Pulmonary Artery", normal: "15–30 / 8–12", current: "32 / 19", peak: 32, low: 19, note: "Diastolic equalized" },
      { id: "PCWP", label: "Wedge (PCWP)", normal: "6–12", current: "19 mmHg", peak: 21, low: 17, note: "Equal to RA" },
      { id: "LV", label: "Left Ventricle", normal: "100–140 / 4–12", current: "92 / 19", peak: 92, low: 19, note: "Low systolic, high EDP" },
      { id: "Ao", label: "Aorta", normal: "100–140 / 60–90", current: "92 / 64", peak: 92, low: 64, note: "Hypotension" },
    ],
    sample: (t) =>
      baseWave(t, {
        raMean: 18,
        rvSys: 32,
        rvEdp: 18,
        paSys: 32,
        paDia: 19,
        pcwp: 19,
        lvSys: 92,
        lvEdp: 19,
        aoSys: 92,
        aoDia: 64,
      }),
  },
  {
    id: "constrictive",
    label: "Constrictive Pericarditis",
    short: "Constrictive",
    badge: "Classic sign",
    summary:
      "Rigid calcified pericardium permits rapid early diastolic filling followed by an abrupt halt, forming the classic dip-and-plateau ('square-root sign').",
    hallmark: "Square-root sign in RV/LV tracings + deep rapid y-descent (Friedreich's sign) + equalization.",
    chambers: [
      { id: "RA", label: "Right Atrium", normal: "2–6", current: "16 mmHg", peak: 19, low: 13, note: "W/M wave pattern" },
      { id: "RV", label: "Right Ventricle", normal: "15–30 / 2–8", current: "34 / 16", peak: 34, low: 16, note: "Square-root sign!" },
      { id: "PA", label: "Pulmonary Artery", normal: "15–30 / 8–12", current: "34 / 17", peak: 34, low: 17, note: "Equalized diastolic" },
      { id: "PCWP", label: "Wedge (PCWP)", normal: "6–12", current: "17 mmHg", peak: 19, low: 15, note: "Equal to RA" },
      { id: "LV", label: "Left Ventricle", normal: "100–140 / 4–12", current: "110 / 17", peak: 110, low: 17, note: "Dip-and-plateau" },
      { id: "Ao", label: "Aorta", normal: "100–140 / 60–90", current: "110 / 74", peak: 110, low: 74, note: "Preserved" },
    ],
    sample: (t) =>
      baseWave(t, {
        raMean: 16,
        rvSys: 34,
        rvEdp: 16,
        paSys: 34,
        paDia: 17,
        pcwp: 17,
        lvSys: 110,
        lvEdp: 17,
        aoSys: 110,
        aoDia: 74,
        dipAndPlateau: true,
      }),
  },
  {
    id: "as",
    label: "Severe Aortic Stenosis",
    short: "Aortic Stenosis",
    badge: "Systolic gradient",
    summary:
      "Fixed obstruction across the aortic valve forces LV systolic pressure far higher than aortic systolic pressure (large peak-to-peak gradient on pullback).",
    hallmark: "LV–Ao peak-to-peak systolic gradient ≥ 40 mmHg (severe AS); elevated LVEDP.",
    chambers: [
      { id: "RA", label: "Right Atrium", normal: "2–6", current: "6 mmHg", peak: 8, low: 4, note: "Usually normal" },
      { id: "RV", label: "Right Ventricle", normal: "15–30 / 2–8", current: "30 / 6", peak: 30, low: 6, note: "Mild rise" },
      { id: "PA", label: "Pulmonary Artery", normal: "15–30 / 8–12", current: "30 / 14", peak: 30, low: 14, note: "Secondary rise" },
      { id: "PCWP", label: "Wedge (PCWP)", normal: "6–12", current: "16 mmHg", peak: 18, low: 13, note: "Stiff hypertrophied LV" },
      { id: "LV", label: "Left Ventricle", normal: "100–140 / 4–12", current: "172 / 18", peak: 172, low: 18, note: "Very high peak!" },
      { id: "Ao", label: "Aorta", normal: "100–140 / 60–90", current: "110 / 70", peak: 110, low: 70, note: "62 mmHg gradient!" },
    ],
    sample: (t) =>
      baseWave(t, {
        raMean: 6,
        rvSys: 30,
        rvEdp: 6,
        paSys: 30,
        paDia: 14,
        pcwp: 16,
        lvSys: 172,
        lvEdp: 18,
        aoSys: 110,
        aoDia: 70,
      }),
  },
  {
    id: "ms",
    label: "Mitral Stenosis",
    short: "Mitral Stenosis",
    badge: "Diastolic gradient",
    summary:
      "Elevated PCWP/LA pressure persists above LV diastolic pressure throughout diastole, creating a diastolic transmitral gradient and secondary pulmonary hypertension.",
    hallmark: "PCWP (≈24 mmHg) significantly exceeds LVEDP (≈8 mmHg); mean gradient > 10 mmHg = severe.",
    chambers: [
      { id: "RA", label: "Right Atrium", normal: "2–6", current: "8 mmHg", peak: 10, low: 5, note: "Mildly elevated" },
      { id: "RV", label: "Right Ventricle", normal: "15–30 / 2–8", current: "52 / 8", peak: 52, low: 8, note: "RV strain" },
      { id: "PA", label: "Pulmonary Artery", normal: "15–30 / 8–12", current: "52 / 26", peak: 52, low: 26, note: "Post-capillary PHTN" },
      { id: "PCWP", label: "Wedge (PCWP)", normal: "6–12", current: "24 mmHg", peak: 28, low: 20, note: "High transmitral drop!" },
      { id: "LV", label: "Left Ventricle", normal: "100–140 / 4–12", current: "114 / 8", peak: 114, low: 8, note: "Normal low LVEDP" },
      { id: "Ao", label: "Aorta", normal: "100–140 / 60–90", current: "114 / 76", peak: 114, low: 76, note: "No LV–Ao gradient" },
    ],
    sample: (t) =>
      baseWave(t, {
        raMean: 8,
        rvSys: 52,
        rvEdp: 8,
        paSys: 52,
        paDia: 26,
        pcwp: 24,
        lvSys: 114,
        lvEdp: 8,
        aoSys: 114,
        aoDia: 76,
      }),
  },
  {
    id: "phtn",
    label: "Pulmonary Hypertension",
    short: "Pulm. HTN",
    badge: "Pre-capillary",
    summary:
      "Markedly elevated PA mean pressure (> 20 mmHg) with normal PCWP (≤ 15 mmHg) defines pre-capillary pulmonary arterial hypertension.",
    hallmark: "High RV & PA systolic pressure (e.g., 70/32 mmHg) with normal PCWP (~9 mmHg).",
    chambers: [
      { id: "RA", label: "Right Atrium", normal: "2–6", current: "10 mmHg", peak: 13, low: 7, note: "Elevated RV overload" },
      { id: "RV", label: "Right Ventricle", normal: "15–30 / 2–8", current: "72 / 10", peak: 72, low: 10, note: "Severe RV pressure" },
      { id: "PA", label: "Pulmonary Artery", normal: "15–30 / 8–12", current: "72 / 32", peak: 72, low: 32, note: "mPAP ≈ 45 mmHg!" },
      { id: "PCWP", label: "Wedge (PCWP)", normal: "6–12", current: "9 mmHg", peak: 12, low: 6, note: "Normal (pre-capillary)" },
      { id: "LV", label: "Left Ventricle", normal: "100–140 / 4–12", current: "118 / 8", peak: 118, low: 8, note: "Normal" },
      { id: "Ao", label: "Aorta", normal: "100–140 / 60–90", current: "118 / 76", peak: 118, low: 76, note: "Normal" },
    ],
    sample: (t) =>
      baseWave(t, {
        raMean: 10,
        rvSys: 72,
        rvEdp: 10,
        paSys: 72,
        paDia: 32,
        pcwp: 9,
        lvSys: 118,
        lvEdp: 8,
        aoSys: 118,
        aoDia: 76,
      }),
  },
];

function pToY(mmhg: number): number {
  // 0 -> 208, 185 -> 20
  const c = Math.max(0, Math.min(185, mmhg));
  return 208 - (c / 185) * 188;
}

export function CathLabClient() {
  const [presetId, setPresetId] = useState<CathPresetId>("normal");
  const [activeChamber, setActiveChamber] =
    useState<ChamberRange["id"]>("LV");

  const preset =
    CATH_PRESETS.find((p) => p.id === presetId) ?? CATH_PRESETS[0];

  const tracePath = useMemo(() => {
    const steps = 260;
    const pts: string[] = [];
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const x = 44 + t * 500;
      const y = pToY(preset.sample(t));
      pts.push(`${i === 0 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)}`);
    }
    return pts.join(" ");
  }, [preset]);

  const selectedInfo =
    preset.chambers.find((c) => c.id === activeChamber) ?? preset.chambers[4];

  return (
    <div className="space-y-8">
      {/* Condition Tabs */}
      <div className="border border-border bg-surface p-5 md:p-6">
        <p className="overline-label text-primary">
          Select hemodynamic pathology
        </p>
        <div
          role="group"
          aria-label="Cath lab hemodynamic presets"
          className="mt-3 flex flex-wrap gap-2"
        >
          {CATH_PRESETS.map((item) => {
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
                {item.short}
              </button>
            );
          })}
        </div>
      </div>

      {/* Pullback Waveform SVG */}
      <div className="border border-border bg-surface p-4 md:p-6">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-serif text-xl md:text-2xl">{preset.label}</h2>
            <p className="mt-1 text-xs text-text-secondary">
              Right-to-Left Pullback Tracing: RA → RV → PA → PCWP → LV → Aorta
            </p>
          </div>
          <Badge variant="brand" uppercase>
            {preset.badge}
          </Badge>
        </div>

        <div className="border border-border bg-background p-2 sm:p-4">
          <svg
            viewBox="0 0 564 236"
            className="w-full"
            role="img"
            aria-label={`Catheter pullback pressure tracing for ${preset.label}`}
          >
            {/* Horizontal pressure scale lines */}
            {[0, 20, 40, 80, 120, 160].map((val) => {
              const y = pToY(val);
              return (
                <g key={val}>
                  <line
                    x1="44"
                    y1={y}
                    x2="544"
                    y2={y}
                    stroke="var(--color-ecg-grid-minor)"
                    strokeWidth="1"
                  />
                  <text
                    x="38"
                    y={y + 4}
                    textAnchor="end"
                    fontSize="10"
                    fill="var(--color-text-secondary)"
                  >
                    {val}
                  </text>
                </g>
              );
            })}

            {/* Chamber highlight bands */}
            {PULLBACK_SEGMENTS.map((seg) => {
              const x1 = 44 + seg.start * 500;
              const width = (seg.end - seg.start) * 500;
              const active = seg.id === activeChamber;
              return (
                <g
                  key={seg.id}
                  onClick={() => setActiveChamber(seg.id)}
                  style={{ cursor: "pointer" }}
                >
                  <rect
                    x={x1}
                    y="20"
                    width={width}
                    height="188"
                    fill={active ? "var(--color-primary-tint)" : "transparent"}
                    opacity="0.5"
                  />
                  <line
                    x1={x1}
                    y1="20"
                    x2={x1}
                    y2="208"
                    stroke="var(--color-border)"
                    strokeDasharray="3 3"
                    strokeWidth="1"
                  />
                  <text
                    x={x1 + width / 2}
                    y="226"
                    textAnchor="middle"
                    fontSize="11"
                    fontWeight={active ? "700" : "600"}
                    fill={
                      active
                        ? "var(--color-primary)"
                        : "var(--color-text-secondary)"
                    }
                  >
                    {seg.label}
                  </text>
                </g>
              );
            })}

            {/* Waveform */}
            <path
              d={tracePath}
              fill="none"
              stroke="var(--color-primary)"
              strokeWidth="2.4"
            />

            {/* Y axis label */}
            <text
              x="12"
              y="114"
              transform="rotate(-90 12 114)"
              textAnchor="middle"
              fontSize="10"
              fill="var(--color-text-secondary)"
            >
              Pressure (mmHg)
            </text>
          </svg>
        </div>

        {/* Interactive Chamber Cards */}
        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {preset.chambers.map((ch) => {
            const active = ch.id === activeChamber;
            return (
              <button
                key={ch.id}
                type="button"
                onClick={() => setActiveChamber(ch.id)}
                className={`border p-3 text-left transition-colors ${
                  active
                    ? "border-primary bg-primary-tint"
                    : "border-border bg-background hover:border-primary"
                }`}
              >
                <p className="overline-label text-[10px] text-primary">
                  {ch.id}
                </p>
                <p className="mt-1 font-serif text-base font-bold text-text-primary">
                  {ch.current}
                </p>
                <p className="mt-0.5 text-[10px] text-text-secondary">
                  Norm: {ch.normal}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Interpretation + Selected Chamber Detail */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="border border-border border-l-4 border-l-primary bg-surface p-6 lg:col-span-7">
          <p className="overline-label text-primary">Diagnostic hallmark</p>
          <p className="mt-2 text-base font-semibold text-text-primary">
            {preset.hallmark}
          </p>
          <p className="mt-3 text-sm leading-relaxed text-text-secondary">
            {preset.summary}
          </p>
        </div>

        <div className="border border-border bg-surface p-6 lg:col-span-5">
          <p className="overline-label text-text-secondary">Selected chamber</p>
          <h3 className="mt-1 font-serif text-xl">{selectedInfo.label}</h3>
          <p className="mt-2 text-sm text-text-primary">
            <strong>Current:</strong> {selectedInfo.current}{" "}
            <span className="text-text-secondary">
              (Normal: {selectedInfo.normal})
            </span>
          </p>
          <p className="mt-2 text-sm text-text-secondary">
            {selectedInfo.note}
          </p>
        </div>
      </div>

      <Callout type="caution" title="Educational simulation only">
        Schematic pressure waveforms illustrate textbook hemodynamic patterns
        for B.Sc. Cardiac Care Technology exams. Not for clinical catheterization
        interpretation or patient management.
      </Callout>
    </div>
  );
}
