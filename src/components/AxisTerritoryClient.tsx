"use client";

import { useState } from "react";
import { Badge } from "@/components/Badge";

type TerritoryId = "anterior" | "lateral" | "inferior" | "posterior" | "septal";

interface TerritoryInfo {
  id: TerritoryId;
  label: string;
  artery: string;
  wall: string;
  steLeads: string[];
  reciprocal: string[];
  pearl: string;
}

const TERRITORIES: readonly TerritoryInfo[] = [
  {
    id: "septal",
    label: "Septal",
    artery: "LAD (Septal perforators)",
    wall: "Interventricular septum",
    steLeads: ["V1", "V2"],
    reciprocal: ["II", "III", "aVF"],
    pearl: "Often pairs with anterior wall involvement (V1–V4 anteroseptal STEMI).",
  },
  {
    id: "anterior",
    label: "Anterior",
    artery: "LAD (Left Anterior Descending)",
    wall: "Anterior LV wall",
    steLeads: ["V1", "V2", "V3", "V4"],
    reciprocal: ["II", "III", "aVF"],
    pearl: "Watch for conduction defects (RBBB/bifascicular block) and cardiogenic shock.",
  },
  {
    id: "lateral",
    label: "Lateral",
    artery: "LCx (Left Circumflex) / Diagonal",
    wall: "Lateral LV wall",
    steLeads: ["I", "aVL", "V5", "V6"],
    reciprocal: ["II", "III", "aVF"],
    pearl: "High lateral STEMI isolates I and aVL; often subtle with reciprocal III depression.",
  },
  {
    id: "inferior",
    label: "Inferior",
    artery: "RCA (85%) or LCx (15%)",
    wall: "Inferior LV wall (diaphragmatic)",
    steLeads: ["II", "III", "aVF"],
    reciprocal: ["I", "aVL"],
    pearl: "STE III > II + depression in I/aVL points strongly to RCA! Always obtain V4R for RVMI.",
  },
  {
    id: "posterior",
    label: "Posterior",
    artery: "PDA (RCA) or LCx",
    wall: "Posterior LV wall",
    steLeads: ["V7", "V8", "V9"],
    reciprocal: ["V1", "V2", "V3"],
    pearl: "Tall broad R wave + ST depression in V1–V3 on standard 12-lead = mirror image of posterior STEMI.",
  },
];

const STANDARD_LEADS = [
  "I",
  "aVR",
  "V1",
  "V4",
  "II",
  "aVL",
  "V2",
  "V5",
  "III",
  "aVF",
  "V3",
  "V6",
] as const;

const HEX_ANGLES = [
  { deg: 0, label: "I (0°)" },
  { deg: 30, label: "+30°" },
  { deg: 60, label: "II (+60°)" },
  { deg: 90, label: "aVF (+90°)" },
  { deg: 120, label: "III (+120°)" },
  { deg: 150, label: "+150°" },
  { deg: 180, label: "±180°" },
  { deg: -150, label: "−150°" },
  { deg: -120, label: "−120°" },
  { deg: -90, label: "−90°" },
  { deg: -60, label: "−60°" },
  { deg: -30, label: "aVL (−30°)" },
] as const;

function classifyAxis(deg: number): {
  label: string;
  badge: "success" | "warning" | "error";
  causes: string;
} {
  if (deg >= -30 && deg <= 90) {
    return {
      label: "Normal Axis",
      badge: "success",
      causes:
        "Normal adult heart orientation (−30° to +90°). Both Lead I and Lead II are predominantly positive.",
    };
  }
  if (deg < -30 && deg >= -90) {
    return {
      label: "Left Axis Deviation (LAD)",
      badge: "warning",
      causes: "LVH, LAFB, inferior MI, LBBB, paced RV rhythm, obesity / elevated diaphragm.",
    };
  }
  if (deg > 90 && deg <= 180) {
    return {
      label: "Right Axis Deviation (RAD)",
      badge: "warning",
      causes: "RVH, LPFB, lateral MI, PE (acute cor pulmonale), COPD, normal in young/tall adults.",
    };
  }
  return {
    label: "Extreme (Northwest) Axis",
    badge: "error",
    causes: "Ventricular tachycardia (VT), severe RVH, hyperkalemia, lead reversal (check arms!).",
  };
}

function leadPolarity(axisDeg: number, leadDeg: number): "Positive (+)" | "Negative (−)" | "Equiphasic (±)" {
  let diff = Math.abs(axisDeg - leadDeg);
  if (diff > 180) diff = 360 - diff;
  if (diff >= 80 && diff <= 100) return "Equiphasic (±)";
  return diff < 80 ? "Positive (+)" : "Negative (−)";
}

