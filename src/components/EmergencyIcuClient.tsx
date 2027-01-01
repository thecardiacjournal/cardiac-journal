"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Badge } from "@/components/Badge";
import { Callout } from "@/components/Callout";
import { PauseIcon, PlayIcon, RotateCcwIcon } from "@/components/Icons";
import { readStudySession, updateStudySession } from "@/lib/study-session";

type EmergencyTab =
  | "acls"
  | "arrhythmia"
  | "stemi"
  | "infusions"
  | "reversals"
  | "shock";

interface LogEntry {
  id: number;
  timeSec: number;
  label: string;
}

const FIVE_HS = [
  "Hypovolemia — IV crystalloid / blood bolus",
  "Hypoxia — Secure airway, 100% O₂, confirm ET tube",
  "Hydrogen ion (Acidosis) — Fix cause; consider NaHCO₃ if severe",
  "Hypo-/Hyperkalemia — Check VBG/ABG; Ca²⁺ + insulin/K⁺",
  "Hypothermia — Active core rewarming",
] as const;

const FIVE_TS = [
  "Tension pneumothorax — Immediate needle decompression + chest tube",
  "Tamponade (cardiac) — Bedside echo + emergent pericardiocentesis",
  "Toxins — Specific antidote (naloxone, Fab, Ca²⁺, lipid, NaHCO₃)",
  "Thrombosis, pulmonary (PE) — Consider systemic thrombolysis / thrombectomy",
  "Thrombosis, coronary (ACS) — Emergent PCI / reperfusion",
] as const;

interface VasoDrug {
  id: string;
  name: string;
  unit: "mcg/kg/min" | "mcg/min" | "units/min";
  defaultDose: string;
  defaultMg: string;
  defaultVol: string;
  range: string;
  receptors: string;
  primaryUse: string;
  caution: string;
}

const VASO_DRUGS: readonly VasoDrug[] = [
  {
    id: "norepi",
    name: "Norepinephrine (Levophed)",
    unit: "mcg/kg/min",
    defaultDose: "0.1",
    defaultMg: "4",
    defaultVol: "250",
    range: "0.02–3.0 mcg/kg/min (typical 0.05–0.5)",
    receptors: "α1 +++ · β1 +",
    primaryUse: "1st-line vasopressor for septic, cardiogenic & vasodilatory shock.",
    caution: "Prefer central line; extravasation antidote: phentolamine.",
  },
  {
    id: "epi",
    name: "Epinephrine",
    unit: "mcg/kg/min",
    defaultDose: "0.05",
    defaultMg: "4",
    defaultVol: "250",
    range: "0.01–0.5 mcg/kg/min",
    receptors: "β1 +++ · β2 ++ · α1 ++",
    primaryUse: "Refractory shock, symptomatic bradycardia, anaphylactic shock.",
    caution: "Causes tachycardia, arrhythmias, elevated lactate & hyperglycemia.",
  },
  {
    id: "dobutamine",
    name: "Dobutamine",
    unit: "mcg/kg/min",
    defaultDose: "5",
    defaultMg: "250",
    defaultVol: "250",
    range: "2.5–20 mcg/kg/min",
    receptors: "β1 +++ · β2 + · α1 ±",
    primaryUse: "1st-line inotrope for low-output cardiogenic shock ('cold & wet').",
    caution: "May worsen hypotension via β2 vasodilation; monitor for VT/AFib.",
  },
  {
    id: "dopamine",
    name: "Dopamine",
    unit: "mcg/kg/min",
    defaultDose: "5",
    defaultMg: "400",
    defaultVol: "250",
    range: "2–20 mcg/kg/min (5–10 β1; >10 α1)",
    receptors: "D1 · β1 · α1 (dose-dependent)",
    primaryUse: "Alternative for symptomatic bradycardia (avoid 1st-line in cardiogenic shock).",
    caution: "Higher arrhythmia risk & mortality vs. norepinephrine in shock.",
  },
  {
    id: "ntg",
    name: "Nitroglycerin (NTG)",
    unit: "mcg/min",
    defaultDose: "20",
    defaultMg: "50",
    defaultVol: "250",
    range: "5–200 mcg/min (titrate q3–5 min)",
    receptors: "Venodilator (↓ preload) > arterial",
    primaryUse: "Acute ischemic chest pain, hypertensive acute pulmonary edema.",
    caution: "CONTRAINDICATED in RV MI, SBP < 90, or recent PDE-5 inhibitor use!",
  },
  {
    id: "vasopressin",
    name: "Vasopressin",
    unit: "units/min",
    defaultDose: "0.03",
    defaultMg: "20",
    defaultVol: "100",
    range: "Fixed 0.03 units/min (add-on)",
    receptors: "V1 (vascular smooth muscle)",
    primaryUse: "2nd-line adjunct vasopressor with norepinephrine in refractory shock.",
    caution: "In this row 'Drug amount' = total Units in bag (e.g., 20 U in 100 mL).",
  },
];

