"use client";

import { useState } from "react";
import { Badge } from "@/components/Badge";

type ShuntId = "normal" | "asd" | "vsd" | "pda" | "tof";

interface ShuntInfo {
  id: ShuntId;
  short: string;
  title: string;
  type: string;
  variant: "success" | "warning" | "error" | "info";
  direction: string;
  murmur: string;
  spo2: string;
  summary: string;
  vivaPearl: string;
  shuntPath: string | null;
  shuntColor: string;
}

const SHUNTS: readonly ShuntInfo[] = [
  {
    id: "normal",
    short: "Normal",
    title: "Normal Four-Chamber Circulation",
    type: "No shunt",
    variant: "success",
    direction: "Separated pulmonary & systemic loops",
    murmur: "Normal S1/S2 only",
    spo2: "97–100%",
    summary:
      "Intact interatrial and interventricular septa keep deoxygenated blood (blue) strictly on the right and oxygenated blood (crimson) strictly on the left.",
    vivaPearl: "Qp:Qs ratio = 1.0 (equal pulmonary and systemic flow).",
    shuntPath: null,
    shuntColor: "#1f4e79",
  },
  {
    id: "asd",
    short: "ASD",
    title: "Atrial Septal Defect (ASD)",
    type: "L → R (Acyanotic)",
    variant: "info",
    direction: "Left Atrium → Right Atrium",
    murmur: "Wide, fixed split S2 + pulmonic flow murmur",
    spo2: "Normal (late Eisenmenger cyanosis)",
    summary:
      "Oxygenated LA blood shunts into the lower-pressure RA, overloading the right heart and increasing pulmonary blood flow (ostium secundum is most common).",
    vivaPearl: "O₂ step-up occurs at the RIGHT ATRIUM on cath lab run!",
    shuntPath: "M 185 102 L 118 102",
    shuntColor: "#c81e3c",
  },
  {
    id: "vsd",
    short: "VSD",
    title: "Ventricular Septal Defect (VSD)",
    type: "L → R (Acyanotic)",
    variant: "warning",
    direction: "Left Ventricle → Right Ventricle",
    murmur: "Harsh holosystolic murmur at LLSB",
    spo2: "Normal (unless Eisenmenger)",
    summary:
      "Most common congenital heart defect. High-pressure LV blood jets across the septum into the RV during systole, increasing LA/LV volume load.",
    vivaPearl: "Small VSDs often sound LOUDER than large ones; O₂ step-up is in the RV!",
    shuntPath: "M 185 182 L 118 182",
    shuntColor: "#c81e3c",
  },
  {
    id: "pda",
    short: "PDA",
    title: "Patent Ductus Arteriosus (PDA)",
    type: "L → R (Acyanotic)",
    variant: "warning",
    direction: "Aorta → Pulmonary Artery",
    murmur: "Continuous 'machinery' murmur (left infraclavicular)",
    spo2: "Normal (differential cyanosis if reversed)",
    summary:
      "Persistent fetal connection between descending aorta and pulmonary artery shunts oxygenated blood continuously throughout both systole and diastole.",
    vivaPearl: "Wide pulse pressure + bounding pulses; close medically in preemies with indomethacin/ibuprofen.",
    shuntPath: "M 176 48 Q 150 26 122 50",
    shuntColor: "#c81e3c",
  },
  {
    id: "tof",
    short: "TOF",
    title: "Tetralogy of Fallot (TOF)",
    type: "R → L (Cyanotic)",
    variant: "error",
    direction: "Right Ventricle → Left Ventricle / Overriding Aorta",
    murmur: "Systolic ejection murmur (pulmonary stenosis)",
    spo2: "Low (cyanosis / 'Tet spells')",
    summary:
      "Four hallmarks: Pulmonary stenosis, RV hypertrophy, Overriding aorta, and VSD. Severe RVOT obstruction forces deoxygenated blood into the systemic circulation.",
    vivaPearl: "'Boot-shaped heart' (coeur en sabot) on CXR; squatting eases Tet spells by raising SVR!",
    shuntPath: "M 118 182 L 185 162",
    shuntColor: "#2563eb",
  },
];

