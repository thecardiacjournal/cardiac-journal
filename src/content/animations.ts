export type AnimationVisualId =
  | "cardiac-cycle"
  | "conduction-system"
  | "coronary-circulation";

export interface AnimationStep {
  title: string;
  timeRange: string;
  progressStart: number; // 0 to 1
  progressEnd: number;   // 0 to 1
  description: string;
}

export interface AnimationModule {
  slug: string;
  title: string;
  category: "Physiology" | "Electrophysiology" | "Anatomy";
  durationSeconds: number;
  visualId: AnimationVisualId;
  summary: string;
  learningObjectives: string[];
  steps: AnimationStep[];
  attribution: string;
  lastReviewed: string;
}

export const ANIMATION_MODULES: AnimationModule[] = [
  {
    slug: "cardiac-cycle-phases",
    title: "The cardiac cycle and valve mechanics",
    category: "Physiology",
    durationSeconds: 16,
    visualId: "cardiac-cycle",
    summary:
      "Interactive schematic linking mechanical chamber contraction, mitral and aortic valve opening, left ventricular pressure, and the simultaneous ECG phase.",
    learningObjectives: [
      "Distinguish isovolumetric contraction from rapid ejection.",
      "Correlate S1 ('lub') with AV valve closure and S2 ('dub') with semilunar valve closure.",
      "Identify why the ventricles fill passively before atrial kick.",
    ],
    steps: [
      {
        title: "Ventricular filling (diastole)",
        timeRange: "0–4 s",
        progressStart: 0,
        progressEnd: 0.25,
        description:
          "Mitral and tricuspid valves are open while aortic and pulmonic valves remain closed. Blood flows passively from atria into relaxing ventricles.",
      },
      {
        title: "Atrial systole ('atrial kick')",
        timeRange: "4–6.5 s",
        progressStart: 0.25,
        progressEnd: 0.41,
        description:
          "Corresponds to the ECG P wave. Atrial contraction delivers the final ~20% of ventricular end-diastolic volume just before mitral closure.",
      },
      {
        title: "Isovolumetric contraction & S1",
        timeRange: "6.5–9 s",
        progressStart: 0.41,
        progressEnd: 0.56,
        description:
          "Triggered by the QRS complex. Rising ventricular pressure closes the mitral valve (first heart sound, S1) while all four valves are briefly closed.",
      },
      {
        title: "Ventricular ejection",
        timeRange: "9–13 s",
        progressStart: 0.56,
        progressEnd: 0.81,
        description:
          "Once left ventricular pressure exceeds aortic diastolic pressure (~80 mmHg), the aortic valve opens and blood ejects into the systemic circulation.",
      },
      {
        title: "Isovolumetric relaxation & S2",
        timeRange: "13–16 s",
        progressStart: 0.81,
        progressEnd: 1,
        description:
          "Ventricular pressure falls during repolarization (T wave). The aortic valve snaps shut (second heart sound, S2) before mitral opening restarts filling.",
      },
    ],
    attribution: "Original interactive SVG schematic by The Cardiac Journal.",
    lastReviewed: "December 2026",
  },
  {
    slug: "electrical-conduction-system",
    title: "Cardiac electrical conduction pathway",
    category: "Electrophysiology",
    durationSeconds: 12,
    visualId: "conduction-system",
    summary:
      "Step-by-step visualization of impulse propagation from the sinoatrial (SA) node through the atrioventricular (AV) node, bundle of His, bundle branches, and Purkinje fibers.",
    learningObjectives: [
      "Trace the physiological route of normal cardiac depolarization.",
      "Explain why the AV node delays conduction before ventricular activation.",
      "Connect each anatomical conduction structure to its ECG waveform.",
    ],
    steps: [
      {
        title: "Sinoatrial (SA) node firing",
        timeRange: "0–2.4 s",
        progressStart: 0,
        progressEnd: 0.2,
        description:
          "The primary pacemaker at the junction of the superior vena cava and right atrium initiates spontaneous depolarization at 60–100 beats/min.",
      },
      {
        title: "Internodal atrial depolarization",
        timeRange: "2.4–4.8 s",
        progressStart: 0.2,
        progressEnd: 0.4,
        description:
          "Impulses travel across both atria via internodal pathways and Bachmann's bundle, generating the upright P wave in lead II.",
      },
      {
        title: "Atrioventricular (AV) nodal delay",
        timeRange: "4.8–7.2 s",
        progressStart: 0.4,
        progressEnd: 0.6,
        description:
          "Slow conduction through the AV node creates the flat PR segment, giving atria time to empty into ventricles before systole.",
      },
      {
        title: "Bundle of His & bundle branches",
        timeRange: "7.2–9.6 s",
        progressStart: 0.6,
        progressEnd: 0.8,
        description:
          "The impulse enters the sole electrical bridge to the ventricles, splitting into right and left bundle branches along the septum.",
      },
      {
        title: "Purkinje network activation",
        timeRange: "9.6–12 s",
        progressStart: 0.8,
        progressEnd: 1,
        description:
          "Rapid subendocardial Purkinje fibers spread excitation apex-to-base, creating a synchronous narrow QRS complex.",
      },
    ],
    attribution: "Original interactive SVG schematic by The Cardiac Journal.",
    lastReviewed: "December 2026",
  },
  {
    slug: "coronary-artery-blood-supply",
    title: "Coronary artery perfusion and territories",
    category: "Anatomy",
    durationSeconds: 12,
    visualId: "coronary-circulation",
    summary:
      "Schematic highlighting epicardial coronary perfusion from the aortic root into the left main, LAD, LCx, and right coronary arteries.",
    learningObjectives: [
      "Identify the three major epicardial coronary arteries.",
      "Match myocardial walls and ECG lead groups to their primary blood supply.",
      "Note why left ventricular coronary perfusion peaks during diastole.",
    ],
    steps: [
      {
        title: "Aortic root & coronary ostia",
        timeRange: "0–3 s",
        progressStart: 0,
        progressEnd: 0.25,
        description:
          "Left and right coronary arteries arise directly from the sinuses of Valsalva immediately above the aortic valve leaflets.",
      },
      {
        title: "Left anterior descending (LAD) artery",
        timeRange: "3–6 s",
        progressStart: 0.25,
        progressEnd: 0.5,
        description:
          "Descends along the anterior interventricular groove supplying the anterior wall, apex, and anterior two-thirds of the septum (leads V1–V4).",
      },
      {
        title: "Left circumflex (LCx) artery",
        timeRange: "6–9 s",
        progressStart: 0.5,
        progressEnd: 0.75,
        description:
          "Travels posteriorly in the left AV groove supplying the lateral wall of the left ventricle (leads I, aVL, V5–V6).",
      },
      {
        title: "Right coronary artery (RCA)",
        timeRange: "9–12 s",
        progressStart: 0.75,
        progressEnd: 1,
        description:
          "Courses along the right AV groove supplying the right ventricle, SA/AV nodes (in most hearts), and inferior wall (leads II, III, aVF).",
      },
    ],
    attribution: "Original interactive SVG schematic by The Cardiac Journal.",
    lastReviewed: "December 2026",
  },
];
