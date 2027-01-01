"use client";

import { useState } from "react";
import { Badge } from "@/components/Badge";
import { Callout } from "@/components/Callout";

type ScoreTab = "chads" | "hasbled" | "timi" | "wells" | "class";

const CHADS_ITEMS = [
  { id: "c", label: "CHF / LV dysfunction (EF ≤ 40%)", pts: 1 },
  { id: "h", label: "Hypertension (resting BP >140/90 or treated)", pts: 1 },
  { id: "a2", label: "Age ≥ 75 years", pts: 2 },
  { id: "d", label: "Diabetes mellitus", pts: 1 },
  { id: "s2", label: "Prior Stroke / TIA / Thromboembolism", pts: 2 },
  { id: "v", label: "Vascular disease (prior MI, PAD, aortic plaque)", pts: 1 },
  { id: "a1", label: "Age 65–74 years", pts: 1 },
  { id: "sc", label: "Sex category (Female)", pts: 1 },
] as const;

const HASBLED_ITEMS = [
  { id: "h", label: "Hypertension (uncontrolled SBP > 160 mmHg)", pts: 1 },
  { id: "a", label: "Abnormal renal function (dialysis, transplant, Cr >2.26 mg/dL)", pts: 1 },
  { id: "l", label: "Abnormal liver function (cirrhosis or bilirubin >2× + AST/ALT >3×)", pts: 1 },
  { id: "s", label: "Stroke history", pts: 1 },
  { id: "b", label: "Bleeding history or predisposition", pts: 1 },
  { id: "lab", label: "Labile INR (TTR < 60%)", pts: 1 },
  { id: "e", label: "Elderly (Age > 65 years)", pts: 1 },
  { id: "dr", label: "Drugs (antiplatelets / NSAIDs)", pts: 1 },
  { id: "al", label: "Alcohol use (≥ 8 drinks/week)", pts: 1 },
] as const;

const TIMI_ITEMS = [
  { id: "age", label: "Age ≥ 65 years", pts: 1 },
  { id: "rf", label: "≥ 3 CAD risk factors (HTN, DM, lipids, smoking, FHx)", pts: 1 },
  { id: "cad", label: "Known CAD (stenosis ≥ 50%)", pts: 1 },
  { id: "asa", label: "Aspirin use in past 7 days", pts: 1 },
  { id: "ang", label: "Severe angina (≥ 2 episodes in 24 h)", pts: 1 },
  { id: "st", label: "ST-segment deviation ≥ 0.5 mm", pts: 1 },
  { id: "trop", label: "Elevated cardiac marker (troponin / CK-MB)", pts: 1 },
] as const;

const WELLS_ITEMS = [
  { id: "dvt", label: "Clinical signs/symptoms of DVT", pts: 3 },
  { id: "alt", label: "PE is #1 diagnosis (or equally likely)", pts: 3 },
  { id: "hr", label: "Heart rate > 100 bpm", pts: 1.5 },
  { id: "imm", label: "Immobilization ≥ 3 days or surgery in past 4 weeks", pts: 1.5 },
  { id: "prev", label: "Previous DVT / PE", pts: 1.5 },
  { id: "hem", label: "Hemoptysis", pts: 1 },
  { id: "mal", label: "Active malignancy (treated within 6 months)", pts: 1 },
] as const;

const KILLIP = [
  { cls: "Class I", desc: "No signs of heart failure", mort: "~6%" },
  { cls: "Class II", desc: "Rales (<50% lung fields), S3 gallop, JVP elevation", mort: "~17%" },
  { cls: "Class III", desc: "Frank acute pulmonary edema (rales >50%)", mort: "~38%" },
  { cls: "Class IV", desc: "Cardiogenic shock (SBP <90 + hypoperfusion)", mort: "~67–81%" },
] as const;

const NYHA = [
  { cls: "Class I", desc: "No limitation of ordinary physical activity." },
  { cls: "Class II", desc: "Slight limitation; comfortable at rest, symptoms with ordinary activity." },
  { cls: "Class III", desc: "Marked limitation; comfortable at rest, symptoms with less-than-ordinary activity." },
  { cls: "Class IV", desc: "Symptoms at rest or unable to perform any activity without discomfort." },
] as const;

const SCAI = [
  { st: "Stage A · At Risk", desc: "No shock, normal exam/labs; risk (large MI, HF)." },
  { st: "Stage B · Beginning", desc: "Relative hypotension or tachycardia WITHOUT hypoperfusion." },
  { st: "Stage C · Classic", desc: "Hypoperfusion requiring intervention (lactate ↑, urine ↓, cold)." },
  { st: "Stage D · Deteriorating", desc: "Failing initial therapy; escalating pressors/MCS needed." },
  { st: "Stage E · Extremis", desc: "Cardiac arrest / refractory collapse; active CPR or VA-ECMO." },
] as const;

