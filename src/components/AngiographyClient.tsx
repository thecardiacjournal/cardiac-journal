"use client";

import { useState } from "react";
import { Badge } from "@/components/Badge";

const VIEWS = [
  {
    id: "rao-caud",
    label: "RAO Caudal",
    angles: "RAO 30° · Caudal 20–30°",
    best: "Distal LM, Proximal LAD, LCx & OM branches",
    avoid: "Mid/distal LAD foreshortening",
    pearl: "Best single view to evaluate the Left Main bifurcation & proximal LCx/OM origin!",
    highlight: "LM · Prox LCx · OM",
  },
  {
    id: "rao-cran",
    label: "RAO Cranial",
    angles: "RAO 30° · Cranial 25–30°",
    best: "Mid-to-Distal LAD & Diagonal origins",
    avoid: "Proximal LCx overlaps",
    pearl: "Opens up the mid/distal LAD cleanly away from the diagonals — bread-and-butter LAD view.",
    highlight: "Mid–Distal LAD · Diagonals",
  },
  {
    id: "lao-cran",
    label: "LAO Cranial",
    angles: "LAO 40–50° · Cranial 25–30°",
    best: "Proximal–Mid LAD, Septal perforators & Diagonals",
    avoid: "LCx overlaps behind spine",
    pearl: "Separates LAD (going left/anterior) from diagonals and shows septal branches clearly.",
    highlight: "LAD · Septals · Diagonals",
  },
  {
    id: "spider",
    label: "LAO Caudal ('Spider')",
    angles: "LAO 45° · Caudal 30°",
    best: "Left Main bifurcation, Ostial LAD & Ostial LCx",
    avoid: "Dense diaphragm overlap in obese patients",
    pearl: "Classic 'Spider View' — LM looks like the body, LAD & LCx spread downward like spider legs!",
    highlight: "LM Bifurcation · Ostial LAD/LCx",
  },
  {
    id: "ap-cran",
    label: "AP Cranial",
    angles: "AP 0° · Cranial 35°",
    best: "Mid LAD & Proximal Diagonal bifurcations",
    avoid: "Minimal spine interference",
    pearl: "Sharp, undistorted look at mid-LAD lesions for stent sizing.",
    highlight: "Mid LAD · Bifurcation",
  },
  {
    id: "lao-rca",
    label: "LAO (RCA)",
    angles: "LAO 30–45° · Neutral",
    best: "Proximal, Mid & Distal RCA ('C-shape')",
    avoid: "Crux / PDA overlap",
    pearl: "Shows the classic C-shaped Right Coronary Artery from ostium to crux.",
    highlight: "Ostial–Mid–Distal RCA",
  },
  {
    id: "ap-cran-rca",
    label: "AP Cranial (RCA)",
    angles: "AP 0° · Cranial 25–30°",
    best: "RCA Crux, PDA & PLV branches",
    avoid: "Proximal RCA ostium",
    pearl: "Best view to open the distal RCA bifurcation into PDA and PLV branches!",
    highlight: "PDA · PLV · Crux",
  },
] as const;

export function AngiographyClient() {
  const [selected, setSelected] = useState<string>("spider");
  const view = VIEWS.find((v) => v.id === selected) ?? VIEWS[0];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2 border border-border bg-surface p-4">
        {VIEWS.map((v) => (
          <button
            key={v.id}
            type="button"
            aria-pressed={selected === v.id}
            onClick={() => setSelected(v.id)}
            className={`min-h-[38px] border px-3.5 text-xs font-semibold ${
              selected === v.id
                ? "border-primary-bg bg-primary-bg text-text-on-primary"
                : "border-border bg-background text-text-primary hover:border-primary hover:text-primary"
            }`}
          >
            {v.label}
          </button>
        ))}
      </div>

      <div className="border border-border border-l-4 border-l-primary bg-surface p-6 md:p-8">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="overline-label text-primary">{view.angles}</span>
          <Badge variant="brand">{view.highlight}</Badge>
        </div>
        <h2 className="mt-2 font-serif text-2xl md:text-3xl">{view.label}</h2>

        <dl className="mt-5 grid grid-cols-1 gap-4 border-y border-border py-4 text-sm sm:grid-cols-2">
          <div>
            <dt className="font-semibold text-text-primary">
              Best visualized segments
            </dt>
            <dd className="mt-1 text-text-secondary">{view.best}</dd>
          </div>
          <div>
            <dt className="font-semibold text-text-primary">
              Limitation / overlap
            </dt>
            <dd className="mt-1 text-text-secondary">{view.avoid}</dd>
          </div>
        </dl>

        <p className="mt-4 text-sm leading-relaxed text-text-secondary">
          <strong className="text-primary">Cath lab pearl:</strong>{" "}
          {view.pearl}
        </p>
      </div>

      <section className="overflow-x-auto border border-border bg-surface">
        <table className="w-full min-w-[560px] text-left text-sm">
          <thead className="border-b border-border bg-background text-xs uppercase tracking-[0.05em] text-text-secondary">
            <tr>
              <th className="px-4 py-3">Projection</th>
              <th className="px-4 py-3">Gantry Angles</th>
              <th className="px-4 py-3">Primary Target</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {VIEWS.map((v) => (
              <tr
                key={v.id}
                onClick={() => setSelected(v.id)}
                className={`cursor-pointer transition-colors ${
                  selected === v.id ? "bg-primary-tint" : "hover:bg-background"
                }`}
              >
                <td className="px-4 py-3 font-semibold text-primary">
                  {v.label}
                </td>
                <td className="px-4 py-3 font-mono text-xs text-text-secondary">
                  {v.angles}
                </td>
                <td className="px-4 py-3 text-text-primary">{v.best}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}
