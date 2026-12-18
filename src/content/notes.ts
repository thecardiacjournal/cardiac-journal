import type { CalloutType } from "@/components/Callout";

export interface NoteTable {
  caption?: string;
  columns: { key: string; label: string; align?: "left" | "right" }[];
  rows: Record<string, string | number>[];
}

export interface NoteSection {
  id: string;
  heading: string;
  paragraphs: string[];
  bullets?: string[];
  table?: NoteTable;
  callout?: {
    type: CalloutType;
    title?: string;
    body: string;
  };
}

export interface ResourceFormatSummary {
  format: "Lecture presentations" | "Handwritten notes" | "Typed notes";
  status: "Available" | "In review";
  detail: string;
}

export interface SubjectNote {
  slug: string;
  year: "Second Year" | "Third Year";
  yearSlug: "second-year" | "third-year";
  title: string;
  shortTitle: string;
  summary: string;
  estimatedReadMinutes: number;
  lastReviewed: string;
  learningObjectives: string[];
  resourceFormats: ResourceFormatSummary[];
  sections: NoteSection[];
  references: string[];
  examPrepAnchor: string;
}

export interface ExamPrepTopic {
  subject: string;
  subjectHref: string;
  pyqs: string[];
  mostRepeated: string[];
}

export const SUBJECT_NOTES: SubjectNote[] = [
  // ================= SECOND YEAR =================
  {
    slug: "applied-pathology-and-microbiology",
    year: "Second Year",
    yearSlug: "second-year",
    title: "Applied Pathology & Applied Microbiology",
    shortTitle: "Pathology & Microbiology",
    summary:
      "Core cardiovascular disease mechanisms including atherosclerosis, myocardial infarction evolution, infective endocarditis, rheumatic heart disease, and hospital infection control.",
    estimatedReadMinutes: 9,
    lastReviewed: "December 2026",
    learningObjectives: [
      "Outline the cellular stages of atherosclerotic plaque development and thrombosis.",
      "Describe the macroscopic and microscopic timeline of acute myocardial infarction.",
      "Differentiate common microbial pathogens causing infective endocarditis and device infections.",
      "Apply sterilization and aseptic precautions inside cardiac diagnostic and catheterization units.",
    ],
    resourceFormats: [
      {
        format: "Lecture presentations",
        status: "Available",
        detail: "Structured slide outlines covering atherosclerosis, endocarditis, and sterilization protocols.",
      },
      {
        format: "Handwritten notes",
        status: "In review",
        detail: "Annotated pathology timelines and microbiology quick-revision flowcharts being prepared.",
      },
      {
        format: "Typed notes",
        status: "Available",
        detail: "Full reading guide below with clinical comparison tables and exam-focused callouts.",
      },
    ],
    sections: [
      {
        id: "atherosclerosis",
        heading: "Atherosclerosis and plaque vulnerability",
        paragraphs: [
          "Atherosclerosis is a chronic inflammatory disorder of medium- and large-sized elastic and muscular arteries. It begins with endothelial dysfunction triggered by hypertension, dyslipidemia, smoking, or hyperglycemia.",
          "Low-density lipoprotein (LDL) particles enter the intima, undergo oxidation, and recruit monocytes that differentiate into lipid-laden macrophages (foam cells). Smooth muscle cells migrate from the media to form a fibrous cap over a necrotic lipid core.",
        ],
        callout: {
          type: "key-point",
          body: "Plaque rupture risk depends more on cap composition than luminal stenosis percentage. Vulnerable plaques feature a thin fibrous cap, large lipid core, and dense macrophage infiltration.",
        },
      },
      {
        id: "mi-evolution",
        heading: "Evolution of acute myocardial infarction (MI)",
        paragraphs: [
          "Complete coronary occlusion rapidly depletes intracellular adenosine triphosphate (ATP). Reversible myocyte injury lasts roughly 20–30 minutes; beyond that, irreversible coagulative necrosis proceeds from subendocardium toward subepicardium.",
        ],
        table: {
          caption: "Pathologic progression of myocardial infarction",
          columns: [
            { key: "time", label: "Time after occlusion" },
            { key: "gross", label: "Macroscopic appearance" },
            { key: "micro", label: "Microscopic features" },
          ],
          rows: [
            { time: "0–4 hours", gross: "Usually no visible change", micro: "Wavy fibers at border; early edema" },
            { time: "12–24 hours", gross: "Dark mottling", micro: "Early coagulative necrosis, contraction bands, neutrophils" },
            { time: "1–3 days", gross: "Mottling with yellow-tan center", micro: "Dense neutrophilic infiltrate, loss of nuclei" },
            { time: "1–2 weeks", gross: "Red-gray depressed borders", micro: "Macrophage phagocytosis and granulation tissue" },
            { time: "2+ months", gross: "Gray-white firm scar", micro: "Dense collagenous fibrosis" },
          ],
        },
      },
      {
        id: "endocarditis-micro",
        heading: "Infective endocarditis and aseptic practice",
        paragraphs: [
          "Infective endocarditis develops when circulating microbes adhere to damaged valvular endothelium coated with fibrin-platelet vegetations. Blood culture collection prior to empiric antibiotics remains the diagnostic cornerstone.",
        ],
        bullets: [
          "Subacute native valve endocarditis: viridans group streptococci (most common after dental procedures).",
          "Acute aggressive endocarditis and prosthetic/device infections: Staphylococcus aureus and coagulase-negative staphylococci.",
          "Hospital sterilization: autoclaving (121 °C at 15 psi for 15–20 min) for heat-stable instruments; chemical or ethylene oxide methods for heat-sensitive cardiac catheters.",
        ],
        callout: {
          type: "exam-tip",
          body: "Expect short-note questions distinguishing rheumatic heart disease (Aschoff bodies, Anitschkow cells, mitral stenosis 'fish-mouth' deformity) from infective endocarditis vegetations.",
        },
      },
    ],
    references: [
      "Kumar V, Abbas AK, Aster JC. Robbins and Cotran Pathologic Basis of Disease (10th ed.).",
      "World Health Organization (WHO). Decontamination and Reprocessing of Medical Devices for Health-care Facilities.",
    ],
    examPrepAnchor: "/cardiology-notes/second-year-exam-preparation",
  },
  {
    slug: "introduction-to-cardiac-care-technology",
    year: "Second Year",
    yearSlug: "second-year",
    title: "Introduction to Cardiac Care Technology",
    shortTitle: "Intro to Cardiac Care Technology",
    summary:
      "Foundational principles of cardiac anatomy, 12-lead electrocardiogram (ECG) acquisition, patient monitoring, electrical safety, and basic diagnostic equipment.",
    estimatedReadMinutes: 8,
    lastReviewed: "December 2026",
    learningObjectives: [
      "Describe the standard 12-lead ECG electrode positions and paper calibration constants.",
      "Perform systematic rhythm analysis (rate, rhythm, P wave, PR, QRS, ST–T).",
      "Identify common ECG artifacts and practical troubleshooting steps.",
      "Apply hospital electrical safety and patient privacy principles during testing.",
    ],
    resourceFormats: [
      {
        format: "Lecture presentations",
        status: "Available",
        detail: "12-lead placement diagrams, Einthoven triangle overview, and monitor safety slides.",
      },
      {
        format: "Handwritten notes",
        status: "Available",
        detail: "Concise calibration formulas and quick bedside rhythm checklists.",
      },
      {
        format: "Typed notes",
        status: "Available",
        detail: "Complete Second Year orientation text with standardized lead placement table.",
      },
    ],
    sections: [
      {
        id: "ecg-calibration",
        heading: "Standard ECG calibration and grid measurements",
        paragraphs: [
          "The electrocardiogram (ECG) records cardiac electrical potential differences between surface electrodes over time. Accurate measurement requires confirming calibration before reading any waveform.",
          "Standard clinical recording runs at 25 mm/s horizontally and 10 mm/mV vertically. One small box (1 mm) equals 0.04 s (40 ms) horizontally and 0.1 mV vertically; one large box (5 mm) equals 0.20 s (200 ms) horizontally and 0.5 mV vertically.",
        ],
        callout: {
          type: "clinical-note",
          body: "Always verify the calibration pulse (rectangle 2 large boxes tall × 1 large box wide) before commenting on left ventricular hypertrophy voltage criteria or ST deviation.",
        },
      },
      {
        id: "precordial-leads",
        heading: "Standard precordial chest lead placement",
        paragraphs: [
          "Consistent anatomical placement prevents false anterior Q waves or ST shifts during serial comparisons.",
        ],
        table: {
          caption: "Precordial leads (V1–V6) anatomical landmarks",
          columns: [
            { key: "lead", label: "Lead" },
            { key: "position", label: "Anatomical position" },
            { key: "territory", label: "Primary myocardial region" },
          ],
          rows: [
            { lead: "V1", position: "4th intercostal space, right sternal border", territory: "Septal / right ventricle" },
            { lead: "V2", position: "4th intercostal space, left sternal border", territory: "Septal" },
            { lead: "V3", position: "Midway between V2 and V4", territory: "Anterior" },
            { lead: "V4", position: "5th intercostal space, left mid-clavicular line", territory: "Anterior" },
            { lead: "V5", position: "5th intercostal space, anterior axillary line (level with V4)", territory: "Lateral" },
            { lead: "V6", position: "5th intercostal space, mid-axillary line (level with V4)", territory: "Lateral" },
          ],
        },
      },
      {
        id: "artifacts-safety",
        heading: "Artifacts and electrical safety",
        paragraphs: [
          "Clean diagnostic tracings reduce misdiagnosis. The three most common artifacts are somatic muscle tremor (irregular jagged baseline), 50/60 Hz alternating current interference (uniform fine oscillation), and wandering baseline (poor adhesion or respiration).",
        ],
        callout: {
          type: "caution",
          body: "Never allow damaged cables, wet skin contact, or ungrounded auxiliary devices near patients with indwelling intracardiac wires because microshock thresholds are extremely low (~100 µA).",
        },
      },
    ],
    references: [
      "Surawicz B, Knilans T. Chou's Electrocardiography in Clinical Practice (6th ed.).",
      "American Heart Association (AHA) / ACC / HRS Recommendations for the Standardization and Interpretation of the ECG.",
    ],
    examPrepAnchor: "/cardiology-notes/second-year-exam-preparation",
  },
  {
    slug: "medicine-relevant-to-cardiac-care-technology",
    year: "Second Year",
    yearSlug: "second-year",
    title: "Medicine Relevant to Cardiac Care Technology",
    shortTitle: "Medicine Relevant to CCT",
    summary:
      "Clinical cardiology fundamentals covering ischemic heart disease, hypertension, heart failure, valvular disorders, and systemic conditions affecting the heart.",
    estimatedReadMinutes: 10,
    lastReviewed: "December 2026",
    learningObjectives: [
      "Differentiate chronic coronary syndrome, NSTEMI, and STEMI.",
      "Classify heart failure by ejection fraction and describe compensatory mechanisms.",
      "Recognize characteristic physical signs of common valvular heart diseases.",
      "Outline systemic diseases (diabetes, thyroid disorders, renal disease) impacting cardiac care.",
    ],
    resourceFormats: [
      {
        format: "Lecture presentations",
        status: "Available",
        detail: "Clinical case outlines covering acute coronary syndrome and heart failure staging.",
      },
      {
        format: "Handwritten notes",
        status: "In review",
        detail: "Summary sheets for valvular murmurs and NYHA functional classification.",
      },
      {
        format: "Typed notes",
        status: "Available",
        detail: "Structured clinical notes with diagnostic threshold tables.",
      },
    ],
    sections: [
      {
        id: "acs-spectrum",
        heading: "Acute coronary syndrome (ACS) spectrum",
        paragraphs: [
          "Acute coronary syndrome encompasses unstable angina, non-ST-elevation myocardial infarction (NSTEMI), and ST-elevation myocardial infarction (STEMI). Diagnosis integrates clinical symptoms, serial 12-lead ECG findings, and high-sensitivity cardiac troponin assays.",
        ],
        table: {
          caption: "Comparison of acute coronary syndrome presentations",
          columns: [
            { key: "condition", label: "Condition" },
            { key: "ecg", label: "Typical ECG finding" },
            { key: "troponin", label: "Cardiac troponin" },
          ],
          rows: [
            { condition: "Unstable angina", ecg: "Normal or transient ST/T changes", troponin: "Normal" },
            { condition: "NSTEMI", ecg: "ST depression or T-wave inversion", troponin: "Elevated (rise/fall)" },
            { condition: "STEMI", ecg: "Persistent convex ST elevation / new LBBB pattern", troponin: "Markedly elevated" },
          ],
        },
      },
      {
        id: "heart-failure",
        heading: "Heart failure classification and clinical presentation",
        paragraphs: [
          "Heart failure is classified using left ventricular ejection fraction (LVEF): reduced (HFrEF, ≤40%), mildly reduced (HFmrEF, 41–49%), and preserved (HFpEF, ≥50%). Symptoms stem from reduced forward cardiac output and elevated filling pressures.",
        ],
        bullets: [
          "Left-sided congestion: exertional dyspnea, orthopnea, paroxysmal nocturnal dyspnea, pulmonary crackles.",
          "Right-sided congestion: elevated jugular venous pressure (JVP), peripheral edema, hepatomegaly, ascites.",
          "Functional severity is commonly graded using the New York Heart Association (NYHA) Class I–IV scale.",
        ],
        callout: {
          type: "exam-tip",
          body: "Know the four pillars of guideline-directed medical therapy for HFrEF: ARNI/ACE inhibitor, evidence-based beta blocker, mineralocorticoid receptor antagonist, and SGLT2 inhibitor.",
        },
      },
    ],
    references: [
      "Loscalzo J, et al. Harrison's Principles of Internal Medicine (21st ed.).",
      "European Society of Cardiology (ESC) Guidelines for Acute Coronary Syndromes and Heart Failure.",
    ],
    examPrepAnchor: "/cardiology-notes/second-year-exam-preparation",
  },
  {
    slug: "pharmacology",
    year: "Second Year",
    yearSlug: "second-year",
    title: "Pharmacology",
    shortTitle: "Pharmacology",
    summary:
      "Generic-first reference covering cardiovascular drug classes: autonomic agents, antiarrhythmics, antihypertensives, antianginals, anticoagulants, antiplatelets, and inotropes.",
    estimatedReadMinutes: 9,
    lastReviewed: "December 2026",
    learningObjectives: [
      "Explain the mechanism of action and major adverse effects of core cardiovascular drug classes.",
      "Classify antiarrhythmic agents using the Vaughan Williams framework.",
      "Compare parenteral and oral anticoagulants along with their monitoring tests and reversal agents.",
    ],
    resourceFormats: [
      {
        format: "Lecture presentations",
        status: "Available",
        detail: "Mechanism diagrams for RAAS inhibitors, nitrates, and anticoagulation cascades.",
      },
      {
        format: "Handwritten notes",
        status: "Available",
        detail: "High-yield drug-class charts formatted for rapid viva and theory revision.",
      },
      {
        format: "Typed notes",
        status: "Available",
        detail: "Generic-first reference tables below with SI/conventional monitoring ranges.",
      },
    ],
    sections: [
      {
        id: "antiarrhythmics",
        heading: "Vaughan Williams antiarrhythmic classification",
        paragraphs: [
          "Understanding electrophysiological targets helps cardiac care technologists anticipate expected ECG changes such as PR prolongation, QRS widening, or QTc lengthening during infusions.",
        ],
        table: {
          caption: "Antiarrhythmic classes (generic names)",
          columns: [
            { key: "cls", label: "Class" },
            { key: "mechanism", label: "Primary mechanism" },
            { key: "examples", label: "Representative drugs" },
          ],
          rows: [
            { cls: "IA", mechanism: "Na+ channel block (moderate); prolongs APD", examples: "Procainamide, quinidine" },
            { cls: "IB", mechanism: "Na+ channel block (weak); shortens APD", examples: "Lidocaine, mexiletine" },
            { cls: "IC", mechanism: "Na+ channel block (strong); slows conduction", examples: "Flecainide, propafenone" },
            { cls: "II", mechanism: "Beta-adrenergic blockade", examples: "Metoprolol, bisoprolol, esmolol" },
            { cls: "III", mechanism: "K+ channel block; prolongs repolarization", examples: "Amiodarone, sotalol" },
            { cls: "IV", mechanism: "L-type Ca2+ channel block (AV nodal)", examples: "Verapamil, diltiazem" },
          ],
        },
        callout: {
          type: "caution",
          body: "Non-dihydropyridine calcium channel blockers (verapamil, diltiazem) should not be combined with intravenous beta blockers or used in HFrEF because of additive negative inotropy and AV block risk.",
        },
      },
      {
        id: "antithrombotics",
        heading: "Anticoagulants and reversal agents",
        paragraphs: [
          "Anticoagulation underpins percutaneous coronary intervention (PCI), atrial fibrillation stroke prevention, and mechanical valve care. Monitoring differs strictly by class.",
        ],
        table: {
          caption: "Anticoagulant comparison",
          columns: [
            { key: "drug", label: "Agent (generic)" },
            { key: "monitoring", label: "Routine monitoring" },
            { key: "reversal", label: "Primary reversal" },
          ],
          rows: [
            { drug: "Unfractionated heparin", monitoring: "aPTT / ACT (in cath lab)", reversal: "Protamine sulfate" },
            { drug: "Enoxaparin (LMWH)", monitoring: "Anti-Xa (selected patients)", reversal: "Partial with protamine" },
            { drug: "Warfarin", monitoring: "PT / INR (target 2.0–3.0 typical)", reversal: "Vitamin K1 / 4-factor PCC" },
            { drug: "Dabigatran", monitoring: "Not routinely required", reversal: "Idarucizumab" },
            { drug: "Apixaban / Rivaroxaban", monitoring: "Not routinely required", reversal: "Andexanet alfa / PCC" },
          ],
        },
      },
    ],
    references: [
      "Katzung BG. Basic & Clinical Pharmacology (15th ed.).",
      "Brunton LL, et al. Goodman & Gilman's The Pharmacological Basis of Therapeutics.",
    ],
    examPrepAnchor: "/cardiology-notes/second-year-exam-preparation",
  },

  // ================= THIRD YEAR =================
  {
    slug: "advance",
    year: "Third Year",
    yearSlug: "third-year",
    title: "Advance",
    shortTitle: "Advance",
    summary:
      "Advanced cardiac care technology topics covering cardiac catheterization laboratory workflow, coronary hemodynamics, implantable devices, and radiation safety.",
    estimatedReadMinutes: 10,
    lastReviewed: "December 2026",
    learningObjectives: [
      "Describe standard diagnostic cardiac catheterization equipment, manifolds, and hemodynamic pressure waveforms.",
      "Apply normal intracardiac pressure values to interpret valvular gradients and right heart studies.",
      "Outline core pacemaker nomenclature (NBG five-letter code) and radiation safety principles.",
    ],
    resourceFormats: [
      {
        format: "Lecture presentations",
        status: "Available",
        detail: "Hemodynamic tracing guides, catheterization lab layout, and ALARA radiation slides.",
      },
      {
        format: "Handwritten notes",
        status: "In review",
        detail: "Step-by-step right heart catheterization pressure calculation sheets.",
      },
      {
        format: "Typed notes",
        status: "Available",
        detail: "Advanced study text with normal intracardiac pressure tables.",
      },
    ],
    sections: [
      {
        id: "normal-pressures",
        heading: "Normal intracardiac and vascular pressures",
        paragraphs: [
          "During right and left heart catheterization, pressure transducers must be zeroed at the phlebostatic axis (mid-thoracic level at the 4th intercostal space) to avoid hydrostatic error.",
        ],
        table: {
          caption: "Normal adult resting pressures (SI and conventional units)",
          columns: [
            { key: "chamber", label: "Chamber / vessel" },
            { key: "mmhg", label: "Pressure (mmHg)", align: "right" },
            { key: "kpa", label: "Approx. (kPa)", align: "right" },
          ],
          rows: [
            { chamber: "Right atrium (mean)", mmhg: "2–6", kpa: "0.3–0.8" },
            { chamber: "Right ventricle (systolic / end-diastolic)", mmhg: "15–30 / 2–6", kpa: "2.0–4.0 / 0.3–0.8" },
            { chamber: "Pulmonary artery (systolic / diastolic)", mmhg: "15–30 / 8–12", kpa: "2.0–4.0 / 1.1–1.6" },
            { chamber: "Pulmonary capillary wedge (mean)", mmhg: "6–12", kpa: "0.8–1.6" },
            { chamber: "Left ventricle (systolic / end-diastolic)", mmhg: "100–140 / 4–12", kpa: "13.3–18.7 / 0.5–1.6" },
            { chamber: "Aorta (systolic / diastolic)", mmhg: "100–140 / 60–90", kpa: "13.3–18.7 / 8.0–12.0" },
          ],
        },
        callout: {
          type: "key-point",
          body: "Upcoming expansion: dedicated Cath Lab Case Studies are currently in development and will pair angiographic views with procedural pressure traces.",
        },
      },
      {
        id: "radiation-safety",
        heading: "Occupational radiation safety (ALARA)",
        paragraphs: [
          "Minimizing fluoroscopy dose protects both patients and staff inside interventional suites. The three core controls are time, distance, and shielding.",
        ],
        bullets: [
          "Time: use pulsed fluoroscopy at the lowest acceptable frame rate and store loops instead of repeated cine runs.",
          "Distance: scatter intensity follows the inverse square law — doubling distance reduces exposure to one quarter.",
          "Shielding: combine ceiling-suspended leaded glass, table skirts, lead aprons (0.5 mm lead equivalent), thyroid collars, and leaded eyewear.",
        ],
      },
    ],
    references: [
      "Kern MJ, Sorajja P, Lim MJ. The Cardiac Catheterization Handbook (6th ed.).",
      "Society for Cardiovascular Angiography and Interventions (SCAI) Radiation Safety Recommendations.",
    ],
    examPrepAnchor: "/cardiology-notes/third-year-exam-preparation",
  },
  {
    slug: "applied",
    year: "Third Year",
    yearSlug: "third-year",
    title: "Applied",
    shortTitle: "Applied",
    summary:
      "Applied cardiac diagnostic procedures including treadmill exercise stress testing (TMT), Holter ambulatory ECG monitoring, echocardiography physics, and tilt-table testing.",
    estimatedReadMinutes: 9,
    lastReviewed: "December 2026",
    learningObjectives: [
      "State the Bruce protocol stage speeds, grades, and termination criteria for exercise stress testing.",
      "Apply standard echocardiography ultrasound physics equations (wavelength, Doppler shift, Bernoulli).",
      "Describe indications, setup, and diary correlation for 24–48 hour Holter monitoring.",
    ],
    resourceFormats: [
      {
        format: "Lecture presentations",
        status: "Available",
        detail: "Bruce protocol stage tables, transducer physics, and ambulatory monitoring workflow.",
      },
      {
        format: "Handwritten notes",
        status: "Available",
        detail: "Formula revision sheets for Doppler equations and Duke treadmill score.",
      },
      {
        format: "Typed notes",
        status: "Available",
        detail: "Full applied diagnostics reference guide.",
      },
    ],
    sections: [
      {
        id: "bruce-protocol",
        heading: "Standard Bruce treadmill stress protocol",
        paragraphs: [
          "Exercise stress testing evaluates inducible myocardial ischemia, functional capacity (METs), and blood pressure or rhythm responses. Each Bruce stage lasts 3 minutes with progressive increases in speed and incline.",
        ],
        table: {
          caption: "Standard Bruce protocol stages",
          columns: [
            { key: "stage", label: "Stage" },
            { key: "speed", label: "Speed (km/h / mph)", align: "right" },
            { key: "grade", label: "Incline (%)", align: "right" },
            { key: "mets", label: "Approx. METs", align: "right" },
          ],
          rows: [
            { stage: "Stage 1", speed: "2.7 / 1.7", grade: "10%", mets: "4.6" },
            { stage: "Stage 2", speed: "4.0 / 2.5", grade: "12%", mets: "7.0" },
            { stage: "Stage 3", speed: "5.5 / 3.4", grade: "14%", mets: "10.1" },
            { stage: "Stage 4", speed: "6.8 / 4.2", grade: "16%", mets: "13.5" },
          ],
        },
        callout: {
          type: "caution",
          body: "Absolute contraindications to stress testing include acute myocardial infarction (within 48 hours), unstable angina, uncontrolled symptomatic arrhythmias, severe symptomatic aortic stenosis, and acute myocarditis or aortic dissection.",
        },
      },
      {
        id: "echo-physics",
        heading: "Applied Doppler ultrasound principles",
        paragraphs: [
          "Medical cardiac ultrasound typically operates at 2–5 MHz in adults (speed of sound in soft tissue ≈ 1540 m/s). Doppler shift occurs when ultrasound reflects off moving red blood cells.",
          "Pulsed-wave (PW) Doppler provides exact depth localization (range resolution) but aliases above the Nyquist limit. Continuous-wave (CW) Doppler measures very high velocities without aliasing but samples along the entire beam path.",
        ],
      },
    ],
    references: [
      "Gibbons RJ, et al. ACC/AHA Exercise Testing Guidelines.",
      "Feigenbaum H, Armstrong WF, Ryan T. Feigenbaum's Echocardiography (8th ed.).",
    ],
    examPrepAnchor: "/cardiology-notes/third-year-exam-preparation",
  },
  {
    slug: "clinical",
    year: "Third Year",
    yearSlug: "third-year",
    title: "Clinical",
    shortTitle: "Clinical",
    summary:
      "Clinical integration for senior cardiac care technologists: valvular severity grading, congenital heart defects, intensive coronary care monitoring, and emergency protocols.",
    estimatedReadMinutes: 9,
    lastReviewed: "December 2026",
    learningObjectives: [
      "Recall echocardiographic thresholds grading mild, moderate, and severe aortic stenosis.",
      "Differentiate acyanotic (left-to-right shunt) from cyanotic congenital heart lesions.",
      "Identify life-threatening arrhythmias requiring immediate team escalation.",
    ],
    resourceFormats: [
      {
        format: "Lecture presentations",
        status: "Available",
        detail: "Valvular disease grading tables and adult congenital heart defect overviews.",
      },
      {
        format: "Handwritten notes",
        status: "In review",
        detail: "Quick-reference sheets for ICCU monitoring and vasoactive infusions.",
      },
      {
        format: "Typed notes",
        status: "Available",
        detail: "Structured clinical synthesis below.",
      },
    ],
    sections: [
      {
        id: "aortic-stenosis-grading",
        heading: "Echocardiographic grading of aortic stenosis",
        paragraphs: [
          "Accurate stenosis severity grading relies on three complementary parameters acquired across multiple acoustic windows: peak jet velocity, mean pressure gradient, and continuity-equation aortic valve area (AVA).",
        ],
        table: {
          caption: "Adult aortic stenosis severity thresholds (normal flow)",
          columns: [
            { key: "parameter", label: "Parameter" },
            { key: "mild", label: "Mild", align: "right" },
            { key: "moderate", label: "Moderate", align: "right" },
            { key: "severe", label: "Severe", align: "right" },
          ],
          rows: [
            { parameter: "Peak velocity (m/s)", mild: "2.6–2.9", moderate: "3.0–3.9", severe: "≥4.0" },
            { parameter: "Mean gradient (mmHg)", mild: "<20", moderate: "20–39", severe: "≥40" },
            { parameter: "Valve area, AVA (cm²)", mild: ">1.5", moderate: "1.0–1.5", severe: "<1.0" },
          ],
        },
      },
      {
        id: "congenital-overview",
        heading: "Congenital heart disease classification",
        paragraphs: [
          "Clinical presentation depends heavily on shunt direction and pulmonary blood flow.",
        ],
        bullets: [
          "Acyanotic (left-to-right shunts): atrial septal defect (ASD), ventricular septal defect (VSD), patent ductus arteriosus (PDA).",
          "Obstructive lesions: coarctation of the aorta, pulmonary stenosis, congenital aortic stenosis.",
          "Cyanotic (right-to-left shunts): Tetralogy of Fallot (VSD, overriding aorta, RVOT obstruction, RV hypertrophy), transposition of the great arteries.",
        ],
        callout: {
          type: "exam-tip",
          body: "Always pair valvular area calculations with clinical context (stroke volume index and symptoms) because low-flow, low-gradient severe aortic stenosis can underestimate gradients despite a small AVA.",
        },
      },
    ],
    references: [
      "Otto CM, et al. ACC/AHA Guideline for the Management of Patients With Valvular Heart Disease.",
      "Park MK. Park's Pediatric Cardiology for Practitioners (7th ed.).",
    ],
    examPrepAnchor: "/cardiology-notes/third-year-exam-preparation",
  },
];

