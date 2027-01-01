"use client";

import { useState } from "react";
import { Badge } from "@/components/Badge";

type ValveTab = "diastolic" | "as" | "ar" | "ms" | "mr";

const VALVE_TABLES: Record<
  Exclude<ValveTab, "diastolic">,
  { title: string; rows: { param: string; mild: string; mod: string; sev: string }[]; pearl: string }
> = {
  as: {
    title: "Aortic Stenosis (AS) Severity",
    rows: [
      { param: "Aortic Vmax (m/s)", mild: "2.6–2.9", mod: "3.0–3.9", sev: "≥ 4.0" },
      { param: "Mean gradient (mmHg)", mild: "< 20", mod: "20–39", sev: "≥ 40" },
      { param: "AVA (cm²)", mild: "> 1.5", mod: "1.0–1.5", sev: "< 1.0" },
      { param: "AVAi (cm²/m²)", mild: "> 0.85", mod: "0.60–0.85", sev: "< 0.60" },
    ],
    pearl: "Check for low-flow low-gradient AS if EF is reduced with AVA < 1.0 cm² and MG < 40 mmHg.",
  },
  ar: {
    title: "Aortic Regurgitation (AR) Severity",
    rows: [
      { param: "Vena contracta (cm)", mild: "< 0.3", mod: "0.3–0.6", sev: "> 0.6" },
      { param: "Jet width / LVOT (%)", mild: "< 25%", mod: "25–64%", sev: "≥ 65%" },
      { param: "Pressure half-time (ms)", mild: "> 500", mod: "200–500", sev: "< 200" },
      { param: "Desc. Ao diastolic reversal", mild: "Brief early", mod: "Intermediate", sev: "Holodiastolic!" },
    ],
    pearl: "Holodiastolic flow reversal in the descending aorta (suprasternal notch) strongly supports severe AR.",
  },
  ms: {
    title: "Mitral Stenosis (MS) Severity",
    rows: [
      { param: "MVA (cm²)", mild: "> 1.5", mod: "1.5 (prog.)", sev: "< 1.5 (very sev <1.0)" },
      { param: "Mean gradient (mmHg)", mild: "< 5", mod: "5–10", sev: "> 10" },
      { param: "PASP (mmHg)", mild: "< 30", mod: "30–50", sev: "> 50" },
    ],
    pearl: "Pressure half-time formula: MVA = 220 / PHT (ms). Always measure in 3–5 beats if in AFib!",
  },
  mr: {
    title: "Mitral Regurgitation (MR) Severity",
    rows: [
      { param: "Vena contracta (cm)", mild: "< 0.3", mod: "0.3–0.69", sev: "≥ 0.7" },
      { param: "Regurgitant vol (mL/beat)", mild: "< 30", mod: "30–59", sev: "≥ 60" },
      { param: "EROA (cm² — primary)", mild: "< 0.20", mod: "0.20–0.39", sev: "≥ 0.40" },
      { param: "Pulmonary vein flow", mild: "Systolic dominant", mod: "Systolic blunted", sev: "Systolic reversal!" },
    ],
    pearl: "Systolic flow reversal in pulmonary veins is a classic specific indicator of severe MR.",
  },
};

