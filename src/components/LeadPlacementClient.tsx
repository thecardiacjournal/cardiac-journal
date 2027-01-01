"use client";

import { useState } from "react";
import { Badge } from "@/components/Badge";

type LeadSet = "standard" | "right" | "posterior" | "lewis";

const SETS: Record<
  LeadSet,
  {
    title: string;
    indication: string;
    leads: { label: string; loc: string }[];
    pearl: string;
  }
> = {
  standard: {
    title: "Standard 12-Lead Precordial (V1–V6)",
    indication: "Routine baseline ECG acquisition for every cardiac patient.",
    leads: [
      { label: "V1", loc: "4th ICS, right sternal border" },
      { label: "V2", loc: "4th ICS, left sternal border" },
      { label: "V3", loc: "Midway between V2 and V4" },
      { label: "V4", loc: "5th ICS, left midclavicular line" },
      { label: "V5", loc: "Left anterior axillary line (horizontal to V4)" },
      { label: "V6", loc: "Left midaxillary line (horizontal to V4)" },
    ],
    pearl: "Common mistake: placing V1/V2 too high (2nd ICS) mimics Brugada pattern or RBBB!",
  },
  right: {
    title: "Right-Sided Leads (V3R–V6R)",
    indication: "Mandatory in EVERY inferior STEMI (II, III, aVF ↑) to detect Right Ventricular MI.",
    leads: [
      { label: "V3R", loc: "Right side, midway between V1 & V4R" },
      { label: "V4R", loc: "5th ICS, RIGHT midclavicular line (most sensitive!)" },
      { label: "V5R", loc: "Right anterior axillary line (level w/ V4R)" },
      { label: "V6R", loc: "Right midaxillary line (level w/ V4R)" },
    ],
    pearl: "ST elevation ≥ 1 mm in V4R is diagnostic for RVMI → AVOID nitrates & aggressive diuretics!",
  },
  posterior: {
    title: "Posterior Leads (V7–V9)",
    indication: "ST depression + tall R in V1–V3 or suspected LCx/posterior occlusion.",
    leads: [
      { label: "V7", loc: "Left posterior axillary line (horizontal to V6)" },
      { label: "V8", loc: "Left midscapular line (tip of scapula)" },
      { label: "V9", loc: "Left paraspinal border (same horizontal line)" },
    ],
    pearl: "Diagnostic threshold for posterior STEMI is LOWER: just ≥ 0.5 mm ST elevation in V7–V9!",
  },
  lewis: {
    title: "Lewis Lead (S5) Configuration",
    indication: "Magnifies atrial activity (P waves / flutter waves) in wide-complex tachycardia or hidden P waves.",
    leads: [
      { label: "RA lead", loc: "Manubrium (right of sternum)" },
      { label: "LA lead", loc: "5th ICS right sternal border" },
      { label: "LL lead", loc: "Right lower costal margin" },
    ],
    pearl: "Read Lead I after switching electrodes — highlights subtle AV dissociation in VT vs. SVT!",
  },
};

export function LeadPlacementClient() {
  const [setKey, setSetKey] = useState<LeadSet>("standard");
  const info = SETS[setKey];

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap gap-2 border border-border bg-surface p-3">
        {(
          [
            { id: "standard", label: "Standard V1–V6" },
            { id: "right", label: "Right-Sided V3R–V6R" },
            { id: "posterior", label: "Posterior V7–V9" },
            { id: "lewis", label: "Lewis Lead" },
          ] as const
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            aria-pressed={setKey === t.id}
            onClick={() => setSetKey(t.id)}
            className={`min-h-[40px] border px-3.5 text-xs font-semibold sm:text-sm ${
              setKey === t.id
                ? "border-primary-bg bg-primary-bg text-text-on-primary"
                : "border-border bg-background text-text-primary hover:border-primary hover:text-primary"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <section className="border border-border border-l-4 border-l-primary bg-surface p-6 md:p-8">
        <Badge variant="brand" uppercase>
          Lead placement
        </Badge>
        <h2 className="mt-2 font-serif text-2xl">{info.title}</h2>
        <p className="mt-2 text-sm text-text-secondary">
          <strong>When to obtain:</strong> {info.indication}
        </p>

        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {info.leads.map((l) => (
            <div key={l.label} className="border border-border bg-background p-4">
              <p className="font-serif text-xl font-bold text-primary">
                {l.label}
              </p>
              <p className="mt-1 text-sm text-text-primary">{l.loc}</p>
            </div>
          ))}
        </div>

        <p className="mt-5 border-t border-border pt-4 text-sm text-text-secondary">
          <strong className="text-primary">Clinical pearl:</strong> {info.pearl}
        </p>
      </section>

      <section className="border border-border bg-surface p-6">
        <h2 className="font-serif text-xl">
          Instant Limb-Lead Reversal Clue (RA / LA Swap)
        </h2>
        <p className="mt-2 text-sm text-text-secondary">
          If you see <strong>completely inverted P, QRS &amp; T in Lead I</strong>{" "}
          along with a <strong>positive aVR</strong>, check{" "}
          <strong>RA ↔ LA arm electrode reversal</strong> FIRST before calling
          dextrocardia! (In true dextrocardia, R-wave progression also disappears
          across V1–V6.)
        </p>
      </section>
    </div>
  );
}