export const SECOND_YEAR_EXAM_PREP: ExamPrepTopic[] = [
  {
    subject: "Applied Pathology & Applied Microbiology",
    subjectHref: "/cardiology-notes/second-year/applied-pathology-and-microbiology",
    pyqs: [
      "Describe the gross and microscopic evolution of acute myocardial infarction over 24 hours to 8 weeks.",
      "Explain the pathogenesis of atherosclerosis with emphasis on foam cells and vulnerable plaque rupture.",
      "List the major causative organisms of native and prosthetic valve infective endocarditis.",
    ],
    mostRepeated: [
      "Rheumatic fever criteria and morphology of Aschoff bodies.",
      "Autoclave vs. ethylene oxide sterilization methods used in cardiac care units.",
      "Differences between transudate and exudate pericardial effusion.",
    ],
  },
  {
    subject: "Introduction to Cardiac Care Technology",
    subjectHref: "/cardiology-notes/second-year/introduction-to-cardiac-care-technology",
    pyqs: [
      "Draw the standard 12-lead ECG electrode positions (limb and precordial leads V1–V6).",
      "Define standard ECG paper speed, amplitude calibration, and heart-rate calculation methods.",
      "Explain the electrical safety precautions required to prevent microshock in cardiac patients.",
    ],
    mostRepeated: [
      "Common ECG artifacts (muscle tremor, AC interference, baseline wander) and their correction.",
      "Einthoven's triangle and augmented unipolar limb leads (aVR, aVL, aVF).",
      "Normal PR, QRS, and QTc interval ranges in adults.",
    ],
  },
  {
    subject: "Medicine Relevant to Cardiac Care Technology",
    subjectHref: "/cardiology-notes/second-year/medicine-relevant-to-cardiac-care-technology",
    pyqs: [
      "Classify heart failure by ejection fraction and list the clinical signs of left vs. right heart failure.",
      "Differentiate unstable angina, NSTEMI, and STEMI using ECG and troponin findings.",
      "Discuss the etiology, complications, and grading of systemic hypertension.",
    ],
    mostRepeated: [
      "NYHA functional classification (Class I to IV).",
      "Major complications of acute myocardial infarction (arrhythmias, cardiogenic shock, mechanical rupture).",
      "Diagnostic criteria for rheumatic heart disease.",
    ],
  },
  {
    subject: "Pharmacology",
    subjectHref: "/cardiology-notes/second-year/pharmacology",
    pyqs: [
      "Classify antiarrhythmic drugs according to Vaughan Williams with one clinical example per class.",
      "Compare unfractionated heparin, low-molecular-weight heparin, and warfarin (mechanism, monitoring, antidote).",
      "Describe the pharmacology, uses, and adverse effects of sublingual nitroglycerin.",
    ],
    mostRepeated: [
      "Mechanism of ACE inhibitor cough and hyperkalemia risk.",
      "Contraindications to beta-adrenergic blockers and non-dihydropyridine calcium channel blockers.",
      "Digitalis toxicity signs and precipitating electrolyte abnormalities (hypokalemia).",
    ],
  },
];

