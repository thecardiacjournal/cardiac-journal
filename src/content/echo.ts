export type EchoDiagramId =
  | "plax"
  | "a4c"
  | "psax"
  | "mmode"
  | "subcostal-ivc"
  | "cw-doppler-as";

export interface EchoMeasurement {
  parameter: string;
  value: string;
  reference: string;
}

export interface EchoCase {
  slug: string;
  title: string;
  viewType:
    | "Parasternal views"
    | "Apical views"
    | "Subcostal views"
    | "M-mode & Doppler";
  pathology: "Normal reference" | "Valvular disease" | "Hemodynamics" | "Chamber assessment";
  acousticWindow: string;
  probeFrequency: string;
  diagramId: EchoDiagramId;
  summary: string;
  keyFindings: string[];
  measurements: EchoMeasurement[];
  interpretationSteps: string[];
  attribution: string;
  lastReviewed: string;
}

export const ECHO_CASES: EchoCase[] = [
  {
    slug: "parasternal-long-axis-normal",
    title: "Parasternal long-axis (PLAX) view",
    viewType: "Parasternal views",
    pathology: "Normal reference",
    acousticWindow: "Left sternal border, 3rd–4th intercostal space (index marker to right shoulder)",
    probeFrequency: "2.5–3.5 MHz phased-array transducer",
    diagramId: "plax",
    summary:
      "Foundational transthoracic echocardiography (TTE) view showing the left ventricle (LV), left atrium (LA), right ventricular outflow tract (RVOT), aortic root, mitral valve, and aortic valve in one plane.",
    keyFindings: [
      "Left ventricle shows normal cavity size with symmetric systolic wall thickening.",
      "Interventricular septum (IVS) aligns smoothly with the anterior aortic wall (septal-aortic continuity).",
      "Anterior mitral leaflet approaches the septum during early diastole without systolic anterior motion.",
      "Descending thoracic aorta sits posterior to the left atrium, distinguishing pleural from pericardial effusion.",
    ],
    measurements: [
      { parameter: "LV internal diameter (diastole, LVIDd)", value: "48 mm (4.8 cm)", reference: "42–58 mm (male) / 38–52 mm (female)" },
      { parameter: "IVS thickness (diastole)", value: "9 mm (0.9 cm)", reference: "6–10 mm" },
      { parameter: "LV posterior wall (diastole)", value: "9 mm (0.9 cm)", reference: "6–10 mm" },
      { parameter: "Left atrial anteroposterior diameter", value: "34 mm (3.4 cm)", reference: "≤40 mm" },
    ],
    interpretationSteps: [
      "Confirm orientation: RVOT sits anteriorly at the top, left ventricle at the left, aorta and left atrium to the right.",
      "Inspect mitral and aortic valve leaflets for thickening, calcification, prolapse, or restricted excursion.",
      "Measure LVIDd, IVS, and posterior wall strictly perpendicular to the LV long axis at the tips of the mitral leaflets.",
      "Check the posterior pericardial space relative to the descending aorta to exclude effusion.",
    ],
    attribution: "Original anatomical schematic by The Cardiac Journal (no patient identifiers).",
    lastReviewed: "December 2026",
  },
  {
    slug: "apical-four-chamber",
    title: "Apical four-chamber (A4C) view",
    viewType: "Apical views",
    pathology: "Chamber assessment",
    acousticWindow: "Cardiac apex, 5th intercostal space mid-clavicular line (index marker to left flank)",
    probeFrequency: "2.5–3.5 MHz phased-array transducer",
    diagramId: "a4c",
    summary:
      "Primary view for comparing all four cardiac chambers simultaneously, calculating biplane left ventricular ejection fraction (LVEF), and acquiring parallel mitral and tricuspid Doppler signals.",
    keyFindings: [
      "Left ventricle is normally the apex-forming chamber; right ventricle occupies roughly two-thirds the length.",
      "Tricuspid valve septal leaflet inserts slightly more apically than the anterior mitral leaflet (normal offset).",
      "Clear alignment of the ultrasound beam with transmitral inflow for pulsed-wave (PW) Doppler E/A ratio.",
    ],
    measurements: [
      { parameter: "Simpson biplane LVEF", value: "60%", reference: "≥52% (male) / ≥54% (female)" },
      { parameter: "LA volume index (LAVI)", value: "28 mL/m²", reference: "≤34 mL/m²" },
      { parameter: "Mitral E/A ratio", value: "1.2", reference: "0.8–2.0 (age-dependent)" },
      { parameter: "TAPSE (RV systolic function)", value: "22 mm", reference: "≥17 mm" },
    ],
    interpretationSteps: [
      "Ensure true apical positioning with a vertical interventricular septum and avoid LV foreshortening.",
      "Compare chamber proportions (RV basal diameter should be smaller than LV basal diameter).",
      "Trace endocardial borders at end-diastole and end-systole using the modified Simpson method of discs.",
      "Apply color flow Doppler across mitral and tricuspid valves to screen for regurgitation jets.",
    ],
    attribution: "Original anatomical schematic by The Cardiac Journal (no patient identifiers).",
    lastReviewed: "December 2026",
  },
  {
    slug: "parasternal-short-axis-mv",
    title: "Parasternal short-axis (PSAX) — mitral level",
    viewType: "Parasternal views",
    pathology: "Normal reference",
    acousticWindow: "Left sternal border, rotated 90° clockwise from PLAX (index marker to left shoulder)",
    probeFrequency: "2.5–3.5 MHz phased-array transducer",
    diagramId: "psax",
    summary:
      "Cross-sectional 'fish-mouth' view of the mitral valve leaflets framed within a circular left ventricle, essential for regional wall motion assessment and mitral stenosis planimetry.",
    keyFindings: [
      "Circular left ventricle throughout the cardiac cycle; flat or D-shaped septum suggests right ventricular pressure or volume overload.",
      "Anterior and posterior mitral leaflets open cleanly into a symmetric oval orifice during diastole.",
      "Allows direct planimetry of the mitral valve orifice area (MVA) at leaflet tips in mitral stenosis.",
    ],
    measurements: [
      { parameter: "Normal mitral valve area (MVA)", value: "4.6 cm²", reference: "4.0–6.0 cm²" },
      { parameter: "LV eccentricity index", value: "1.0", reference: "1.0 (normal circular LV)" },
    ],
    interpretationSteps: [
      "Start from the PLAX view and rotate the transducer 90° clockwise without losing the LV cavity.",
      "Sweep from base (aortic valve) to mitral level, papillary muscle level, and apex.",
      "Evaluate the septum shape at end-diastole (volume overload) and end-systole (pressure overload).",
      "Inspect all six basal/mid-ventricular wall segments for regional thickening.",
    ],
    attribution: "Original anatomical schematic by The Cardiac Journal (no patient identifiers).",
    lastReviewed: "December 2026",
  },
  {
    slug: "m-mode-lv-assessment",
    title: "M-mode left ventricular dimensions",
    viewType: "M-mode & Doppler",
    pathology: "Chamber assessment",
    acousticWindow: "Derived from PLAX cursor placed perpendicular at mitral leaflet tips",
    probeFrequency: "High temporal resolution (>1000 Hz sampling rate)",
    diagramId: "mmode",
    summary:
      "One-dimensional time-motion display providing unmatched temporal precision for measuring septal motion, wall thickness, cavity shortening, and aortic or mitral valve opening.",
    keyFindings: [
      "End-diastole corresponds to the onset of the QRS complex on the simultaneous ECG tracing.",
      "End-systole corresponds to the nadir of septal downward excursion (or peak posterior wall thickening).",
      "Regular sinusoidal motion of anterior and posterior walls reflects preserved global contractility.",
    ],
    measurements: [
      { parameter: "LVIDd (end-diastolic)", value: "49 mm", reference: "42–58 mm (male) / 38–52 mm (female)" },
      { parameter: "LVIDs (end-systolic)", value: "31 mm", reference: "25–40 mm (male) / 22–35 mm (female)" },
      { parameter: "Fractional shortening (FS)", value: "36.7%", reference: "25–43%" },
    ],
    interpretationSteps: [
      "Verify that the M-mode cursor cuts perpendicular to the ventricular walls without oblique angulation.",
      "Align measurements directly with the R wave peak (end-diastole) and minimal cavity diameter (end-systole).",
      "Calculate fractional shortening: ((LVIDd − LVIDs) / LVIDd) × 100.",
      "Confirm values against 2D biplane Simpson measurements rather than relying on Teichholz formula alone.",
    ],
    attribution: "Original time-motion schematic by The Cardiac Journal (no patient identifiers).",
    lastReviewed: "December 2026",
  },
  {
    slug: "subcostal-ivc-view",
    title: "Subcostal inferior vena cava (IVC) view",
    viewType: "Subcostal views",
    pathology: "Hemodynamics",
    acousticWindow: "Subxiphoid region, transducer angled cranially beneath the costal margin",
    probeFrequency: "2.5–3.5 MHz phased-array transducer",
    diagramId: "subcostal-ivc",
    summary:
      "Non-invasive hemodynamic view measuring IVC diameter and inspiratory collapsibility to estimate right atrial pressure (RAP).",
    keyFindings: [
      "IVC enters the posterior right atrium smoothly; hepatic vein joins proximally 1–2 cm from the junction.",
      "Inspiratory sniff lowers intrathoracic pressure, normally drawing blood forward and collapsing the IVC by >50%.",
      "Distinguish the thin-walled collapsible IVC from the thick-walled pulsatile abdominal aorta.",
    ],
    measurements: [
      { parameter: "IVC expiratory diameter", value: "16 mm (1.6 cm)", reference: "≤21 mm" },
      { parameter: "Inspiratory collapse (sniff)", value: "62%", reference: ">50% (normal)" },
      { parameter: "Estimated RAP", value: "3 mmHg (0.4 kPa)", reference: "0–5 mmHg" },
    ],
    interpretationSteps: [
      "Locate the hepatic vein joining the IVC to confirm anatomical identity.",
      "Measure IVC diameter 1–2 cm proximal to the IVC–right atrial junction during quiet expiration.",
      "Observe minimum diameter during a brisk inspiratory sniff and calculate percent collapse.",
      "Combine IVC diameter (≤21 vs. >21 mm) and collapse (>50% vs. <50%) to estimate RAP (3, 8, or 15 mmHg).",
    ],
    attribution: "Original anatomical schematic by The Cardiac Journal (no patient identifiers).",
    lastReviewed: "December 2026",
  },
  {
    slug: "cw-doppler-aortic-stenosis",
    title: "Continuous-wave (CW) Doppler — aortic stenosis",
    viewType: "M-mode & Doppler",
    pathology: "Valvular disease",
    acousticWindow: "Apical five-chamber (A5C) or right parasternal window aligned with aortic jet",
    probeFrequency: "Continuous-wave Doppler (no aliasing limit)",
    diagramId: "cw-doppler-as",
    summary:
      "Spectral velocity envelope across a stenotic aortic valve demonstrating high peak systolic velocity and elevated pressure gradients quantified by the simplified Bernoulli equation.",
    keyFindings: [
      "Dense, rounded parabolic envelope moving away from the apical transducer (below baseline).",
      "Peak velocity ≥4.0 m/s with mean gradient ≥40 mmHg indicates severe aortic stenosis (assuming normal flow).",
      "CW Doppler measures all velocities along the beam without aliasing, unlike pulsed-wave Doppler.",
    ],
    measurements: [
      { parameter: "Peak aortic jet velocity (Vmax)", value: "4.3 m/s", reference: "<2.0 m/s (normal)" },
      { parameter: "Peak gradient (4V²)", value: "74 mmHg (9.9 kPa)", reference: "<16 mmHg (normal)" },
      { parameter: "Mean pressure gradient", value: "46 mmHg (6.1 kPa)", reference: "<5 mmHg (normal)" },
      { parameter: "Calculated AVA (continuity eq.)", value: "0.78 cm²", reference: "3.0–4.0 cm²" },
    ],
    interpretationSteps: [
      "Acquire the highest velocity envelope from multiple windows (apical, right parasternal, suprasternal).",
      "Trace the outer border of the dense spectral envelope to compute peak velocity, mean gradient, and velocity time integral (VTI).",
      "Apply the simplified Bernoulli equation: ΔP = 4 × V².",
      "Always pair peak velocity with the continuity equation aortic valve area (AVA) to account for low-flow states.",
    ],
    attribution: "Original Doppler schematic by The Cardiac Journal (no patient identifiers).",
    lastReviewed: "December 2026",
  },
];

export const ECHO_VIEW_TYPES = [
  "All",
  "Parasternal views",
  "Apical views",
  "Subcostal views",
  "M-mode & Doppler",
] as const;