function ChecklistPanel({
  title,
  items,
  selected,
  onToggle,
  score,
  maxScore,
  badge,
  interpretation,
  onReset,
}: {
  title: string;
  items: readonly { id: string; label: string; pts: number }[];
  selected: Record<string, boolean>;
  onToggle: (id: string) => void;
  score: number;
  maxScore: number;
  badge: { label: string; variant: "success" | "warning" | "error" | "info" };
  interpretation: string;
  onReset: () => void;
}) {
  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      <div className="space-y-2 border border-border bg-surface p-5 lg:col-span-8">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-serif text-xl">{title}</h2>
          <button
            type="button"
            onClick={onReset}
            className="min-h-[34px] border border-border bg-background px-3 text-xs font-semibold text-text-secondary hover:border-primary hover:text-primary"
          >
            Clear all
          </button>
        </div>
        {items.map((item) => (
          <label
            key={item.id}
            className={`flex cursor-pointer items-center justify-between gap-3 border p-3 text-sm transition-colors ${
              selected[item.id]
                ? "border-primary bg-primary-tint"
                : "border-border bg-background hover:border-primary/60"
            }`}
          >
            <span className="flex items-center gap-2.5 text-text-primary">
              <input
                type="checkbox"
                checked={Boolean(selected[item.id])}
                onChange={() => onToggle(item.id)}
                className="h-4 w-4 accent-[var(--color-primary)]"
              />
              <span>{item.label}</span>
            </span>
            <Badge variant={selected[item.id] ? "brand" : "neutral"}>
              +{item.pts}
            </Badge>
          </label>
        ))}
      </div>

      <div className="border border-border border-l-4 border-l-primary bg-surface p-6 lg:col-span-4">
        <p className="overline-label text-primary">Total score</p>
        <p className="mt-2 font-serif text-4xl font-bold tabular-nums text-primary">
          {score}{" "}
          <span className="font-sans text-base font-normal text-text-secondary">
            / {maxScore}
          </span>
        </p>
        <div className="mt-3">
          <Badge variant={badge.variant} uppercase>
            {badge.label}
          </Badge>
        </div>
        <p className="mt-4 border-t border-border pt-4 text-sm leading-relaxed text-text-secondary">
          {interpretation}
        </p>
      </div>
    </div>
  );
}

