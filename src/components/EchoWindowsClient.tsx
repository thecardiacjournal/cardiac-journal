"use client";

import { useState } from "react";
import { Badge } from "@/components/Badge";

type WindowId = "plax" | "psax" | "a4c" | "a2c" | "subcostal" | "suprasternal";

interface EchoWindowInfo {
  id: WindowId;
  short: string;
  name: string;
  site: string;
  marker: string;
  patientPos: string;
  cx: number;
  cy: number;
  structures: string[];
  measurements: string[];
  dopplerTip: string;
  vivaPearl: string;
}

const WINDOWS: readonly EchoWindowInfo[] = [
  {
    id: "plax",
    short: "PLAX",
    name: "Parasternal Long Axis",
    site: "Left sternal border, 3rd–4th ICS",
    marker: "10–11 o'clock (patient's right shoulder)",
    patientPos: "Left lateral decubitus",
    cx: 122,
    cy: 112,
    structures: ["RVOT (anterior)", "LV & IVS", "Mitral valve", "Left Atrium", "Aortic valve & root", "Descending aorta"],
    measurements: ["IVSd, LVIDd, LVPWd", "LVOT diameter", "Aortic root & ascending Ao", "LA AP diameter", "Fractional shortening"],
    dopplerTip: "Great for color Doppler screening of MR and AR; avoid spectral alignment here (beam is nearly perpendicular to flow).",
    vivaPearl: "Key pericardial vs. pleural effusion sign: pericardial fluid runs ANTERIOR to the descending aorta!",
  },
  {
    id: "psax",
    short: "PSAX",
    name: "Parasternal Short Axis",
    site: "Left sternal border, 3rd–4th ICS (rotate 90° CW from PLAX)",
    marker: "1–2 o'clock (patient's left shoulder)",
    patientPos: "Left lateral decubitus",
    cx: 122,
    cy: 132,
    structures: ["AV 'Mercedes-Benz' sign", "RVOT & Pulmonic valve", "Mitral 'fish-mouth'", "Papillary muscles (LV)", "Cardiac apex"],
    measurements: ["MVA by planimetry", "LV wall motion segments", "Septal flattening ('D-sign')", "PA / RVOT acceleration time"],
    dopplerTip: "Align PW/CW Doppler smoothly along the RVOT & pulmonic valve for pulmonary hemodynamics.",
    vivaPearl: "A 'D-shaped' LV in PSAX indicates RV pressure/volume overload (acute PE, severe PHTN, ASD).",
  },
  {
    id: "a4c",
    short: "A4C",
    name: "Apical 4-Chamber",
    site: "Cardiac apex (5th LICS, midclavicular line)",
    marker: "3 o'clock (patient's left axilla / bed)",
    patientPos: "Left lateral decubitus, left arm raised",
    cx: 162,
    cy: 160,
    structures: ["LV (right on screen)", "LA (bottom right)", "RV (left on screen)", "RA (bottom left)", "Mitral & Tricuspid valves", "IAS / IVS"],
    measurements: ["Simpson's Biplane EF", "Mitral E/A & E/e' (TDI)", "TR Vmax (RVSP)", "TAPSE (M-mode)", "LA / RA volumes"],
    dopplerTip: "Optimal parallel alignment for MV inflow, TR jet, LV diastolic TDI, and AV/LVOT after tilting into A5C!",
    vivaPearl: "Remember apical rule: Tricuspid septal leaflet attaches MORE apically than the anterior mitral leaflet!",
  },
  {
    id: "a2c",
    short: "A2C",
    name: "Apical 2-Chamber",
    site: "Apex (rotate ~60° CCW from A4C)",
    marker: "12–1 o'clock (toward patient's neck/left shoulder)",
    patientPos: "Left lateral decubitus",
    cx: 162,
    cy: 184,
    structures: ["LV Anterior wall (right)", "LV Inferior wall (left)", "Left Atrium", "Mitral valve", "LA appendage (sometimes)"],
    measurements: ["Simpson's Biplane EF (2nd plane)", "Biplane LA volume (LAVI)", "Inferior/Anterior RWMA"],
    dopplerTip: "Rotate gently without foreshortening the apex; the RV should completely disappear.",
    vivaPearl: "Classic coronary mapping: Inferior wall = RCA; Anterior wall = LAD.",
  },
  {
    id: "subcostal",
    short: "Subcostal",
    name: "Subcostal (Subxiphoid)",
    site: "Below xiphoid process, angled cephalad toward left shoulder",
    marker: "3 o'clock (patient's left)",
    patientPos: "Supine, knees slightly bent (relaxes abdomen)",
    cx: 112,
    cy: 196,
    structures: ["Liver acoustic window", "RA / RV / LA / LV", "Interatrial septum (IAS)", "IVC & hepatic veins", "Abdominal aorta"],
    measurements: ["IVC diameter & collapsibility (>50%)", "Pericardial effusion depth", "IAS defect / PFO shunt"],
    dopplerTip: "Best window to assess ASD/PFO because the ultrasound beam hits the IAS nearly perpendicularly (no dropout artifact confusion!).",
    vivaPearl: "Go-to emergency window in ventilated ICU/COPD patients when parasternal and apical windows fail.",
  },
  {
    id: "suprasternal",
    short: "Suprasternal",
    name: "Suprasternal Notch",
    site: "Suprasternal notch, angled inferiorly",
    marker: "12–1 o'clock (patient's left shoulder)",
    patientPos: "Supine, neck gently extended",
    cx: 108,
    cy: 62,
    structures: ["Ascending aorta", "Aortic arch", "Innominate, L CCA, L Subclavian", "Descending aorta", "Right pulmonary artery"],
    measurements: ["Coarctation gradient (CW)", "Descending Ao diastolic reversal (severe AR)", "PDA jet"],
    dopplerTip: "Use CW Doppler down the descending aorta — holodiastolic flow reversal confirms severe aortic regurgitation!",
    vivaPearl: "Classic congenital check: 'sawtooth' continuous gradient across the isthmus suggests aortic coarctation.",
  },
];