export function EchoGradingClient() {
  const [tab, setTab] = useState<ValveTab>("diastolic");
  const [eaRatio, setEaRatio] = useState("0.7");
  const [eAvg, setEAvg] = useState("10");
  const [trVmax, setTrVmax] = useState("2.4");
  const [lavi, setLavi] = useState("30");

  const ea = Number(eaRatio);
  const ee = Number(eAvg);
  const tr = Number(trVmax);
  const la = Number(lavi);

  const highCriteriaCount =
    (Number.isFinite(ee) && ee > 14 ? 1 : 0) +
    (Number.isFinite(tr) && tr > 2.8 ? 1 : 0) +
    (Number.isFinite(la) && la > 34 ? 1 : 0);

  let ddGrade = "Enter valid parameters";
  let ddDesc = "";
  let ddVariant: "success" | "warning" | "error" | "info" = "info";

  if (Number.isFinite(ea) && ea >= 0) {
    if (ea >= 2.0) {
      ddGrade = "Grade III · Restrictive Filling";
      ddDesc = "Markedly elevated LA pressure (pseudonormal progressed to restrictive).";
      ddVariant = "error";
    } else if (ea <= 0.8 && highCriteriaCount < 2) {
      ddGrade = "Grade I · Impaired Relaxation";
      ddDesc = "Normal LA pressure with slow early relaxation (E < A; < 2 elevated markers).";
      ddVariant = "success";
    } else if (highCriteriaCount >= 2) {
      ddGrade = "Grade II · Pseudonormal Filling";
      ddDesc = "Elevated LA pressure (≥ 2 of: avg E/e′ >14, TR Vmax >2.8 m/s, LAVI >34 mL/m²).";
      ddVariant = "warning";
    } else {
      ddGrade = "Indeterminate / Mild (Check Valsalva & PVs)";
      ddDesc = "Borderline parameters (< 2 elevated markers). Correlate clinically and review septal/lateral e′.";
      ddVariant = "info";
    }
  }

  return (
    <div className="space-y-6">
      <div
        role="tablist"
        aria-label="Echo grading tabs"
        className="flex flex-wrap gap-2 border border-border bg-surface p-3"
      >
        {(
          [
            { id: "diastolic", label: "Diastolic Dysfunction (I–III)" },
            { id: "as", label: "AS" },
            { id: "ar", label: "AR" },
            { id: "ms", label: "MS" },
            { id: "mr", label: "MR" },
          ] as const
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={tab === t.id}
            onClick={() => setTab(t.id)}
            className={`min-h-[40px] border px-3.5 text-xs font-semibold sm:text-sm ${
              tab === t.id
                ? "border-primary-bg bg-primary-bg text-text-on-primary"
                : "border-border bg-background text-text-primary hover:border-primary hover:text-primary"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === "diastolic" ? (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="grid grid-cols-2 gap-4 border border-border bg-surface p-6 lg:col-span-6">
            {[
              { label: "Mitral E / A Ratio", v: eaRatio, s: setEaRatio, hint: "≤0.8 / 0.8–2.0 / ≥2.0" },
              { label: "Average E / e′", v: eAvg, s: setEAvg, hint: "Cutoff > 14" },
              { label: "TR Vmax (m/s)", v: trVmax, s: setTrVmax, hint: "Cutoff > 2.8 m/s" },
              { label: "LAVI (mL/m²)", v: lavi, s: setLavi, hint: "Cutoff > 34 mL/m²" },
            ].map((f) => (
              <label key={f.label} className="text-xs">
                <span className="font-semibold text-text-primary">
                  {f.label}
                </span>
                <input
                  type="number"
                  step="0.1"
                  value={f.v}
                  onChange={(e) => f.s(e.target.value)}
                  className="mt-1 min-h-[42px] w-full border border-border bg-background px-3 text-sm tabular-nums"
                />
                <span className="mt-0.5 block text-[10px] text-text-secondary">
                  {f.hint}
                </span>
              </label>
            ))}
          </div>

          <div className="border border-border border-l-4 border-l-primary bg-surface p-6 lg:col-span-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="overline-label text-primary">ASE Algorithm</p>
              <Badge variant={ddVariant} uppercase>
                {highCriteriaCount} / 3 elevated
              </Badge>
            </div>
            <h2 className="mt-2 font-serif text-2xl">{ddGrade}</h2>
            <p className="mt-3 text-sm text-text-secondary">{ddDesc}</p>
            <p className="mt-4 border-t border-border pt-3 text-xs text-text-secondary">
              Note: Simplified educational version of the ASE/EACVI algorithm
              (assumes reduced EF or structural heart disease).
            </p>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="overflow-x-auto border border-border bg-surface">
            <table className="w-full min-w-[520px] text-left text-sm">
              <caption className="border-b border-border bg-background px-4 py-3 text-left font-serif text-lg font-bold text-text-primary">
                {VALVE_TABLES[tab].title}
              </caption>
              <thead className="border-b border-border bg-background text-xs uppercase tracking-[0.05em] text-text-secondary">
                <tr>
                  <th className="px-4 py-3">Parameter</th>
                  <th className="px-4 py-3">Mild</th>
                  <th className="px-4 py-3">Moderate</th>
                  <th className="px-4 py-3 text-error">Severe</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {VALVE_TABLES[tab].rows.map((r) => (
                  <tr key={r.param}>
                    <td className="px-4 py-3 font-semibold text-text-primary">
                      {r.param}
                    </td>
                    <td className="px-4 py-3 text-text-secondary">{r.mild}</td>
                    <td className="px-4 py-3 text-text-secondary">{r.mod}</td>
                    <td className="px-4 py-3 font-bold text-error">{r.sev}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="border border-border border-l-4 border-l-primary bg-surface p-4 text-sm text-text-secondary">
            <strong className="text-primary">Echo pearl:</strong>{" "}
            {VALVE_TABLES[tab].pearl}
          </p>
        </div>
      )}
    </div>
  );
}