export function RiskScoresClient() {
  const [tab, setTab] = useState<ScoreTab>("chads");
  const [chads, setChads] = useState<Record<string, boolean>>({});
  const [hasbled, setHasbled] = useState<Record<string, boolean>>({});
  const [timi, setTimi] = useState<Record<string, boolean>>({});
  const [wells, setWells] = useState<Record<string, boolean>>({});

  const toggle = (
    setter: React.Dispatch<React.SetStateAction<Record<string, boolean>>>,
    id: string,
    exclusiveId?: string
  ) => {
    setter((prev) => {
      const next = { ...prev, [id]: !prev[id] };
      if (exclusiveId && next[id]) next[exclusiveId] = false;
      return next;
    });
  };

  const sumScore = (
    items: readonly { id: string; pts: number }[],
    map: Record<string, boolean>
  ) => items.reduce((acc, it) => acc + (map[it.id] ? it.pts : 0), 0);

  const chadsScore = sumScore(CHADS_ITEMS, chads);
  const hasbledScore = sumScore(HASBLED_ITEMS, hasbled);
  const timiScore = sumScore(TIMI_ITEMS, timi);
  const wellsScore = sumScore(WELLS_ITEMS, wells);

  return (
    <div className="space-y-6">
      <div
        role="tablist"
        aria-label="Clinical risk scores"
        className="flex flex-wrap gap-2 border border-border bg-surface p-3"
      >
        {(
          [
            { id: "chads", label: "CHA₂DS₂-VASc" },
            { id: "hasbled", label: "HAS-BLED" },
            { id: "timi", label: "TIMI (NSTE-ACS)" },
            { id: "wells", label: "Wells PE" },
            { id: "class", label: "Killip · NYHA · SCAI" },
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

      {tab === "chads" && (
        <ChecklistPanel
          title="CHA₂DS₂-VASc Score (AFib Stroke Risk)"
          items={CHADS_ITEMS}
          selected={chads}
          onToggle={(id) =>
            toggle(
              setChads,
              id,
              id === "a2" ? "a1" : id === "a1" ? "a2" : undefined
            )
          }
          score={chadsScore}
          maxScore={9}
          badge={
            chadsScore === 0
              ? { label: "Low risk", variant: "success" }
              : chadsScore === 1
                ? { label: "Consider OAC", variant: "warning" }
                : { label: "OAC recommended", variant: "error" }
          }
          interpretation={
            chadsScore >= 2
              ? "High stroke risk — oral anticoagulation (DOAC preferred over warfarin when eligible) is generally recommended (ESC/AHA)."
              : chadsScore === 1
                ? "Intermediate risk — consider oral anticoagulation individually (especially for males with ≥1 non-sex risk factor)."
                : "Low annual stroke risk — anticoagulation typically not required."
          }
          onReset={() => setChads({})}
        />
      )}

      {tab === "hasbled" && (
        <ChecklistPanel
          title="HAS-BLED Score (Bleeding Risk on Anticoagulation)"
          items={HASBLED_ITEMS}
          selected={hasbled}
          onToggle={(id) => toggle(setHasbled, id)}
          score={hasbledScore}
          maxScore={9}
          badge={
            hasbledScore >= 3
              ? { label: "High bleed risk (≥3)", variant: "error" }
              : { label: "Low–mod risk", variant: "success" }
          }
          interpretation={
            hasbledScore >= 3
              ? "High bleeding risk — DO NOT automatically stop anticoagulation; instead address modifiable factors (BP, NSAIDs, alcohol, INR control) and follow up closer."
              : "Acceptable baseline bleeding risk; monitor modifiable factors periodically."
          }
          onReset={() => setHasbled({})}
        />
      )}

      {tab === "timi" && (
        <ChecklistPanel
          title="TIMI Risk Score (UA / NSTEMI 14-Day Events)"
          items={TIMI_ITEMS}
          selected={timi}
          onToggle={(id) => toggle(setTimi, id)}
          score={timiScore}
          maxScore={7}
          badge={
            timiScore <= 2
              ? { label: "Low risk (0–2)", variant: "success" }
              : timiScore <= 4
                ? { label: "Intermediate (3–4)", variant: "warning" }
                : { label: "High risk (5–7)", variant: "error" }
          }
          interpretation="Predicts 14-day risk of all-cause mortality, new/recurrent MI, or severe recurrent ischemia needing urgent revascularization (0–1: ~5%; 2: ~8%; 3: ~13%; 4: ~20%; 5: ~26%; 6–7: ~41%)."
          onReset={() => setTimi({})}
        />
      )}

      {tab === "wells" && (
        <ChecklistPanel
          title="Wells Criteria for Pulmonary Embolism (PE)"
          items={WELLS_ITEMS}
          selected={wells}
          onToggle={(id) => toggle(setWells, id)}
          score={wellsScore}
          maxScore={12.5}
          badge={
            wellsScore <= 4
              ? { label: "PE Unlikely (≤4)", variant: "success" }
              : { label: "PE Likely (>4)", variant: "error" }
          }
          interpretation={
            wellsScore <= 4
              ? "Two-tier rule: PE Unlikely → obtain high-sensitivity D-dimer (if negative, PE ruled out; if positive, CTPA)."
              : "Two-tier rule: PE Likely → proceed directly to CT Pulmonary Angiography (CTPA) if renal/hemodynamic status allows."
          }
          onReset={() => setWells({})}
        />
      )}

      {tab === "class" && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <section className="border border-border bg-surface p-5">
            <h2 className="font-serif text-xl">Killip Classification (AMI)</h2>
            <div className="mt-4 space-y-2.5">
              {KILLIP.map((k) => (
                <div
                  key={k.cls}
                  className="border border-border bg-background p-3 text-sm"
                >
                  <div className="flex justify-between gap-2">
                    <strong className="text-primary">{k.cls}</strong>
                    <span className="text-xs text-text-secondary">
                      30d mort {k.mort}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-text-secondary">{k.desc}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="border border-border bg-surface p-5">
            <h2 className="font-serif text-xl">NYHA Functional Class (HF)</h2>
            <div className="mt-4 space-y-2.5">
              {NYHA.map((n) => (
                <div
                  key={n.cls}
                  className="border border-border bg-background p-3 text-sm"
                >
                  <strong className="text-primary">{n.cls}</strong>
                  <p className="mt-1 text-xs text-text-secondary">{n.desc}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="border border-border bg-surface p-5">
            <h2 className="font-serif text-xl">SCAI Cardiogenic Shock</h2>
            <div className="mt-4 space-y-2.5">
              {SCAI.map((s) => (
                <div
                  key={s.st}
                  className="border border-border bg-background p-3 text-sm"
                >
                  <strong className="text-primary">{s.st}</strong>
                  <p className="mt-1 text-xs text-text-secondary">{s.desc}</p>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      <Callout type="caution" title="Clinical decision caveat">
        Risk scores aid education and bedside risk stratification but never
        replace full clinical judgment or updated society guidelines.
      </Callout>
    </div>
  );
}