export const THIRD_YEAR_EXAM_PREP: ExamPrepTopic[] = [
  {
    subject: "Advance",
    subjectHref: "/cardiology-notes/third-year/advance",
    pyqs: [
      "Tabulate normal adult resting pressures and oxygen saturations across all four cardiac chambers.",
      "Explain the zeroing procedure at the phlebostatic axis and common pressure damping artifacts.",
      "Describe the three ALARA radiation protection principles inside the cardiac catheterization laboratory.",
    ],
    mostRepeated: [
      "NBG five-letter pacemaker coding system.",
      "Femoral vs. radial arterial access advantages and hemostasis.",
      "Calculation of aortic valve area using the Gorlin formula.",
    ],
  },
  {
    subject: "Applied",
    subjectHref: "/cardiology-notes/third-year/applied",
    pyqs: [
      "Outline the standard Bruce treadmill protocol stages with speed, incline, and estimated METs.",
      "Compare pulsed-wave (PW) and continuous-wave (CW) Doppler ultrasound principles and Nyquist aliasing.",
      "List absolute and relative contraindications to exercise stress testing.",
    ],
    mostRepeated: [
      "Simplified Bernoulli equation and pressure-gradient derivation.",
      "Indications and patient instructions for 24-hour Holter monitoring.",
      "Acoustic windows and transducer orientations in standard TTE.",
    ],
  },
  {
    subject: "Clinical",
    subjectHref: "/cardiology-notes/third-year/clinical",
    pyqs: [
      "State the echocardiographic severity grading criteria for mild, moderate, and severe aortic stenosis.",
      "Compare Tetralogy of Fallot components and explain cyanotic 'tet' spells.",
      "Outline the immediate recognition criteria for ventricular tachycardia vs. supraventricular tachycardia.",
    ],
    mostRepeated: [
      "Differentiating pericardial vs. pleural effusion on PLAX view.",
      "Acyanotic left-to-right shunts (ASD, VSD, PDA) clinical features.",
      "Grading of mitral regurgitation and diastolic dysfunction basics.",
    ],
  },
];