const REVERSALS = [
  {
    title: "Severe Hyperkalemia (K⁺ > 6.0 or ECG changes)",
    badge: "Emergency",
    variant: "error" as const,
    steps: [
      "1. Stabilize myocardium immediately: Calcium gluconate 10% 1–2 g IV over 2–5 min (repeat in 5 min if ECG persists).",
      "2. Shift K⁺ intracellularly: Regular Insulin 10 U IV + Dextrose 25 g (D50W) IV + inhaled Albuterol 10–20 mg.",
      "3. Eliminate K⁺: Loop diuretic (furosemide) if making urine, K⁺ binder, or emergent hemodialysis.",
    ],
    pearl: "Calcium does NOT lower serum K⁺ — it protects the cardiac membrane for ~30–60 min.",
  },
  {
    title: "Torsades de Pointes (Polymorphic VT + Long QT)",
    badge: "Rhythm",
    variant: "error" as const,
    steps: [
      "Unstable / pulseless: Immediate unsynchronized defibrillation + CPR.",
      "Stable / recurrent: Magnesium sulfate 2 g IV over 10–15 min (even if serum Mg²⁺ is normal).",
      "Stop QT-prolonging drugs; keep K⁺ > 4.5 mEq/L, Mg²⁺ > 2.0 mg/dL; overdrive pacing if pause-dependent.",
    ],
    pearl: "Give MgSO₄ even with normal lab magnesium!",
  },
  {
    title: "Acute Pulmonary Edema (Flash / Cardiogenic)",
    badge: "ICU",
    variant: "warning" as const,
    steps: [
      "Upright positioning + Non-invasive positive pressure ventilation (BiPAP / CPAP) early.",
      "High-dose IV Nitroglycerin if SBP permits (check RV MI / PDE-5 inhibitor first!).",
      "IV Loop diuretic (furosemide) for volume overload + identify trigger (ACS, MR, HTN, AFib).",
    ],
    pearl: "Avoid routine morphine — associated with worse outcomes and respiratory depression.",
  },
  {
    title: "Heparin Overdose / Bleeding",
    badge: "Reversal",
    variant: "brand" as const,
    steps: [
      "Stop heparin infusion immediately.",
      "Protamine sulfate: ~1 mg IV per 100 units of UFH given in the prior 60–90 min (max 50 mg slow IV over 10 min).",
      "Note: Partially reverses LMWH (enoxaparin ~60%).",
    ],
    pearl: "Watch for hypotension, bradycardia, or anaphylactoid reaction (fish allergy / prior protamine).",
  },
  {
    title: "Warfarin Major Bleeding",
    badge: "Reversal",
    variant: "brand" as const,
    steps: [
      "Hold warfarin; check INR.",
      "Vitamin K 10 mg slow IV (over 20–30 min) for sustained reversal.",
      "4-Factor PCC (preferred over FFP) for immediate INR correction in life-threatening bleeding.",
    ],
    pearl: "Vitamin K alone takes 6–24 hours; PCC works in minutes.",
  },
  {
    title: "Digoxin Toxicity",
    badge: "Toxicology",
    variant: "warning" as const,
    steps: [
      "Stop digoxin; check K⁺, Mg²⁺, renal function, and ECG.",
      "Give Digoxin-specific Fab fragments (Digibind) for life-threatening arrhythmias, K⁺ > 5.0–5.5, or end-organ hypoperfusion.",
      "Correct hypokalemia & hypomagnesemia (avoid routine IV calcium unless life-threatening hyperkalemia).",
    ],
    pearl: "Scooped 'reverse-tick' ST depression = digoxin EFFECT, not necessarily toxicity.",
  },
  {
    title: "Beta-Blocker / Non-DHP CCB Overdose",
    badge: "Toxicology",
    variant: "warning" as const,
    steps: [
      "Airway/IV fluids + Atropine for severe bradycardia (often refractory).",
      "Calcium chloride/gluconate IV (especially CCB toxicity) + Glucagon IV (especially β-blocker).",
      "High-dose Insulin Euglycemia Therapy (HIET) + vasopressors; lipid emulsion / VA-ECMO if refractory.",
    ],
    pearl: "Always monitor capillary glucose closely during high-dose insulin therapy.",
  },
] as const;

const SHOCK_TABLE = [
  { type: "Cardiogenic", co: "↓", svr: "↑", pcwp: "↑ (wet)", cvp: "↑", clue: "Cold extremities, crackles, MI / severe valve / myocarditis" },
  { type: "Hypovolemic", co: "↓", svr: "↑", pcwp: "↓", cvp: "↓", clue: "Bleeding, dehydration, flat IVC, narrow pulse pressure" },
  { type: "Distributive (Septic)", co: "↑ (early)", svr: "↓", pcwp: "↓ / N", cvp: "↓ / N", clue: "Warm early skin, wide PP, fever/source, high lactate" },
  { type: "Obstructive", co: "↓", svr: "↑", pcwp: "↑ or ↓", cvp: "↑↑", clue: "Tamponade, massive PE, tension pneumothorax" },
] as const;