export function EchoWindowsClient() {
  const [activeId, setActiveId] = useState<WindowId>("plax");
  const win = WINDOWS.find((w) => w.id === activeId) ?? WINDOWS[0];

  return (
    <div className="space-y-8">
      {/* Selector pills */}
      <div
        role="group"
        aria-label="Echo acoustic windows"
        className="flex flex-wrap gap-2 border border-border bg-surface p-4"
      >
        {WINDOWS.map((w) => {
          const active = w.id === activeId;
          return (
            <button
              key={w.id}
              type="button"
              aria-pressed={active}
              onClick={() => setActiveId(w.id)}
              className={`min-h-[38px] border px-4 text-xs font-semibold transition-colors ${
                active
                  ? "border-primary-bg bg-primary-bg text-text-on-primary"
                  : "border-border bg-background text-text-primary hover:border-primary hover:text-primary"
              }`}
            >
              {w.short} · {w.name.split(" ")[0]}
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Stylized Chest Probe Map */}
        <div className="border border-border bg-surface p-5 lg:col-span-5">
          <p className="overline-label mb-3 text-primary">
            Click a probe window on chest
          </p>
          <div className="flex justify-center border border-border bg-background p-4">
            <svg
              viewBox="0 0 220 250"
              className="w-full max-w-[230px]"
              role="img"
              aria-label="Chest diagram showing six standard echocardiography probe windows"
            >
              {/* Stylized torso outline */}
              <path
                d="M 55 48 C 70 30 150 30 165 48 L 190 78 L 184 228 L 36 228 L 30 78 Z"
                fill="var(--color-surface)"
                stroke="var(--color-border-strong)"
                strokeWidth="1.5"
              />
              {/* Sternum midline */}
              <line
                x1="110"
                y1="52"
                x2="110"
                y2="188"
                stroke="var(--color-border)"
                strokeWidth="2"
                strokeDasharray="4 3"
              />
              {/* Heart silhouette cue */}
              <ellipse
                cx="134"
                cy="138"
                rx="34"
                ry="42"
                transform="rotate(-24 134 138)"
                fill="var(--color-primary-tint)"
                opacity="0.7"
              />
              <text
                x="110"
                y="24"
                textAnchor="middle"
                fontSize="10"
                fill="var(--color-text-secondary)"
              >
                Patient Front (R · L)
              </text>
              <text
                x="48"
                y="98"
                fontSize="9"
                fill="var(--color-text-secondary)"
              >
                R
              </text>
              <text
                x="168"
                y="98"
                fontSize="9"
                fill="var(--color-text-secondary)"
              >
                L
              </text>

              {/* Probe position dots */}
              {WINDOWS.map((w) => {
                const active = w.id === activeId;
                return (
                  <g
                    key={w.id}
                    onClick={() => setActiveId(w.id)}
                    style={{ cursor: "pointer" }}
                  >
                    {active && (
                      <circle
                        cx={w.cx}
                        cy={w.cy}
                        r="16"
                        fill="var(--color-primary)"
                        opacity="0.2"
                      />
                    )}
                    <circle
                      cx={w.cx}
                      cy={w.cy}
                      r={active ? "10" : "7.5"}
                      fill={
                        active ? "var(--color-primary)" : "var(--color-surface)"
                      }
                      stroke="var(--color-primary)"
                      strokeWidth="2"
                    />
                    <text
                      x={w.cx + (w.id === "a4c" || w.id === "a2c" ? -16 : 16)}
                      y={w.cy + 4}
                      textAnchor={
                        w.id === "a4c" || w.id === "a2c" ? "end" : "start"
                      }
                      fontSize="9.5"
                      fontWeight={active ? "700" : "600"}
                      fill={
                        active
                          ? "var(--color-primary)"
                          : "var(--color-text-primary)"
                      }
                    >
                      {w.short}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        </div>

        {/* Window Details */}
        <div className="space-y-4 lg:col-span-7">
          <div className="border border-border border-l-4 border-l-primary bg-surface p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="overline-label text-primary">{win.short}</span>
              <Badge variant="brand">{win.patientPos}</Badge>
            </div>
            <h2 className="mt-2 font-serif text-2xl">{win.name}</h2>

            <dl className="mt-4 grid grid-cols-1 gap-3 border-y border-border py-4 text-sm sm:grid-cols-2">
              <div>
                <dt className="font-semibold text-text-primary">
                  Probe placement
                </dt>
                <dd className="mt-0.5 text-text-secondary">{win.site}</dd>
              </div>
              <div>
                <dt className="font-semibold text-text-primary">
                  Marker orientation
                </dt>
                <dd className="mt-0.5 text-text-secondary">{win.marker}</dd>
              </div>
            </dl>

            <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <h3 className="overline-label font-sans text-text-secondary">
                  Structures visualized
                </h3>
                <ul className="mt-2 list-disc space-y-1 pl-4 text-sm text-text-primary">
                  {win.structures.map((s) => (
                    <li key={s}>{s}</li>
                  ))}
                </ul>
              </div>
              <div>
                <h3 className="overline-label font-sans text-text-secondary">
                  Key measurements
                </h3>
                <ul className="mt-2 list-disc space-y-1 pl-4 text-sm text-text-primary">
                  {win.measurements.map((m) => (
                    <li key={m}>{m}</li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="mt-5 space-y-2 border-t border-border pt-4 text-sm">
              <p className="text-text-secondary">
                <strong className="text-text-primary">Doppler tip:</strong>{" "}
                {win.dopplerTip}
              </p>
              <p className="text-text-secondary">
                <strong className="text-primary">Viva pearl:</strong>{" "}
                {win.vivaPearl}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