export function ShuntsLabClient() {
  const [id, setId] = useState<ShuntId>("vsd");
  const info = SHUNTS.find((s) => s.id === id) ?? SHUNTS[0];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2 border border-border bg-surface p-4">
        {SHUNTS.map((s) => (
          <button
            key={s.id}
            type="button"
            aria-pressed={id === s.id}
            onClick={() => setId(s.id)}
            className={`min-h-[38px] border px-4 text-xs font-semibold ${
              id === s.id
                ? "border-primary-bg bg-primary-bg text-text-on-primary"
                : "border-border bg-background text-text-primary hover:border-primary hover:text-primary"
            }`}
          >
            {s.short}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Animated 4-Chamber Blood Flow Diagram */}
        <div className="flex flex-col items-center justify-center border border-border bg-surface p-5 lg:col-span-6">
          <svg
            viewBox="0 0 300 256"
            className="w-full max-w-[330px]"
            role="img"
            aria-label={`Animated heart blood flow diagram showing ${info.title}`}
          >
            {/* Great Vessels */}
            <path
              d="M 118 72 L 118 32"
              stroke="#2563eb"
              strokeWidth="12"
              opacity="0.3"
            />
            <path
              d="M 118 72 L 118 32"
              stroke="#2563eb"
              strokeWidth="3.5"
              className="shunt-flow-stream"
            />
            <text x="118" y="20" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#2563eb">
              PA
            </text>

            <path
              d="M 182 72 L 182 32"
              stroke="#c81e3c"
              strokeWidth="12"
              opacity="0.3"
            />
            <path
              d="M 182 72 L 182 32"
              stroke="#c81e3c"
              strokeWidth="3.5"
              className="shunt-flow-stream"
            />
            <text x="182" y="20" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#c81e3c">
              Aorta
            </text>

            {/* Right Chambers (Blue) */}
            <rect
              x="54"
              y="72"
              width="86"
              height="60"
              fill="#1f4e79"
              fillOpacity="0.18"
              stroke="#1f4e79"
              strokeWidth="2"
            />
            <text x="86" y="106" textAnchor="middle" fontSize="13" fontWeight="700" fill="#1f4e79">
              RA
            </text>

            <rect
              x="54"
              y="140"
              width="86"
              height="82"
              fill="#1f4e79"
              fillOpacity="0.24"
              stroke="#1f4e79"
              strokeWidth="2"
            />
            <text x="86" y="186" textAnchor="middle" fontSize="13" fontWeight="700" fill="#1f4e79">
              RV
            </text>

            {/* Left Chambers (Crimson) */}
            <rect
              x="160"
              y="72"
              width="86"
              height="60"
              fill="#a30f2d"
              fillOpacity="0.18"
              stroke="#a30f2d"
              strokeWidth="2"
            />
            <text x="214" y="106" textAnchor="middle" fontSize="13" fontWeight="700" fill="#a30f2d">
              LA
            </text>

            <rect
              x="160"
              y="140"
              width="86"
              height="82"
              fill="#a30f2d"
              fillOpacity="0.24"
              stroke="#a30f2d"
              strokeWidth="2"
            />
            <text x="214" y="186" textAnchor="middle" fontSize="13" fontWeight="700" fill="#a30f2d">
              LV
            </text>

            {/* Normal Vertical Flow Streams */}
            <path d="M 76 122 L 76 154" stroke="#2563eb" strokeWidth="3" className="shunt-flow-stream" />
            <path d="M 224 122 L 224 154" stroke="#c81e3c" strokeWidth="3" className="shunt-flow-stream" />

            {/* Animated Shunt Bridge */}
            {info.shuntPath && (
              <>
                <path
                  d={info.shuntPath}
                  fill="none"
                  stroke={info.shuntColor}
                  strokeWidth="12"
                  opacity="0.24"
                />
                <path
                  d={info.shuntPath}
                  fill="none"
                  stroke={info.shuntColor}
                  strokeWidth="4.5"
                  className="shunt-flow-stream"
                />
              </>
            )}

            <text x="150" y="244" textAnchor="middle" fontSize="9.5" fill="var(--color-text-secondary)">
              Blue = Deoxygenated · Crimson = Oxygenated
            </text>
          </svg>
        </div>

        {/* Details Card */}
        <div className="border border-border border-l-4 border-l-primary bg-surface p-6 lg:col-span-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="overline-label text-primary">{info.short}</span>
            <Badge variant={info.variant} uppercase>
              {info.type}
            </Badge>
          </div>
          <h2 className="mt-2 font-serif text-2xl">{info.title}</h2>
          <p className="mt-3 text-sm leading-relaxed text-text-primary">
            {info.summary}
          </p>

          <dl className="mt-4 space-y-2 border-y border-border py-4 text-sm">
            <div>
              <dt className="font-semibold text-text-primary">Flow direction</dt>
              <dd className="text-text-secondary">{info.direction}</dd>
            </div>
            <div>
              <dt className="font-semibold text-text-primary">Classic murmur</dt>
              <dd className="text-text-secondary">{info.murmur}</dd>
            </div>
            <div>
              <dt className="font-semibold text-text-primary">SpO₂ expectation</dt>
              <dd className="text-text-secondary">{info.spo2}</dd>
            </div>
          </dl>

          <p className="mt-4 text-xs text-text-secondary">
            <strong className="text-primary">Exam &amp; cath pearl:</strong>{" "}
            {info.vivaPearl}
          </p>
        </div>
      </div>
    </div>
  );
}