export function AxisTerritoryClient() {
  const [angle, setAngle] = useState(45);
  const [territoryId, setTerritoryId] = useState<TerritoryId>("inferior");

  const axisInfo = classifyAxis(angle);
  const territory =
    TERRITORIES.find((t) => t.id === territoryId) ?? TERRITORIES[0];

  const rad = (angle * Math.PI) / 180;
  const cx = 150;
  const cy = 150;
  const needleLen = 96;
  const nx = cx + needleLen * Math.cos(rad);
  const ny = cy + needleLen * Math.sin(rad);

  const leadI = leadPolarity(angle, 0);
  const leadII = leadPolarity(angle, 60);
  const leadAVF = leadPolarity(angle, 90);

  return (
    <div className="space-y-12">
      {/* PART 1: Hexaxial Axis Wheel */}
      <section className="border border-border bg-surface p-5 md:p-8">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-border pb-4">
          <div>
            <p className="overline-label text-primary">Part 1 · Hexaxial Wheel</p>
            <h2 className="mt-1 font-serif text-2xl">Mean QRS Axis Explorer</h2>
          </div>
          <Badge variant={axisInfo.badge} uppercase>
            {axisInfo.label}
          </Badge>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
          <div className="flex flex-col items-center lg:col-span-5">
            <svg
              viewBox="0 0 300 300"
              className="w-full max-w-[300px]"
              role="img"
              aria-label={`Hexaxial ECG axis wheel pointing to ${angle} degrees`}
            >
              {/* Normal sector arc (-30 to +90 deg) */}
              <path
                d={`M ${cx} ${cy} L ${cx + 108 * Math.cos((-30 * Math.PI) / 180)} ${cy + 108 * Math.sin((-30 * Math.PI) / 180)} A 108 108 0 0 1 ${cx} ${cy + 108} Z`}
                fill="var(--color-success-tint)"
                opacity="0.7"
              />

              {/* Outer ring */}
              <circle
                cx={cx}
                cy={cy}
                r="108"
                fill="none"
                stroke="var(--color-border-strong)"
                strokeWidth="1.5"
              />

              {/* Reference axes */}
              {[0, 30, 60, 90, 120, 150].map((d) => {
                const r = (d * Math.PI) / 180;
                return (
                  <line
                    key={d}
                    x1={cx - 108 * Math.cos(r)}
                    y1={cy - 108 * Math.sin(r)}
                    x2={cx + 108 * Math.cos(r)}
                    y2={cy + 108 * Math.sin(r)}
                    stroke="var(--color-border)"
                    strokeDasharray="3 3"
                    strokeWidth="1"
                  />
                );
              })}

              {/* Labels */}
              {HEX_ANGLES.map((item) => {
                const r = (item.deg * Math.PI) / 180;
                const lx = cx + 128 * Math.cos(r);
                const ly = cy + 128 * Math.sin(r);
                return (
                  <text
                    key={item.deg}
                    x={lx}
                    y={ly + 3}
                    textAnchor="middle"
                    fontSize="9"
                    fontWeight="600"
                    fill="var(--color-text-secondary)"
                  >
                    {item.label}
                  </text>
                );
              })}

              {/* Active axis vector needle */}
              <line
                x1={cx}
                y1={cy}
                x2={nx}
                y2={ny}
                stroke="var(--color-primary)"
                strokeWidth="3.5"
              />
              <circle cx={nx} cy={ny} r="6" fill="var(--color-primary)" />
              <circle cx={cx} cy={cy} r="5" fill="var(--color-text-primary)" />
            </svg>
          </div>

          <div className="space-y-5 lg:col-span-7">
            <div>
              <div className="flex items-center justify-between text-sm font-semibold">
                <span className="text-text-primary">QRS Axis Angle</span>
                <span className="font-mono text-lg text-primary">
                  {angle > 0 ? `+${angle}°` : `${angle}°`}
                </span>
              </div>
              <input
                type="range"
                min={-180}
                max={180}
                step={5}
                value={angle}
                aria-label="QRS axis angle slider"
                onChange={(e) => setAngle(Number(e.target.value))}
                className="mt-2 w-full accent-[var(--color-primary)]"
              />
              <div className="mt-3 flex flex-wrap gap-2">
                {[
                  { label: "Normal (+45°)", v: 45 },
                  { label: "LAD (−45°)", v: -45 },
                  { label: "RAD (+120°)", v: 120 },
                  { label: "Extreme (−135°)", v: -135 },
                ].map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => setAngle(preset.v)}
                    className="min-h-[34px] border border-border bg-background px-3 text-xs font-semibold text-text-primary hover:border-primary hover:text-primary"
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              {[
                { name: "Lead I (0°)", val: leadI },
                { name: "Lead II (+60°)", val: leadII },
                { name: "Lead aVF (+90°)", val: leadAVF },
              ].map((item) => (
                <div
                  key={item.name}
                  className="border border-border bg-background p-3"
                >
                  <p className="overline-label text-[10px] text-text-secondary">
                    {item.name}
                  </p>
                  <p className="mt-1 text-sm font-bold text-text-primary">
                    {item.val}
                  </p>
                </div>
              ))}
            </div>

            <div className="border border-border border-l-4 border-l-primary bg-background p-4 text-sm">
              <p className="font-semibold text-text-primary">{axisInfo.label}</p>
              <p className="mt-1 text-text-secondary">{axisInfo.causes}</p>
            </div>
          </div>
        </div>
      </section>

      {/* PART 2: Coronary Territory & 12-Lead STEMI Map */}
      <section className="border border-border bg-surface p-5 md:p-8">
        <div className="border-b border-border pb-4">
          <p className="overline-label text-primary">
            Part 2 · Coronary Localization
          </p>
          <h2 className="mt-1 font-serif text-2xl">
            12-Lead STEMI Territory Explorer
          </h2>
          <p className="mt-1 text-sm text-text-secondary">
            Pick an anatomical territory to highlight contiguous ST-elevation
            leads and expected reciprocal depressions.
          </p>
        </div>

        <div
          role="group"
          aria-label="Coronary territories"
          className="mt-5 flex flex-wrap gap-2"
        >
          {TERRITORIES.map((t) => {
            const active = t.id === territoryId;
            return (
              <button
                key={t.id}
                type="button"
                aria-pressed={active}
                onClick={() => setTerritoryId(t.id)}
                className={`min-h-[38px] border px-4 text-xs font-semibold transition-colors ${
                  active
                    ? "border-primary-bg bg-primary-bg text-text-on-primary"
                    : "border-border bg-background text-text-primary hover:border-primary hover:text-primary"
                }`}
              >
                {t.label}
              </button>
            );
          })}
        </div>

        {/* Classic 4x3 12-lead ECG grid */}
        <div className="mt-6 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          {STANDARD_LEADS.map((lead) => {
            const isSte = territory.steLeads.includes(lead);
            const isRecip = territory.reciprocal.includes(lead);
            return (
              <div
                key={lead}
                className={`border p-3.5 transition-colors ${
                  isSte
                    ? "border-error bg-error-tint"
                    : isRecip
                      ? "border-info bg-info-tint"
                      : "border-border bg-background"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-serif text-lg font-bold text-text-primary">
                    {lead}
                  </span>
                  {isSte && (
                    <Badge variant="error" uppercase>
                      ST↑
                    </Badge>
                  )}
                  {isRecip && !isSte && (
                    <Badge variant="info" uppercase>
                      ST↓
                    </Badge>
                  )}
                </div>
                <p className="mt-1 text-[11px] text-text-secondary">
                  {isSte
                    ? "Contiguous elevation"
                    : isRecip
                      ? "Reciprocal change"
                      : "Baseline / variable"}
                </p>
              </div>
            );
          })}
        </div>

        {territoryId === "posterior" && (
          <p className="mt-3 text-xs font-semibold text-error">
            Posterior leads V7, V8, and V9 show direct ST↑ elevation (not shown on
            standard 12-lead printout).
          </p>
        )}

        <div className="mt-6 border border-border border-l-4 border-l-primary bg-background p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-serif text-xl">{territory.label} STEMI</h3>
            <Badge variant="brand">{territory.artery}</Badge>
          </div>
          <p className="mt-2 text-sm text-text-primary">
            <strong>Wall involved:</strong> {territory.wall} ·{" "}
            <strong>Primary leads:</strong> {territory.steLeads.join(", ")} ·{" "}
            <strong>Reciprocal:</strong> {territory.reciprocal.join(", ")}
          </p>
          <p className="mt-2 text-sm text-text-secondary">
            <strong className="text-primary">Viva pearl:</strong>{" "}
            {territory.pearl}
          </p>
        </div>
      </section>
    </div>
  );
}
