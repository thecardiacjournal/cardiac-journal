"use client";

import { useState } from "react";
import { Badge } from "@/components/Badge";
import { Callout } from "@/components/Callout";

type CalcCategory = "ecg" | "hemo" | "echo";

function num(val: string): number | null {
  const n = Number(val);
  return Number.isFinite(n) && n >= 0 ? n : null;
}

function InputField({
  label,
  unit,
  value,
  onChange,
  step = "any",
}: {
  label: string;
  unit?: string;
  value: string;
  onChange: (v: string) => void;
  step?: string;
}) {
  return (
    <label className="block text-xs">
      <span className="font-semibold text-text-secondary">
        {label} {unit ? <span className="font-normal">({unit})</span> : null}
      </span>
      <input
        type="number"
        inputMode="decimal"
        step={step}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="mt-1 min-h-[42px] w-full border border-border bg-background px-3 text-sm tabular-nums text-text-primary focus:border-primary"
      />
    </label>
  );
}

function ResultCard({
  title,
  formula,
  value,
  unit,
  badge,
  note,
  children,
}: {
  title: string;
  formula: string;
  value: string;
  unit?: string;
  badge?: { label: string; variant: "success" | "warning" | "error" | "info" | "neutral" };
  note: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col justify-between border border-border bg-surface p-5">
      <div>
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <h2 className="font-serif text-lg font-bold text-text-primary">
              {title}
            </h2>
            <p className="mt-0.5 font-mono text-[11px] text-text-secondary">
              {formula}
            </p>
          </div>
          {badge && (
            <Badge variant={badge.variant} uppercase>
              {badge.label}
            </Badge>
          )}
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3">{children}</div>
      </div>

      <div className="mt-5 border-t border-border bg-background p-3.5">
        <p className="font-serif text-2xl font-bold tabular-nums text-primary">
          {value}{" "}
          {unit ? (
            <span className="font-sans text-xs font-semibold text-text-secondary">
              {unit}
            </span>
          ) : null}
        </p>
        <p className="mt-1 text-xs leading-relaxed text-text-secondary">
          {note}
        </p>
      </div>
    </div>
  );
}

