"use client";

import { useMemo, useState } from "react";
import { Badge } from "@/components/Badge";

const DRUG_CLASSES = [
  "All",
  "Antiarrhythmics",
  "Antiplatelets",
  "Anticoagulants",
  "HF / GDMT",
  "Diuretics & Vasodilators",
] as const;

type DrugCat = (typeof DRUG_CLASSES)[number];

const DRUGS = [
  { name: "Amiodarone", cat: "Antiarrhythmics", moa: "Class III K⁺ channel blocker (+ I, II, IV effects)", ecg: "Prolongs PR, QRS, QT (low Torsades risk)", pearl: "Monitor TFTs, PFTs (pulmonary fibrosis), LFTs & cornea." },
  { name: "Adenosine", cat: "Antiarrhythmics", moa: "A1 receptor agonist → transient AV nodal block", ecg: "Brief asystole/AV block terminates AVNRT/AVRT", pearl: "Rapid IV push (6 mg → 12 mg) + flush; warn patient of impending doom/flushing." },
  { name: "Lidocaine", cat: "Antiarrhythmics", moa: "Class Ib fast Na⁺ blocker (ischemic tissue)", ecg: "Minimal QRS change; shortens AP duration", pearl: "Best for acute ischemic VT; toxicity causes CNS tremors/seizures." },
  { name: "Metoprolol / Bisoprolol", cat: "HF / GDMT", moa: "Cardioselective β1-blocker", ecg: "Slows HR, prolongs PR (flattens SA Phase 4)", pearl: "Mortality benefit in HFrEF; avoid in acute decompensated shock / severe asthma." },
  { name: "Aspirin", cat: "Antiplatelets", moa: "Irreversible COX-1 inhibitor (↓ TXA₂)", ecg: "None", pearl: "Cornerstone in ACS (chewed 162–325 mg loading); GI bleeding risk." },
  { name: "Clopidogrel / Ticagrelor", cat: "Antiplatelets", moa: "P2Y12 receptor inhibitor", ecg: "None", pearl: "DAPT post-PCI/ACS. Ticagrelor is reversible (dyspnea/bradycardia side effect)." },
  { name: "Unfractionated Heparin (UFH)", cat: "Anticoagulants", moa: "Activates Antithrombin III → inhibits IIa & Xa", ecg: "None", pearl: "Monitor aPTT/anti-Xa. Antidote: Protamine sulfate. Watch for HIT!" },
  { name: "Warfarin", cat: "Anticoagulants", moa: "Inhibits VKORC1 (factors II, VII, IX, X, C, S)", ecg: "None", pearl: "Monitor INR (2–3 AFib; 2.5–3.5 mech MV). Reversal: Vit K + 4F-PCC." },
  { name: "Apixaban / Rivaroxaban (DOACs)", cat: "Anticoagulants", moa: "Direct Factor Xa inhibitor", ecg: "None", pearl: "Preferred over warfarin in non-valvular AFib; avoid in mechanical valves!" },
  { name: "Sacubitril / Valsartan (ARNI)", cat: "HF / GDMT", moa: "Neprilysin inhibitor + ARB", ecg: "None", pearl: "36-hour washout required after ACE inhibitor to prevent angioedema!" },
  { name: "Empagliflozin / Dapagliflozin (SGLT2i)", cat: "HF / GDMT", moa: "Inhibits renal SGLT2 → osmotic diuresis & cardiac benefit", ecg: "None", pearl: "Reduces HF hospitalization across BOTH HFrEF and HFpEF; watch for euglycemic DKA." },
  { name: "Spironolactone / Eplerenone (MRA)", cat: "HF / GDMT", moa: "Aldosterone receptor antagonist", ecg: "Hyperkalemia risk (peaked T waves!)", pearl: "Hold if K⁺ > 5.0–5.5 or eGFR < 30; spironolactone may cause gynecomastia." },
  { name: "Furosemide", cat: "Diuretics & Vasodilators", moa: "Loop diuretic (inhibits NKCC2 in TAL)", ecg: "Hypokalemia → U waves, flat T", pearl: "First-line for congestion/edema; watch K⁺, Mg²⁺ & renal function." },
  { name: "Nitroglycerin (NTG)", cat: "Diuretics & Vasodilators", moa: "NO donor → venodilation > arterial dilation", ecg: "Reflex tachycardia", pearl: "Avoid in RV MI, SBP < 90, or PDE-5 inhibitor (sildenafil) within 24–48 h!" },
  { name: "Digoxin", cat: "HF / GDMT", moa: "Inhibits Na⁺/K⁺-ATPase → ↑ intracellular Ca²⁺", ecg: "Scooped ST ('reverse tick'), slow AV", pearl: "Narrow therapeutic window. Reversal: Digoxin Fab (Digibind)." },
] as const;

export function DrugsClient() {
  const [cat, setCat] = useState<DrugCat>("All");
  const [query, setQuery] = useState("");

  const items = useMemo(() => {
    const q = query.trim().toLowerCase();
    return DRUGS.filter((d) => {
      if (cat !== "All" && d.cat !== cat) return false;
      if (!q) return true;
      return (
        d.name.toLowerCase().includes(q) ||
        d.moa.toLowerCase().includes(q) ||
        d.ecg.toLowerCase().includes(q) ||
        d.pearl.toLowerCase().includes(q)
      );
    });
  }, [cat, query]);

  return (
    <div className="space-y-6">
      <div className="border border-border bg-surface p-4 md:p-5">
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search drug, antidote, side effect, ECG change…"
          className="min-h-[42px] w-full border border-border bg-background px-3.5 text-sm focus:border-primary"
        />
        <div className="mt-3 flex flex-wrap gap-2">
          {DRUG_CLASSES.map((c) => (
            <button
              key={c}
              type="button"
              aria-pressed={cat === c}
              onClick={() => setCat(c)}
              className={`min-h-[34px] border px-3 text-xs font-semibold ${
                cat === c
                  ? "border-primary-bg bg-primary-bg text-text-on-primary"
                  : "border-border bg-background text-text-primary hover:border-primary hover:text-primary"
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {items.map((d) => (
          <article key={d.name} className="border border-border bg-surface p-5">
            <Badge variant="brand" uppercase>
              {d.cat}
            </Badge>
            <h2 className="mt-2 font-serif text-xl">{d.name}</h2>
            <p className="mt-2 text-xs text-text-secondary">
              <strong className="text-text-primary">MOA:</strong> {d.moa}
            </p>
            <p className="mt-1.5 text-xs text-text-secondary">
              <strong className="text-text-primary">ECG effect:</strong> {d.ecg}
            </p>
            <p className="mt-3 border-t border-border pt-2.5 text-xs text-text-secondary">
              <strong className="text-primary">Key pearl:</strong> {d.pearl}
            </p>
          </article>
        ))}
      </div>
    </div>
  );
}
