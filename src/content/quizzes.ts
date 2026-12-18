export interface QuizQuestion {
  id: string;
  topic: string;
  question: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  explanation: string;
}

export interface MockTest {
  id: string;
  title: string;
  year: "Second Year" | "Third Year" | "Mixed";
  subject: string;
  difficulty: "Foundational" | "Intermediate" | "Exam level";
  durationMinutes: number;
  description: string;
  questions: QuizQuestion[];
}

export const MOCK_TESTS: MockTest[] = [
  {
    id: "second-year-pharmacology-core",
    title: "Cardiovascular pharmacology core check",
    year: "Second Year",
    subject: "Pharmacology",
    difficulty: "Foundational",
    durationMinutes: 8,
    description:
      "Covers generic drug mechanisms, antiarrhythmics, beta-adrenergic blockers, diuretics, and anticoagulation monitoring.",
    questions: [
      {
        id: "ph-1",
        topic: "Anticoagulation",
        question:
          "Which laboratory test is used routinely to monitor oral anticoagulation therapy with warfarin?",
        options: [
          "Activated partial thromboplastin time (aPTT)",
          "Prothrombin time with International Normalized Ratio (PT/INR)",
          "Anti-factor Xa assay",
          "Bleeding time",
        ],
        correctIndex: 1,
        explanation:
          "Warfarin inhibits vitamin K epoxide reductase, decreasing clotting factors II, VII, IX, and X. Because factor VII has the shortest half-life, the extrinsic pathway (measured by PT/INR) reflects warfarin effect accurately.",
      },
      {
        id: "ph-2",
        topic: "Antiarrhythmics",
        question:
          "Under the Vaughan Williams classification, amiodarone is primarily categorized as which class of antiarrhythmic drug?",
        options: [
          "Class IA (sodium channel blocker, prolonged repolarization)",
          "Class II (beta-adrenergic blocker)",
          "Class III (potassium channel blocker)",
          "Class IV (non-dihydropyridine calcium channel blocker)",
        ],
        correctIndex: 2,
        explanation:
          "Amiodarone is primarily a Class III potassium channel blocker that prolongs action potential duration and the effective refractory period, although it also exhibits Class I, II, and IV properties.",
      },
      {
        id: "ph-3",
        topic: "Heart failure",
        question:
          "Which class of medication directly inhibits the conversion of angiotensin I to angiotensin II and may cause a dry cough through bradykinin accumulation?",
        options: [
          "Angiotensin-converting enzyme (ACE) inhibitors such as enalapril",
          "Angiotensin II receptor blockers (ARBs) such as losartan",
          "Loop diuretics such as furosemide",
          "Mineralocorticoid receptor antagonists such as spironolactone",
        ],
        correctIndex: 0,
        explanation:
          "ACE also degrades bradykinin. Inhibiting ACE with agents like enalapril or ramipril increases bradykinin levels, explaining the characteristic dry, non-productive cough.",
      },
      {
        id: "ph-4",
        topic: "Vasoactive drugs",
        question:
          "What is the primary mechanism by which sublingual nitroglycerin relieves acute angina pectoris?",
        options: [
          "Direct positive inotropy increasing cardiac output",
          "Predominant venodilation reducing ventricular preload and myocardial oxygen demand",
          "Selective beta-1 blockade slowing heart rate",
          "Rapid inhibition of platelet aggregation",
        ],
        correctIndex: 1,
        explanation:
          "Nitroglycerin generates nitric oxide in vascular smooth muscle, increasing cGMP and causing predominantly venous dilation. Reduced venous return lowers preload, wall tension, and myocardial oxygen demand.",
      },
      {
        id: "ph-5",
        topic: "Emergency pharmacology",
        question:
          "Which antidote reverses severe unfractionated heparin anticoagulation?",
        options: [
          "Phytomenadione (vitamin K1)",
          "Protamine sulfate",
          "Idarucizumab",
          "Atropine sulfate",
        ],
        correctIndex: 1,
        explanation:
          "Protamine sulfate is a positively charged peptide that binds electrostatically to negatively charged unfractionated heparin, forming an inactive complex. Roughly 1 mg neutralizes 100 units of heparin.",
      },
    ],
  },
  {
    id: "second-year-intro-cct-ecg",
    title: "Electrocardiogram (ECG) fundamentals & instrumentation",
    year: "Second Year",
    subject: "Introduction to Cardiac Care Technology",
    difficulty: "Foundational",
    durationMinutes: 8,
    description:
      "Tests standard ECG paper calibration, limb and precordial lead placement, interval measurements, and artifact recognition.",
    questions: [
      {
        id: "icct-1",
        topic: "Calibration",
        question:
          "At standard paper speed of 25 mm/s, how much time does one small horizontal box (1 mm) represent?",
        options: ["0.02 seconds (20 ms)", "0.04 seconds (40 ms)", "0.10 seconds (100 ms)", "0.20 seconds (200 ms)"],
        correctIndex: 1,
        explanation:
          "At 25 mm/s, 1 mm equals 1 / 25 = 0.04 seconds (40 ms). One large box contains 5 small boxes, representing 0.20 seconds (200 ms).",
      },
      {
        id: "icct-2",
        topic: "Lead placement",
        question:
          "Where is precordial chest lead V4 placed during a standard 12-lead ECG acquisition?",
        options: [
          "Fourth intercostal space at the right sternal border",
          "Fourth intercostal space at the left sternal border",
          "Fifth intercostal space at the left mid-clavicular line",
          "Fifth intercostal space at the left mid-axillary line",
        ],
        correctIndex: 2,
        explanation:
          "Lead V4 sits in the 5th intercostal space at the left mid-clavicular line. Lead V3 is placed midway between V2 and V4; V5 sits at the anterior axillary line at the level of V4.",
      },
      {
        id: "icct-3",
        topic: "Intervals",
        question:
          "What is the normal duration of the PR interval in a healthy adult?",
        options: ["60–100 ms", "80–110 ms", "120–200 ms", "210–280 ms"],
        correctIndex: 2,
        explanation:
          "The normal PR interval spans 120–200 ms (3 to 5 small boxes), reflecting atrial depolarization and physiological delay in the atrioventricular (AV) node.",
      },
      {
        id: "icct-4",
        topic: "Rhythm recognition",
        question:
          "Which feature most reliably distinguishes atrial fibrillation from atrial flutter on a rhythm strip?",
        options: [
          "Ventricular rate greater than 100 beats/min",
          "Irregularly irregular R–R intervals with absent organized P or sawtooth waves",
          "Narrow QRS complexes under 120 ms",
          "Presence of inverted T waves in lead III",
        ],
        correctIndex: 1,
        explanation:
          "Atrial fibrillation shows chaotic fibrillatory baseline activity and completely unpredictable (irregularly irregular) R–R intervals. Typical atrial flutter exhibits uniform sawtooth waves at ~300 beats/min.",
      },
      {
        id: "icct-5",
        topic: "Patient safety",
        question:
          "Which electrical safety feature minimizes alternating current (50/60 Hz) power-line interference on an ECG tracing?",
        options: [
          "Low-frequency filter set to 5 Hz",
          "Proper skin preparation, matched electrode impedance, and notch filter",
          "Increasing paper speed to 50 mm/s",
          "Doubling vertical gain to 20 mm/mV",
        ],
        correctIndex: 1,
        explanation:
          "Clean, dry skin, low and balanced electrode-to-skin impedance, avoiding coiled lead wires near power cables, and a dedicated 50/60 Hz notch filter suppress AC interference.",
      },
    ],
  },
  {
    id: "third-year-clinical-echo-cath",
    title: "Clinical echocardiography & cardiac catheterization",
    year: "Third Year",
    subject: "Clinical & Applied CCT",
    difficulty: "Exam level",
    durationMinutes: 10,
    description:
      "High-yield Third Year assessment covering Doppler physics, aortic stenosis grading, coronary hemodynamics, and cath lab safety.",
    questions: [
      {
        id: "clin-1",
        topic: "Doppler hemodynamics",
        question:
          "Using the simplified Bernoulli equation (ΔP = 4V²), a peak aortic jet velocity of 4.0 m/s corresponds to what peak pressure gradient?",
        options: ["16 mmHg", "32 mmHg", "48 mmHg", "64 mmHg"],
        correctIndex: 3,
        explanation:
          "ΔP = 4 × (4.0)² = 4 × 16 = 64 mmHg. A peak velocity ≥4.0 m/s with a mean gradient ≥40 mmHg is a hallmark threshold for severe aortic stenosis.",
      },
      {
        id: "clin-2",
        topic: "Echocardiography views",
        question:
          "In the parasternal long-axis (PLAX) view, which landmark distinguishes a pericardial effusion from a left pleural effusion?",
        options: [
          "Descending thoracic aorta (pericardial tracks anterior to it)",
          "Left atrial appendage",
          "Superior vena cava",
          "Right ventricular apex",
        ],
        correctIndex: 0,
        explanation:
          "Pericardial effusion tracks anterior to the descending thoracic aorta (between the left ventricular posterior wall and the aorta). A pleural effusion tracks posterior and lateral to the descending aorta.",
      },
      {
        id: "clin-3",
        topic: "Cath lab hemodynamics",
        question:
          "What is the normal mean pulmonary capillary wedge pressure (PCWP), which approximates left atrial pressure?",
        options: ["0–4 mmHg", "6–12 mmHg", "18–25 mmHg", "30–40 mmHg"],
        correctIndex: 1,
        explanation:
          "Normal mean PCWP is 6–12 mmHg (0.8–1.6 kPa). Values above 15–18 mmHg suggest elevated left ventricular filling pressure and pulmonary venous congestion.",
      },
      {
        id: "clin-4",
        topic: "Radiation safety",
        question:
          "Which three foundational principles govern occupational radiation protection in the cardiac catheterization laboratory?",
        options: [
          "Speed, magnification, and voltage",
          "Time, distance, and shielding",
          "Collimation, contrast volume, and frame rate only",
          "Temperature, grounding, and humidity",
        ],
        correctIndex: 1,
        explanation:
          "The ALARA ('as low as reasonably achievable') approach centers on minimizing fluoroscopy time, maximizing distance from the scatter source (inverse square law), and using lead shielding.",
      },
      {
        id: "clin-5",
        topic: "Coronary anatomy",
        question:
          "Which coronary artery supplies the sinoatrial (SA) node in approximately 60% of individuals?",
        options: [
          "Left anterior descending (LAD) artery",
          "Right coronary artery (RCA)",
          "Obtuse marginal branch",
          "Diagonal branch",
        ],
        correctIndex: 1,
        explanation:
          "The SA nodal artery arises from the proximal right coronary artery in roughly 60% of people and from the left circumflex artery in the remaining ~40%.",
      },
    ],
  },
];