export function CalculatorsClient() {
  const [cat, setCat] = useState<CalcCategory>("ecg");

  // ECG state
  const [largeBoxes, setLargeBoxes] = useState("4");
  const [rrMs, setRrMs] = useState("800");
  const [qtMs, setQtMs] = useState("400");
  const [qtHr, setQtHr] = useState("75");

  // Hemodynamics state
  const [sbp, setSbp] = useState("120");
  const [dbp, setDbp] = useState("80");
  const [coHr, setCoHr] = useState("72");
  const [svMl, setSvMl] = useState("70");
  const [vo2, setVo2] = useState("250");
  const [hb, setHb] = useState("14");
  const [saO2, setSaO2] = useState("98");
  const [svO2, setSvO2] = useState("72");
  const [svrMap, setSvrMap] = useState("93");
  const [svrRap, setSvrRap] = useState("5");
  const [svrCo, setSvrCo] = useState("5.0");
  const [mpap, setMpap] = useState("16");
  const [pcwp, setPcwp] = useState("9");
  const [pvrCo, setPvrCo] = useState("5.0");
  const [qpSa, setQpSa] = useState("98");
  const [qpMv, setQpMv] = useState("70");
  const [qpPv, setQpPv] = useState("98");
  const [qpPa, setQpPa] = useState("75");

  // Echo state
  const [edv, setEdv] = useState("120");
  const [esv, setEsv] = useState("50");
  const [lvotD, setLvotD] = useState("2.0");
  const [lvotVti, setLvotVti] = useState("22");
  const [avVti, setAvVti] = useState("45");
  const [heightCm, setHeightCm] = useState("170");
  const [weightKg, setWeightKg] = useState("70");
  const [laVol, setLaVol] = useState("52");

  // ECG Calculations
  const hrBoxesVal = num(largeBoxes);
  const hrFromBoxes = hrBoxesVal && hrBoxesVal > 0 ? 300 / hrBoxesVal : null;
  const rrVal = num(rrMs);
  const hrFromRr = rrVal && rrVal > 0 ? 60000 / rrVal : null;

  const qtVal = num(qtMs);
  const qtHrVal = num(qtHr);
  const rrSec = qtHrVal && qtHrVal > 0 ? 60 / qtHrVal : null;
  const qtcBazett = qtVal && rrSec ? qtVal / Math.sqrt(rrSec) : null;
  const qtcFrid = qtVal && rrSec ? qtVal / Math.cbrt(rrSec) : null;

  // Hemo Calculations
  const sbpV = num(sbp);
  const dbpV = num(dbp);
  const mapVal =
    sbpV !== null && dbpV !== null ? (sbpV + 2 * dbpV) / 3 : null;
  const pulsePressure =
    sbpV !== null && dbpV !== null ? sbpV - dbpV : null;

  const coHrV = num(coHr);
  const svV = num(svMl);
  const coSimple = coHrV !== null && svV !== null ? (coHrV * svV) / 1000 : null;

  const vo2V = num(vo2);
  const hbV = num(hb);
  const saV = num(saO2);
  const svO2V = num(svO2);
  const avDiff =
    hbV && saV !== null && svO2V !== null && saV > svO2V
      ? 1.34 * hbV * ((saV - svO2V) / 100) * 10
      : null;
  const fickCo = vo2V && avDiff ? vo2V / avDiff : null;

  const svrVal =
    num(svrMap) !== null && num(svrRap) !== null && (num(svrCo) ?? 0) > 0
      ? ((num(svrMap)! - num(svrRap)!) * 80) / num(svrCo)!
      : null;

  const pvrWU =
    num(mpap) !== null && num(pcwp) !== null && (num(pvrCo) ?? 0) > 0
      ? (num(mpap)! - num(pcwp)!) / num(pvrCo)!
      : null;

  const qpDenom =
    num(qpPv) !== null && num(qpPa) !== null ? num(qpPv)! - num(qpPa)! : null;
  const qpQs =
    num(qpSa) !== null && num(qpMv) !== null && qpDenom && qpDenom > 0
      ? (num(qpSa)! - num(qpMv)!) / qpDenom
      : null;

  // Echo Calculations
  const edvV = num(edv);
  const esvV = num(esv);
  const efVal =
    edvV && esvV !== null && edvV > 0 && edvV >= esvV
      ? ((edvV - esvV) / edvV) * 100
      : null;

  const dV = num(lvotD);
  const lvotV = num(lvotVti);
  const avV = num(avVti);
  const avaVal =
    dV && lvotV && avV && avV > 0
      ? (0.785 * dV * dV * lvotV) / avV
      : null;

  const hV = num(heightCm);
  const wV = num(weightKg);
  const bsaVal = hV && wV ? Math.sqrt((hV * wV) / 3600) : null;

  const laV = num(laVol);
  const laviVal = laV && bsaVal && bsaVal > 0 ? laV / bsaVal : null;

  return (
    <div className="space-y-8">
      {/* Category Tabs */}
      <div
        role="tablist"
        aria-label="Calculator categories"
        className="flex flex-wrap gap-2 border border-border bg-surface p-3"
      >
        {(
          [
            { id: "ecg", label: "ECG (HR & QTc)" },
            { id: "hemo", label: "Hemodynamics (Cath Lab)" },
            { id: "echo", label: "Echocardiography" },
          ] as const
        ).map((tab) => {
          const active = cat === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setCat(tab.id)}
              className={`min-h-[42px] border px-4 text-sm font-semibold transition-colors ${
                active
                  ? "border-primary-bg bg-primary-bg text-text-on-primary"
                  : "border-border bg-background text-text-primary hover:border-primary hover:text-primary"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {cat === "ecg" && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <ResultCard
            title="Heart Rate (300 / RR Rule)"
            formula="HR = 300 / large boxes  ·  60,000 / RR (ms)"
            value={hrFromBoxes ? Math.round(hrFromBoxes).toString() : "—"}
            unit="bpm (boxes)"
            badge={
              hrFromBoxes === null
                ? undefined
                : hrFromBoxes < 60
                  ? { label: "Bradycardia", variant: "warning" }
                  : hrFromBoxes > 100
                    ? { label: "Tachycardia", variant: "error" }
                    : { label: "Normal", variant: "success" }
            }
            note={`From RR ms: ${hrFromRr ? `${Math.round(hrFromRr)} bpm` : "—"}. Valid for regular rhythms at standard 25 mm/s paper speed.`}
          >
            <InputField
              label="Large boxes (R–R)"
              unit="boxes"
              value={largeBoxes}
              onChange={setLargeBoxes}
              step="0.2"
            />
            <InputField
              label="R–R interval"
              unit="ms"
              value={rrMs}
              onChange={setRrMs}
              step="10"
            />
          </ResultCard>

          <ResultCard
            title="Corrected QT (QTc)"
            formula="Bazett: QT / √RR(s)  ·  Fridericia: QT / ∛RR(s)"
            value={qtcBazett ? Math.round(qtcBazett).toString() : "—"}
            unit="ms (Bazett)"
            badge={
              qtcBazett === null
                ? undefined
                : qtcBazett >= 500
                  ? { label: "Torsades risk ≥500", variant: "error" }
                  : qtcBazett > 460
                    ? { label: "Prolonged", variant: "warning" }
                    : { label: "Normal", variant: "success" }
            }
            note={`Fridericia QTc: ${qtcFrid ? `${Math.round(qtcFrid)} ms` : "—"} (preferred at fast or slow heart rates).`}
          >
            <InputField label="Measured QT" unit="ms" value={qtMs} onChange={setQtMs} />
            <InputField label="Heart rate" unit="bpm" value={qtHr} onChange={setQtHr} />
          </ResultCard>
        </div>
      )}

      {cat === "hemo" && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <ResultCard
            title="Mean Arterial Pressure (MAP)"
            formula="MAP = (SBP + 2 × DBP) / 3"
            value={mapVal !== null ? mapVal.toFixed(0) : "—"}
            unit="mmHg"
            badge={
              mapVal === null
                ? undefined
                : mapVal < 65
                  ? { label: "Low (<65)", variant: "error" }
                  : mapVal > 105
                    ? { label: "Elevated", variant: "warning" }
                    : { label: "Adequate", variant: "success" }
            }
            note={`Pulse pressure: ${pulsePressure !== null ? `${pulsePressure} mmHg` : "—"}. Perfusion target is typically MAP ≥ 65 mmHg.`}
          >
            <InputField label="Systolic BP" unit="mmHg" value={sbp} onChange={setSbp} />
            <InputField label="Diastolic BP" unit="mmHg" value={dbp} onChange={setDbp} />
          </ResultCard>

          <ResultCard
            title="Cardiac Output (HR × SV)"
            formula="CO (L/min) = (HR × SV) / 1000"
            value={coSimple !== null ? coSimple.toFixed(2) : "—"}
            unit="L/min"
            badge={
              coSimple === null
                ? undefined
                : coSimple < 4
                  ? { label: "Low (<4)", variant: "warning" }
                  : coSimple > 8
                    ? { label: "High", variant: "info" }
                    : { label: "Normal", variant: "success" }
            }
            note="Normal adult resting cardiac output: 4–8 L/min (Cardiac Index 2.5–4.0 L/min/m²)."
          >
            <InputField label="Heart rate" unit="bpm" value={coHr} onChange={setCoHr} />
            <InputField label="Stroke volume" unit="mL" value={svMl} onChange={setSvMl} />
          </ResultCard>

          <ResultCard
            title="Fick Cardiac Output"
            formula="CO = VO₂ / (1.34 × Hb × (SaO₂ − SvO₂) × 10)"
            value={fickCo !== null ? fickCo.toFixed(2) : "—"}
            unit="L/min"
            badge={
              fickCo === null
                ? undefined
                : fickCo < 4
                  ? { label: "Low", variant: "warning" }
                  : { label: "Normal", variant: "success" }
            }
            note="Gold standard in cath lab low-output states and severe TR (typical adult VO₂ ≈ 250 mL/min)."
          >
            <InputField label="VO₂" unit="mL/min" value={vo2} onChange={setVo2} />
            <InputField label="Hemoglobin" unit="g/dL" value={hb} onChange={setHb} step="0.1" />
            <InputField label="SaO₂" unit="%" value={saO2} onChange={setSaO2} />
            <InputField label="SvO₂ (PA)" unit="%" value={svO2} onChange={setSvO2} />
          </ResultCard>

          <ResultCard
            title="Systemic Vascular Resistance (SVR)"
            formula="SVR = ((MAP − RAP) × 80) / CO"
            value={svrVal !== null ? Math.round(svrVal).toString() : "—"}
            unit="dyn·s/cm⁵"
            badge={
              svrVal === null
                ? undefined
                : svrVal < 800
                  ? { label: "Low (Vasodilated)", variant: "warning" }
                  : svrVal > 1200
                    ? { label: "Elevated", variant: "warning" }
                    : { label: "Normal", variant: "success" }
            }
            note="Normal adult SVR: 800–1200 dyn·s/cm⁵ (10–15 Wood Units)."
          >
            <InputField label="MAP" unit="mmHg" value={svrMap} onChange={setSvrMap} />
            <InputField label="RAP (mean)" unit="mmHg" value={svrRap} onChange={setSvrRap} />
            <InputField label="CO" unit="L/min" value={svrCo} onChange={setSvrCo} step="0.1" />
          </ResultCard>

          <ResultCard
            title="Pulmonary Vascular Resistance (PVR)"
            formula="PVR (WU) = (mPAP − PCWP) / CO"
            value={pvrWU !== null ? pvrWU.toFixed(2) : "—"}
            unit="Wood Units"
            badge={
              pvrWU === null
                ? undefined
                : pvrWU > 2
                  ? { label: "Elevated (>2 WU)", variant: "error" }
                  : { label: "Normal", variant: "success" }
            }
            note={`In dyn·s/cm⁵: ${pvrWU !== null ? `${Math.round(pvrWU * 80)}` : "—"}. Normal ≤ 2 Wood Units (≤ 160 dyn·s/cm⁵).`}
          >
            <InputField label="Mean PAP" unit="mmHg" value={mpap} onChange={setMpap} />
            <InputField label="PCWP" unit="mmHg" value={pcwp} onChange={setPcwp} />
            <InputField label="CO" unit="L/min" value={pvrCo} onChange={setPvrCo} step="0.1" />
          </ResultCard>

          <ResultCard
            title="Qp : Qs Shunt Ratio"
            formula="Qp/Qs = (Ao − MV) / (PV − PA)"
            value={qpQs !== null ? qpQs.toFixed(2) : "—"}
            unit=": 1"
            badge={
              qpQs === null
                ? undefined
                : qpQs >= 1.5
                  ? { label: "Significant L→R", variant: "error" }
                  : qpQs > 1.1
                    ? { label: "Mild shunt", variant: "warning" }
                    : { label: "Balanced", variant: "success" }
            }
            note="Normal ratio is 1.0. Qp:Qs ≥ 1.5 indicates a hemodynamically significant left-to-right shunt (e.g., ASD, VSD, PDA)."
          >
            <InputField label="Aorta Sat" unit="%" value={qpSa} onChange={setQpSa} />
            <InputField label="Mixed Venous" unit="%" value={qpMv} onChange={setQpMv} />
            <InputField label="Pulm Vein" unit="%" value={qpPv} onChange={setQpPv} />
            <InputField label="PA Sat" unit="%" value={qpPa} onChange={setQpPa} />
          </ResultCard>
        </div>
      )}

      {cat === "echo" && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <ResultCard
            title="Ejection Fraction (EF)"
            formula="EF = ((EDV − ESV) / EDV) × 100"
            value={efVal !== null ? efVal.toFixed(1) : "—"}
            unit="%"
            badge={
              efVal === null
                ? undefined
                : efVal <= 40
                  ? { label: "HFrEF (≤40%)", variant: "error" }
                  : efVal < 50
                    ? { label: "HFmrEF (41–49%)", variant: "warning" }
                    : { label: "Preserved (≥50%)", variant: "success" }
            }
            note={`Stroke volume: ${edvV !== null && esvV !== null && edvV >= esvV ? `${(edvV - esvV).toFixed(0)} mL` : "—"}.`}
          >
            <InputField label="LV EDV" unit="mL" value={edv} onChange={setEdv} />
            <InputField label="LV ESV" unit="mL" value={esv} onChange={setEsv} />
          </ResultCard>

          <ResultCard
            title="Aortic Valve Area (Continuity Eq.)"
            formula="AVA = (0.785 × LVOTd² × LVOT VTI) / AV VTI"
            value={avaVal !== null ? avaVal.toFixed(2) : "—"}
            unit="cm²"
            badge={
              avaVal === null
                ? undefined
                : avaVal < 1.0
                  ? { label: "Severe AS (<1.0)", variant: "error" }
                  : avaVal <= 1.5
                    ? { label: "Moderate AS", variant: "warning" }
                    : { label: "Mild / Normal", variant: "success" }
            }
            note="Normal AVA: 3.0–4.0 cm². Severe aortic stenosis is generally AVA < 1.0 cm²."
          >
            <InputField label="LVOT Diameter" unit="cm" value={lvotD} onChange={setLvotD} step="0.1" />
            <InputField label="LVOT VTI" unit="cm" value={lvotVti} onChange={setLvotVti} step="0.5" />
            <InputField label="AV VTI" unit="cm" value={avVti} onChange={setAvVti} step="0.5" />
          </ResultCard>

          <ResultCard
            title="Body Surface Area (Mosteller)"
            formula="BSA = √((Height cm × Weight kg) / 3600)"
            value={bsaVal !== null ? bsaVal.toFixed(2) : "—"}
            unit="m²"
            note="Used to index Cardiac Output (CI), Stroke Volume (SVI), Valve Areas, and LA Volume."
          >
            <InputField label="Height" unit="cm" value={heightCm} onChange={setHeightCm} />
            <InputField label="Weight" unit="kg" value={weightKg} onChange={setWeightKg} />
          </ResultCard>

          <ResultCard
            title="LA Volume Index (LAVI)"
            formula="LAVI = LA Volume (mL) / BSA (m²)"
            value={laviVal !== null ? laviVal.toFixed(1) : "—"}
            unit="mL/m²"
            badge={
              laviVal === null
                ? undefined
                : laviVal > 48
                  ? { label: "Severely enlarged", variant: "error" }
                  : laviVal > 34
                    ? { label: "Enlarged (>34)", variant: "warning" }
                    : { label: "Normal (≤34)", variant: "success" }
            }
            note={`Uses calculated BSA above (${bsaVal ? `${bsaVal.toFixed(2)} m²` : "—"}). ASE cutoff for enlargement is > 34 mL/m².`}
          >
            <InputField label="LA Volume" unit="mL" value={laVol} onChange={setLaVol} />
          </ResultCard>
        </div>
      )}

      <Callout type="caution" title="Educational reference only">
        Verify all hemodynamic and echocardiographic calculations against
        institutional software, current ASE/ESC/ACC guidelines, and supervising
        clinicians before clinical use.
      </Callout>
    </div>
  );
}