const FIBRINOLYSIS_CONTRA = [
  "Any prior intracranial hemorrhage (ICH)",
  "Known structural cerebral vascular lesion (AVM) or malignant intracranial neoplasm",
  "Ischemic stroke within 3 months (except acute < 4.5 h)",
  "Suspected aortic dissection",
  "Active bleeding or bleeding diathesis (excluding menses)",
  "Significant closed-head or facial trauma within 3 months",
] as const;

function fmtClock(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export function EmergencyIcuClient() {
  const [tab, setTab] = useState<EmergencyTab>("acls");

  // ACLS Code Blue Timer state
  const [running, setRunning] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [epiCount, setEpiCount] = useState(0);
  const [shockCount, setShockCount] = useState(0);
  const [lastEpiSec, setLastEpiSec] = useState<number | null>(null);
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [checkedHT, setCheckedHT] = useState<Record<string, boolean>>({});
  const nextLogId = useRef(1);

  // Infusion calculator state
  const [drugId, setDrugId] = useState("norepi");
  const [weightKg, setWeightKg] = useState("70");
  const [doseStr, setDoseStr] = useState("0.1");
  const [amountStr, setAmountStr] = useState("4");
  const [volStr, setVolStr] = useState("250");

  // Reversal filter
  const [revQuery, setRevQuery] = useState("");
  // Bedside / Night-shift large-text mode (persisted in anonymous local session)
  const [bedsideMode, setBedsideMode] = useState(false);

  useEffect(() => {
    const id = window.requestAnimationFrame(() => {
      setBedsideMode(readStudySession().bedsideMode);
    });
    return () => window.cancelAnimationFrame(id);
  }, []);

  const toggleBedside = () => {
    const next = !bedsideMode;
    setBedsideMode(next);
    updateStudySession((prev) => ({ ...prev, bedsideMode: next }));
  };

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setElapsedSec((s) => s + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [running]);

  const addLog = (label: string) => {
    setLogs((prev) => [
      { id: nextLogId.current++, timeSec: elapsedSec, label },
      ...prev.slice(0, 24),
    ]);
  };

  const resetCode = () => {
    setRunning(false);
    setElapsedSec(0);
    setEpiCount(0);
    setShockCount(0);
    setLastEpiSec(null);
    setLogs([]);
  };

  const rhythmRem = 120 - (elapsedSec % 120);
  const epiSinceLast = lastEpiSec === null ? null : elapsedSec - lastEpiSec;
  const epiDue =
    running && (lastEpiSec === null ? elapsedSec >= 180 : (epiSinceLast ?? 0) >= 180);

  // Infusion math
  const selectedDrug =
    VASO_DRUGS.find((d) => d.id === drugId) ?? VASO_DRUGS[0];

  const infusionCalc = useMemo(() => {
    const wt = Number(weightKg);
    const dose = Number(doseStr);
    const amt = Number(amountStr);
    const vol = Number(volStr);
    if (
      !Number.isFinite(amt) ||
      !Number.isFinite(vol) ||
      amt <= 0 ||
      vol <= 0 ||
      !Number.isFinite(dose) ||
      dose <= 0
    ) {
      return null;
    }

    if (selectedDrug.unit === "units/min") {
      // amt is total Units in bag
      const unitsPerMl = amt / vol;
      const mlHr = (dose * 60) / unitsPerMl;
      return {
        concLabel: `${unitsPerMl.toFixed(3)} units/mL`,
        rateMlHr: mlHr,
      };
    }

    const mcgPerMl = (amt * 1000) / vol;
    if (selectedDrug.unit === "mcg/min") {
      const mlHr = (dose * 60) / mcgPerMl;
      return {
        concLabel: `${mcgPerMl.toFixed(1)} mcg/mL`,
        rateMlHr: mlHr,
      };
    }

    if (!Number.isFinite(wt) || wt <= 0) return null;
    const mlHr = (dose * wt * 60) / mcgPerMl;
    return {
      concLabel: `${mcgPerMl.toFixed(1)} mcg/mL`,
      rateMlHr: mlHr,
    };
  }, [amountStr, doseStr, selectedDrug.unit, volStr, weightKg]);

  const filteredReversals = useMemo(() => {
    const q = revQuery.trim().toLowerCase();
    if (!q) return REVERSALS;
    return REVERSALS.filter(
      (r) =>
        r.title.toLowerCase().includes(q) ||
        r.steps.some((s) => s.toLowerCase().includes(q)) ||
        r.pearl.toLowerCase().includes(q)
    );
  }, [revQuery]);

  const selectDrug = (drug: VasoDrug) => {
    setDrugId(drug.id);
    setDoseStr(drug.defaultDose);
    setAmountStr(drug.defaultMg);
    setVolStr(drug.defaultVol);
  };

  const TABS: { id: EmergencyTab; label: string }[] = [
    { id: "acls", label: "ACLS / Code Timer" },
    { id: "arrhythmia", label: "Tachy / Brady" },
    { id: "stemi", label: "STEMI / ACS" },
    { id: "infusions", label: "ICU Infusions" },
    { id: "reversals", label: "Reversals & Electrolytes" },
    { id: "shock", label: "Shock & Red Flags" },
  ];

  return (
    <div className={`space-y-6 ${bedsideMode ? "text-[17px] leading-relaxed" : ""}`}>
      <Callout type="caution" title="Educational & rapid-revision reference only">
        Built for resident learning, CCU/ICU exam revision, and mock codes —{" "}
        <strong>not</strong> an autonomous prescribing tool. Always verify drug
        doses, pump concentrations, and algorithms against current AHA/ESC/ACC
        guidelines, hospital pharmacy protocols, and supervising physicians.
      </Callout>

      {/* Navigation Tabs + Night Shift / Bedside Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-3 border border-border bg-surface p-3">
        <div
          role="tablist"
          aria-label="Emergency and ICU sections"
          className="flex flex-wrap gap-2"
        >
          {TABS.map((item) => {
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setTab(item.id)}
                className={`min-h-[40px] border px-3.5 text-xs font-semibold transition-colors sm:text-sm ${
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
        <button
          type="button"
          aria-pressed={bedsideMode}
          onClick={toggleBedside}
          className={`min-h-[40px] shrink-0 border px-3 text-xs font-semibold transition-colors ${
            bedsideMode
              ? "border-primary bg-primary-tint text-primary"
              : "border-border bg-background text-text-secondary hover:border-primary hover:text-primary"
          }`}
        >
          {bedsideMode ? "Bedside Large Text: ON" : "Bedside Large Text"}
        </button>
      </div>

      {/* TAB 1: ACLS / CODE BLUE TIMER */}
      {tab === "acls" && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <section className="border border-border border-t-4 border-t-error bg-surface p-5 md:p-6 lg:col-span-7">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="overline-label text-error">
                  Mock Code / CPR Timer
                </p>
                <Badge variant={running ? "error" : "neutral"} uppercase>
                  {running ? "Running" : "Standby"}
                </Badge>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div className="border border-border bg-background p-3">
                  <p className="overline-label text-[10px] text-text-secondary">
                    Total Code
                  </p>
                  <p className="mt-1 font-mono text-2xl font-bold text-text-primary">
                    {fmtClock(elapsedSec)}
                  </p>
                </div>
                <div
                  className={`border p-3 ${
                    running && rhythmRem <= 10
                      ? "border-error bg-error-tint"
                      : "border-border bg-background"
                  }`}
                >
                  <p className="overline-label text-[10px] text-text-secondary">
                    Rhythm Check
                  </p>
                  <p className="mt-1 font-mono text-2xl font-bold text-primary">
                    {fmtClock(rhythmRem)}
                  </p>
                </div>
                <div
                  className={`border p-3 ${
                    epiDue
                      ? "border-warning bg-warning-tint"
                      : "border-border bg-background"
                  }`}
                >
                  <p className="overline-label text-[10px] text-text-secondary">
                    Epi Doses
                  </p>
                  <p className="mt-1 font-mono text-2xl font-bold text-text-primary">
                    {epiCount}
                  </p>
                  {epiDue && (
                    <p className="text-[10px] font-bold text-warning">
                      DUE (3–5m)
                    </p>
                  )}
                </div>
                <div className="border border-border bg-background p-3">
                  <p className="overline-label text-[10px] text-text-secondary">
                    Shocks
                  </p>
                  <p className="mt-1 font-mono text-2xl font-bold text-text-primary">
                    {shockCount}
                  </p>
                </div>
              </div>

              <div className="mt-5 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => {
                    if (!running && elapsedSec === 0) addLog("CPR Started");
                    setRunning((r) => !r);
                  }}
                  className="inline-flex min-h-[42px] items-center gap-2 border-2 border-primary bg-primary-bg px-5 text-sm font-semibold text-text-on-primary hover:bg-primary-bg-hover"
                >
                  {running ? (
                    <>
                      <PauseIcon width={15} height={15} />
                      <span>Pause</span>
                    </>
                  ) : (
                    <>
                      <PlayIcon width={15} height={15} />
                      <span>{elapsedSec === 0 ? "Start Code" : "Resume"}</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShockCount((c) => c + 1);
                    addLog(`Shock #${shockCount + 1} delivered`);
                  }}
                  className="min-h-[42px] border border-error bg-error-tint px-4 text-xs font-semibold text-error hover:bg-error hover:text-white"
                >
                  + Shock
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setEpiCount((c) => c + 1);
                    setLastEpiSec(elapsedSec);
                    addLog(`Epinephrine 1 mg IV (#${epiCount + 1})`);
                  }}
                  className="min-h-[42px] border border-warning bg-warning-tint px-4 text-xs font-semibold text-warning hover:bg-warning hover:text-white"
                >
                  + Epi 1 mg
                </button>
                <button
                  type="button"
                  onClick={() => addLog("Amiodarone given (300/150 mg)")}
                  className="min-h-[42px] border border-border bg-background px-4 text-xs font-semibold text-text-primary hover:border-primary hover:text-primary"
                >
                  + Amiodarone
                </button>
                <button
                  type="button"
                  onClick={() => {
                    addLog("ROSC achieved");
                    setRunning(false);
                  }}
                  className="min-h-[42px] border border-success bg-success-tint px-4 text-xs font-semibold text-success"
                >
                  ROSC
                </button>
                <button
                  type="button"
                  onClick={resetCode}
                  className="inline-flex min-h-[42px] items-center gap-1.5 border border-border bg-background px-3.5 text-xs font-semibold text-text-secondary hover:border-primary hover:text-primary"
                >
                  <RotateCcwIcon width={14} height={14} />
                  <span>Reset</span>
                </button>
              </div>

              <div className="mt-5 border-t border-border pt-4 text-xs text-text-secondary">
                <strong className="text-text-primary">High-Quality CPR:</strong>{" "}
                Rate <strong>100–120/min</strong> · Depth{" "}
                <strong>5–6 cm (2–2.4 in)</strong> · Full recoil · Minimize
                interruptions (&lt;10 s) · Switch compressor every 2 min · ETCO₂
                &gt; 10 mmHg target (sudden spike suggests ROSC).
              </div>
            </section>

            {/* Event Log */}
            <section className="border border-border bg-surface p-5 md:p-6 lg:col-span-5">
              <p className="overline-label text-text-secondary">Event Log</p>
              <div className="mt-3 max-h-[260px] space-y-1.5 overflow-y-auto">
                {logs.length === 0 ? (
                  <p className="py-8 text-center text-xs text-text-secondary">
                    Press <strong>Start Code</strong> or log shocks/meds to
                    build a timestamped timeline.
                  </p>
                ) : (
                  logs.map((entry) => (
                    <div
                      key={entry.id}
                      className="flex items-center justify-between border border-border bg-background px-3 py-2 text-xs"
                    >
                      <span className="font-semibold text-text-primary">
                        {entry.label}
                      </span>
                      <span className="font-mono text-text-secondary">
                        {fmtClock(entry.timeSec)}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </section>
          </div>

          {/* Shockable vs Non-Shockable + 5 H's & 5 T's */}
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <div className="border border-border border-l-4 border-l-error bg-surface p-5">
              <Badge variant="error" uppercase>
                Shockable · VF / Pulseless VT
              </Badge>
              <ol className="mt-3 list-decimal space-y-1.5 pl-5 text-sm text-text-primary">
                <li><strong>Shock</strong> (Biphasic 120–200 J; max if unknown) → CPR 2 min.</li>
                <li>IV/IO access → Rhythm check → <strong>Shock #2</strong> → CPR 2 min + <strong>Epi 1 mg q3–5 min</strong>.</li>
                <li>Rhythm check → <strong>Shock #3</strong> → CPR 2 min + <strong>Amiodarone 300 mg IV</strong> (2nd dose 150 mg).</li>
                <li>Search &amp; treat reversible causes (5 H&apos;s &amp; 5 T&apos;s).</li>
              </ol>
            </div>
            <div className="border border-border border-l-4 border-l-info bg-surface p-5">
              <Badge variant="info" uppercase>
                Non-Shockable · PEA / Asystole
              </Badge>
              <ol className="mt-3 list-decimal space-y-1.5 pl-5 text-sm text-text-primary">
                <li><strong>CPR 2 min immediately</strong> + IV/IO access.</li>
                <li><strong>Epinephrine 1 mg IV ASAP</strong>, then repeat every 3–5 min.</li>
                <li>Re-check rhythm every 2 min (do NOT shock asystole/PEA!).</li>
                <li>Aggressively hunt reversible causes (5 H&apos;s &amp; 5 T&apos;s).</li>
              </ol>
            </div>
          </div>

          <section className="border border-border bg-surface p-5 md:p-6">
            <h2 className="font-serif text-xl">
              Reversible Causes Checklist (5 H&apos;s &amp; 5 T&apos;s)
            </h2>
            <div className="mt-4 grid grid-cols-1 gap-6 md:grid-cols-2">
              <div>
                <p className="overline-label mb-2 text-primary">5 H&apos;s</p>
                <div className="space-y-2">
                  {FIVE_HS.map((item) => (
                    <label
                      key={item}
                      className="flex cursor-pointer items-start gap-2.5 border border-border bg-background p-2.5 text-sm"
                    >
                      <input
                        type="checkbox"
                        checked={Boolean(checkedHT[item])}
                        onChange={() =>
                          setCheckedHT((prev) => ({
                            ...prev,
                            [item]: !prev[item],
                          }))
                        }
                        className="mt-0.5 accent-[var(--color-primary)]"
                      />
                      <span
                        className={
                          checkedHT[item]
                            ? "text-text-secondary line-through"
                            : "text-text-primary"
                        }
                      >
                        {item}
                      </span>
                    </label>
                  ))}
                </div>
              </div>
              <div>
                <p className="overline-label mb-2 text-primary">5 T&apos;s</p>
                <div className="space-y-2">
                  {FIVE_TS.map((item) => (
                    <label
                      key={item}
                      className="flex cursor-pointer items-start gap-2.5 border border-border bg-background p-2.5 text-sm"
                    >
                      <input
                        type="checkbox"
                        checked={Boolean(checkedHT[item])}
                        onChange={() =>
                          setCheckedHT((prev) => ({
                            ...prev,
                            [item]: !prev[item],
                          }))
                        }
                        className="mt-0.5 accent-[var(--color-primary)]"
                      />
                      <span
                        className={
                          checkedHT[item]
                            ? "text-text-secondary line-through"
                            : "text-text-primary"
                        }
                      >
                        {item}
                      </span>
                    </label>
                  ))}
                </div>
              </div>
            </div>
          </section>
        </div>
      )}

      {/* TAB 2: TACHY / BRADY */}
      {tab === "arrhythmia" && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <section className="border border-border border-t-4 border-t-error bg-surface p-6">
            <Badge variant="error" uppercase>
              Tachycardia (HR typically ≥ 150 bpm)
            </Badge>
            <h2 className="mt-3 font-serif text-xl">
              Step 1: Unstable? (Any 1 of 5 signs)
            </h2>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-text-secondary">
              <li>Hypotension (SBP &lt; 90)</li>
              <li>Acutely altered mental status</li>
              <li>Signs of shock</li>
              <li>Ischemic chest discomfort</li>
              <li>Acute heart failure / pulmonary edema</li>
            </ul>
            <div className="mt-4 border border-error bg-error-tint p-4 text-sm">
              <strong className="text-error">
                YES → Synchronized Cardioversion immediately:
              </strong>
              <ul className="mt-1.5 list-disc space-y-1 pl-5 text-xs text-text-primary">
                <li><strong>Narrow Regular (SVT/Flutter):</strong> 50–100 J</li>
                <li><strong>Narrow Irregular (AFib):</strong> 120–200 J biphasic</li>
                <li><strong>Wide Regular (VT w/ pulse):</strong> 100 J</li>
                <li><strong>Wide Irregular (Polymorphic VT):</strong> Defibrillate!</li>
              </ul>
            </div>
            <div className="mt-4 border border-border bg-background p-4 text-sm">
              <strong className="text-text-primary">
                NO (Stable) → Check QRS width:
              </strong>
              <ul className="mt-1.5 list-disc space-y-1 pl-5 text-xs text-text-secondary">
                <li><strong>Narrow Regular:</strong> Vagal maneuvers → Adenosine 6 mg rapid IV push (then 12 mg) → β-blocker / CCB.</li>
                <li><strong>Wide Regular:</strong> Adenosine ONLY if regular &amp; monomorphic; otherwise Amiodarone 150 mg IV over 10 min or Procainamide; consult cardiology.</li>
              </ul>
            </div>
          </section>

          <section className="border border-border border-t-4 border-t-info bg-surface p-6">
            <Badge variant="info" uppercase>
              Bradycardia (HR typically &lt; 50 bpm)
            </Badge>
            <h2 className="mt-3 font-serif text-xl">Symptomatic Management</h2>
            <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm text-text-primary">
              <li>Support airway, O₂ if hypoxic, IV access, 12-lead ECG, monitor BP/SpO₂.</li>
              <li>If perfusion impaired (hypotension, AMS, shock, chest pain, acute HF):</li>
              <li>
                <strong>Atropine 1 mg IV</strong> bolus; repeat q3–5 min (max{" "}
                <strong>3 mg</strong>). <em>Often ineffective in Mobitz II &amp; 3rd° block!</em>
              </li>
              <li>
                If atropine fails:
                <ul className="mt-1 list-disc space-y-1 pl-5 text-xs text-text-secondary">
                  <li><strong>Transcutaneous pacing (TCP)</strong> immediately</li>
                  <li><strong>Dopamine infusion</strong> (5–20 mcg/kg/min), OR</li>
                  <li><strong>Epinephrine infusion</strong> (2–10 mcg/min)</li>
                </ul>
              </li>
              <li>Prepare for transvenous pacing &amp; rule out reversible causes (hyperkalemia, β-blocker/CCB OD, inferior MI, hypothyroidism).</li>
            </ol>
          </section>
        </div>
      )}

      {/* TAB 3: STEMI / ACS */}
      {tab === "stemi" && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {[
              { label: "Door to ECG", value: "≤ 10 min" },
              { label: "Door to Needle (Lysis)", value: "≤ 30 min" },
              { label: "Door to Wire (PCI)", value: "≤ 90 min" },
              { label: "Transfer to PCI", value: "≤ 120 min" },
            ].map((target) => (
              <div
                key={target.label}
                className="border border-border border-t-4 border-t-primary bg-surface p-4"
              >
                <p className="overline-label text-[10px] text-text-secondary">
                  {target.label}
                </p>
                <p className="mt-1 font-serif text-2xl font-bold text-primary">
                  {target.value}
                </p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <section className="border border-border bg-surface p-6">
              <h2 className="font-serif text-xl">
                Critical Pitfalls New Doctors Miss
              </h2>
              <ul className="mt-3 space-y-2.5 text-sm text-text-primary">
                <li className="border-l-4 border-l-error bg-error-tint p-3">
                  <strong>Inferior MI + RVMI (V4R↑):</strong> Preload-dependent!{" "}
                  <strong>AVOID nitrates &amp; aggressive diuretics</strong> — give
                  IV fluids carefully instead.
                </li>
                <li className="border-l-4 border-l-warning bg-warning-tint p-3">
                  <strong>Posterior MI:</strong> Standard 12-lead only shows ST{" "}
                  <em>depression</em> in V1–V3 with tall R waves — order{" "}
                  <strong>V7–V9</strong>!
                </li>
                <li className="border-l-4 border-l-info bg-info-tint p-3">
                  <strong>Aortic Dissection mimic:</strong> Always check bilateral
                  BP, tearing back pain, and mediastinal contour before giving
                  anticoagulants or fibrinolytics!
                </li>
              </ul>
            </section>

            <section className="border border-border bg-surface p-6">
              <h2 className="font-serif text-xl">
                Absolute Fibrinolysis Contraindications
              </h2>
              <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-text-primary">
                {FIBRINOLYSIS_CONTRA.map((c) => (
                  <li key={c}>{c}</li>
                ))}
              </ul>
            </section>
          </div>
        </div>
      )}

      {/* TAB 4: ICU INFUSION CALCULATOR */}
      {tab === "infusions" && (
        <div className="space-y-6">
          <div
            role="group"
            aria-label="Select vasoactive infusion"
            className="flex flex-wrap gap-2 border border-border bg-surface p-4"
          >
            {VASO_DRUGS.map((d) => {
              const active = d.id === drugId;
              return (
                <button
                  key={d.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => selectDrug(d)}
                  className={`min-h-[38px] border px-3.5 text-xs font-semibold transition-colors ${
                    active
                      ? "border-primary-bg bg-primary-bg text-text-on-primary"
                      : "border-border bg-background text-text-primary hover:border-primary hover:text-primary"
                  }`}
                >
                  {d.name.split(" (")[0]}
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="border border-border bg-surface p-6 lg:col-span-7">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-serif text-2xl">{selectedDrug.name}</h2>
                <Badge variant="brand">{selectedDrug.receptors}</Badge>
              </div>
              <p className="mt-2 text-sm text-text-secondary">
                {selectedDrug.primaryUse}
              </p>

              <div className="mt-5 grid grid-cols-2 gap-4">
                {selectedDrug.unit === "mcg/kg/min" && (
                  <label className="text-xs">
                    <span className="font-semibold text-text-secondary">
                      Patient weight (kg)
                    </span>
                    <input
                      type="number"
                      step="1"
                      value={weightKg}
                      onChange={(e) => setWeightKg(e.target.value)}
                      className="mt-1 min-h-[42px] w-full border border-border bg-background px-3 text-sm tabular-nums"
                    />
                  </label>
                )}
                <label className="text-xs">
                  <span className="font-semibold text-text-secondary">
                    Target dose ({selectedDrug.unit})
                  </span>
                  <input
                    type="number"
                    step="any"
                    value={doseStr}
                    onChange={(e) => setDoseStr(e.target.value)}
                    className="mt-1 min-h-[42px] w-full border border-border bg-background px-3 text-sm tabular-nums"
                  />
                </label>
                <label className="text-xs">
                  <span className="font-semibold text-text-secondary">
                    Drug in bag ({selectedDrug.unit === "units/min" ? "Units" : "mg"})
                  </span>
                  <input
                    type="number"
                    step="any"
                    value={amountStr}
                    onChange={(e) => setAmountStr(e.target.value)}
                    className="mt-1 min-h-[42px] w-full border border-border bg-background px-3 text-sm tabular-nums"
                  />
                </label>
                <label className="text-xs">
                  <span className="font-semibold text-text-secondary">
                    Bag volume (mL)
                  </span>
                  <input
                    type="number"
                    step="any"
                    value={volStr}
                    onChange={(e) => setVolStr(e.target.value)}
                    className="mt-1 min-h-[42px] w-full border border-border bg-background px-3 text-sm tabular-nums"
                  />
                </label>
              </div>
            </div>

            <div className="flex flex-col justify-between border border-border border-l-4 border-l-primary bg-surface p-6 lg:col-span-5">
              <div>
                <p className="overline-label text-primary">Calculated pump rate</p>
                <p className="mt-2 font-serif text-4xl font-bold tabular-nums text-primary">
                  {infusionCalc ? infusionCalc.rateMlHr.toFixed(1) : "—"}{" "}
                  <span className="font-sans text-base font-semibold text-text-secondary">
                    mL/hr
                  </span>
                </p>
                <p className="mt-2 text-xs text-text-secondary">
                  Concentration:{" "}
                  <strong>{infusionCalc?.concLabel ?? "—"}</strong>
                </p>
                <p className="mt-1 text-xs text-text-secondary">
                  Typical range: {selectedDrug.range}
                </p>
              </div>
              <p className="mt-4 border-t border-border pt-3 text-xs text-warning">
                <strong>Safety check:</strong> {selectedDrug.caution}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: REVERSALS & ELECTROLYTES */}
      {tab === "reversals" && (
        <div className="space-y-5">
          <div className="border border-border bg-surface p-4">
            <input
              type="search"
              value={revQuery}
              onChange={(e) => setRevQuery(e.target.value)}
              placeholder="Filter: hyperkalemia, torsades, heparin, warfarin, digoxin, edema…"
              className="min-h-[42px] w-full border border-border bg-background px-3.5 text-sm text-text-primary focus:border-primary"
            />
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {filteredReversals.map((item) => (
              <article
                key={item.title}
                className="border border-border bg-surface p-5"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <h2 className="font-serif text-lg font-bold text-text-primary">
                    {item.title}
                  </h2>
                  <Badge variant={item.variant} uppercase>
                    {item.badge}
                  </Badge>
                </div>
                <ul className="mt-3 list-disc space-y-1.5 pl-4 text-sm text-text-primary">
                  {item.steps.map((s) => (
                    <li key={s}>{s}</li>
                  ))}
                </ul>
                <p className="mt-3 border-t border-border pt-2.5 text-xs text-text-secondary">
                  <strong className="text-primary">Bedside pearl:</strong>{" "}
                  {item.pearl}
                </p>
              </article>
            ))}
          </div>
        </div>
      )}

      {/* TAB 6: SHOCK & RED FLAGS */}
      {tab === "shock" && (
        <div className="space-y-6">
          <section className="overflow-x-auto border border-border bg-surface">
            <table className="w-full min-w-[540px] text-left text-sm">
              <thead className="border-b border-border bg-background text-xs uppercase tracking-[0.05em] text-text-secondary">
                <tr>
                  <th className="px-4 py-3">Shock Type</th>
                  <th className="px-4 py-3 text-center">CO</th>
                  <th className="px-4 py-3 text-center">SVR</th>
                  <th className="px-4 py-3 text-center">PCWP</th>
                  <th className="px-4 py-3 text-center">CVP</th>
                  <th className="px-4 py-3">Key Bedside Clue</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {SHOCK_TABLE.map((row) => (
                  <tr key={row.type}>
                    <td className="px-4 py-3 font-semibold text-primary">
                      {row.type}
                    </td>
                    <td className="px-4 py-3 text-center font-bold">{row.co}</td>
                    <td className="px-4 py-3 text-center font-bold">{row.svr}</td>
                    <td className="px-4 py-3 text-center font-bold">{row.pcwp}</td>
                    <td className="px-4 py-3 text-center font-bold">{row.cvp}</td>
                    <td className="px-4 py-3 text-text-secondary">{row.clue}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <div className="border border-border border-l-4 border-l-primary bg-surface p-5">
              <h2 className="font-serif text-xl">
                Post-ROSC ICU Target Bundle
              </h2>
              <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm text-text-primary">
                <li><strong>Airway / Ventilation:</strong> SpO₂ 92–98%, PaCO₂ 35–45 mmHg.</li>
                <li><strong>Hemodynamics:</strong> SBP ≥ 90 mmHg, MAP ≥ 65 mmHg.</li>
                <li><strong>12-Lead ECG ASAP:</strong> Urgent cath lab if STEMI or shock.</li>
                <li><strong>Temperature control:</strong> Prevent fever; target 32–37.5°C if comatose.</li>
              </ul>
            </div>

            <div className="border border-border border-l-4 border-l-warning bg-surface p-5">
              <h2 className="font-serif text-xl">
                Critical ECG Red Flags (Don&apos;t Miss)
              </h2>
              <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm text-text-primary">
                <li><strong>Wellens Syndrome:</strong> Biphasic / deep T-wave inversions V2–V3 in pain-free state → critical proximal LAD stenosis!</li>
                <li><strong>De Winter T waves:</strong> Upsloping ST depression + tall peaked symmetric T in V1–V6 → LAD occlusion equivalent!</li>
                <li><strong>aVR elevation ≥1 mm + diffuse depression:</strong> Left main / severe 3-vessel disease.</li>
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
