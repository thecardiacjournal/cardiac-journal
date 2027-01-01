"use client";

import { useMemo, useState } from "react";
import { Badge } from "@/components/Badge";
import { Callout } from "@/components/Callout";

const PRESETS = [
  { label: "Normal ABG", ph: "7.40", paco2: "40", hco3: "24", na: "140", cl: "104" },
  { label: "Cardiogenic Shock (Lactic)", ph: "7.22", paco2: "28", hco3: "11", na: "140", cl: "102" },
  { label: "Acute COPD / Hypoventilation", ph: "7.26", paco2: "64", hco3: "27", na: "139", cl: "100" },
  { label: "Diuretic Met. Alkalosis", ph: "7.50", paco2: "47", hco3: "35", na: "138", cl: "94" },
  { label: "Hyperventilation (PE / Anxiety)", ph: "7.52", paco2: "26", hco3: "21", na: "140", cl: "106" },
] as const;

export function AbgLabClient() {
  const [phStr, setPhStr] = useState("7.40");
  const [paco2Str, setPaco2Str] = useState("40");
  const [hco3Str, setHco3Str] = useState("24");
  const [naStr, setNaStr] = useState("140");
  const [clStr, setClStr] = useState("104");

  const analysis = useMemo(() => {
    const ph = Number(phStr);
    const paco2 = Number(paco2Str);
    const hco3 = Number(hco3Str);
    const na = Number(naStr);
    const cl = Number(clStr);
    if (
      ![ph, paco2, hco3, na, cl].every((n) => Number.isFinite(n) && n > 0)
    ) {
      return null;
    }

    const anionGap = na - (cl + hco3);
    const agHigh = anionGap > 12;

    let primary = "Normal acid–base status";
    let badge: "success" | "warning" | "error" | "info" = "success";
    const details: string[] = [];

    if (ph < 7.35) {
      badge = "error";
      if (hco3 < 22) {
        primary = agHigh
          ? "High Anion Gap Metabolic Acidosis (HAGMA)"
          : "Normal Anion Gap Metabolic Acidosis (NAGMA)";
        const winLow = 1.5 * hco3 + 8 - 2;
        const winHigh = 1.5 * hco3 + 8 + 2;
        details.push(
          `Winter's expected PaCO₂: ${winLow.toFixed(1)}–${winHigh.toFixed(1)} mmHg (actual: ${paco2}).`
        );
        if (paco2 > winHigh) {
          details.push("Concomitant respiratory acidosis (inadequate compensation).");
        } else if (paco2 < winLow) {
          details.push("Concomitant respiratory alkalosis.");
        } else {
          details.push("Appropriate respiratory compensation.");
        }
        if (agHigh) {
          details.push("MUDPILES: check lactate (shock/hypoperfusion!), ketones, uremia, toxins.");
        }
      } else if (paco2 > 45) {
        primary = "Respiratory Acidosis";
        const expAcute = 24 + 0.1 * (paco2 - 40);
        const expChron = 24 + 0.35 * (paco2 - 40);
        details.push(
          `Expected HCO₃⁻ → Acute: ~${expAcute.toFixed(1)} mEq/L · Chronic: ~${expChron.toFixed(1)} mEq/L.`
        );
      } else {
        primary = "Mixed / borderline acidemia";
      }
    } else if (ph > 7.45) {
      badge = "warning";
      if (hco3 > 26) {
        primary = "Metabolic Alkalosis";
        const expPaco2 = 0.7 * (hco3 - 24) + 40;
        details.push(
          `Expected PaCO₂: ${(expPaco2 - 2).toFixed(1)}–${(expPaco2 + 2).toFixed(1)} mmHg (common with loop diuretics / vomiting).`
        );
      } else if (paco2 < 35) {
        primary = "Respiratory Alkalosis";
        const expAcute = 24 - 0.2 * (40 - paco2);
        const expChron = 24 - 0.4 * (40 - paco2);
        details.push(
          `Expected HCO₃⁻ → Acute: ~${expAcute.toFixed(1)} · Chronic: ~${expChron.toFixed(1)}. Consider PE, sepsis, hypoxia, or anxiety.`
        );
      } else {
        primary = "Mixed / borderline alkalemia";
      }
    } else if (paco2 < 35 || paco2 > 45 || hco3 < 22 || hco3 > 26) {
      primary = "Near-normal pH with possible mixed disorder / full compensation";
      badge = "info";
      details.push("Check Anion Gap and delta–delta even when pH looks normal!");
    }

    return { primary, badge, anionGap, agHigh, details };
  }, [clStr, hco3Str, naStr, paco2Str, phStr]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2 border border-border bg-surface p-4">
        <span className="overline-label mr-2 self-center text-text-secondary">
          Presets:
        </span>
        {PRESETS.map((p) => (
          <button
            key={p.label}
            type="button"
            onClick={() => {
              setPhStr(p.ph);
              setPaco2Str(p.paco2);
              setHco3Str(p.hco3);
              setNaStr(p.na);
              setClStr(p.cl);
            }}
            className="min-h-[36px] border border-border bg-background px-3 text-xs font-semibold text-text-primary hover:border-primary hover:text-primary"
          >
            {p.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="grid grid-cols-2 gap-4 border border-border bg-surface p-6 sm:grid-cols-3 lg:col-span-6">
          {[
            { label: "pH", unit: "7.35–7.45", v: phStr, s: setPhStr, step: "0.01" },
            { label: "PaCO₂", unit: "35–45 mmHg", v: paco2Str, s: setPaco2Str, step: "1" },
            { label: "HCO₃⁻", unit: "22–26 mEq/L", v: hco3Str, s: setHco3Str, step: "1" },
            { label: "Na⁺", unit: "135–145", v: naStr, s: setNaStr, step: "1" },
            { label: "Cl⁻", unit: "98–106", v: clStr, s: setClStr, step: "1" },
          ].map((f) => (
            <label key={f.label} className="text-xs">
              <span className="font-semibold text-text-primary">{f.label}</span>
              <span className="ml-1 text-[10px] text-text-secondary">
                ({f.unit})
              </span>
              <input
                type="number"
                step={f.step}
                value={f.v}
                onChange={(e) => f.s(e.target.value)}
                className="mt-1 min-h-[44px] w-full border border-border bg-background px-3 text-sm tabular-nums focus:border-primary"
              />
            </label>
          ))}
        </div>

        <div className="border border-border border-l-4 border-l-primary bg-surface p-6 lg:col-span-6">
          {analysis ? (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="overline-label text-primary">Interpretation</p>
                <Badge variant={analysis.badge} uppercase>
                  AG: {analysis.anionGap.toFixed(1)}{" "}
                  {analysis.agHigh ? "(High)" : "(Normal)"}
                </Badge>
              </div>
              <h2 className="mt-2 font-serif text-2xl">{analysis.primary}</h2>
              {analysis.details.length > 0 && (
                <ul className="mt-4 list-disc space-y-1.5 pl-5 text-sm text-text-secondary">
                  {analysis.details.map((d) => (
                    <li key={d}>{d}</li>
                  ))}
                </ul>
              )}
              <p className="mt-4 border-t border-border pt-3 text-xs text-text-secondary">
                Anion Gap = Na⁺ − (Cl⁻ + HCO₃⁻). Normal ~8–12 mEq/L (correct for
                hypoalbuminemia: add 2.5 per 1 g/dL albumin below 4.0).
              </p>
            </>
          ) : (
            <p className="text-sm text-text-secondary">
              Enter valid positive ABG and electrolyte values.
            </p>
          )}
        </div>
      </div>

      <Callout type="caution" title="Educational reference only">
        Always interpret ABGs alongside oxygenation (PaO₂/FiO₂), lactate,
        albumin, and clinical history.
      </Callout>
    </div>
  );
}
