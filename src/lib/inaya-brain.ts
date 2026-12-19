/**
 * Self-contained cardiology tutor knowledge & reasoning engine for Inaya AI.
 * Zero external AI APIs, zero quota limits, instant responses.
 * Includes:
 * - 42 high-yield CCT Second & Third Year reference guides
 * - 30-question interactive viva quiz deck with answer grading
 * - Live inline cardiology calculators (ECG HR, MAP, Bazett QTc, CO, LVEF)
 * - Typo-tolerant matching (Levenshtein distance <= 2 on medical keywords)
 * - Natural English + Hinglish student conversation & emotions
 */

export type InayaMood = "happy" | "excited" | "sassy" | "angry" | "caring" | "thinking";

export interface InayaGuide {
  title: string;
  keywords: string[];
  body: string;
  href: string;
  category: string;
  followUp?: string;
}

export interface InayaQuizItem {
  q: string;
  options: string[];
  correct: string[];
  explain: string;
}

export interface InayaReply {
  messages: string[];
  mood: InayaMood;
  quickReplies?: string[];
  sources?: { title: string; category: string; href: string; external?: boolean }[];
}

export const INAYA_SYNONYMS: Record<string, string[]> = {
  af: ["afib", "atrial", "fibrillation"],
  afib: ["atrial", "fibrillation"],
  afl: ["flutter", "atrial"],
  mi: ["stemi", "nstemi", "infarction", "ischemia", "acs"],
  acs: ["stemi", "nstemi", "ischemia", "troponin"],
  chb: ["third-degree", "complete", "avb", "block"],
  avb: ["av", "block"],
  vf: ["vfib", "ventricular", "fibrillation"],
  vt: ["ventricular", "tachycardia"],
  tdp: ["torsades"],
  ef: ["ejection", "fraction", "simpsons"],
  lvef: ["ejection", "fraction", "hfref"],
  co: ["cardiac", "output"],
  sv: ["stroke", "volume"],
  hr: ["heart", "rate"],
  bp: ["blood", "pressure", "hypertension", "map"],
  htn: ["hypertension", "blood", "pressure"],
  ecg: ["electrocardiogram"],
  ekg: ["ecg", "electrocardiogram"],
  echo: ["echocardiography", "echocardiogram", "plax", "psax", "a4c"],
  hf: ["heart", "failure", "hfref", "hfpef", "bnp", "nyha"],
  chf: ["heart", "failure", "hfref", "hfpef"],
  "k+": ["hyperkalemia", "hypokalemia", "potassium"],
  k: ["hyperkalemia", "hypokalemia", "potassium"],
  ca: ["calcium", "hypercalcemia", "hypocalcemia"],
  mg: ["magnesium", "torsades"],
  potassium: ["hyperkalemia", "hypokalemia"],
  dig: ["digoxin"],
  peri: ["pericarditis"],
  lbbb: ["left", "bundle", "branch", "block", "william"],
  rbbb: ["right", "bundle", "branch", "block", "marrow"],
  lvh: ["left", "ventricular", "hypertrophy", "sokolow"],
  rvh: ["right", "ventricular", "hypertrophy"],
  lae: ["left", "atrial", "enlargement", "mitrale"],
  rae: ["right", "atrial", "enlargement", "pulmonale"],
  qt: ["qtc", "long-qt", "prolonged"],
  qtc: ["qt", "long-qt", "prolonged", "bazett"],
  lad: ["coronary", "anterior", "territory", "wellens"],
  lcx: ["coronary", "lateral", "territory"],
  rca: ["coronary", "inferior", "territory"],
  cpr: ["acls", "arrest", "shockable", "defibrillation"],
  acls: ["cpr", "arrest", "shockable", "epinephrine", "amiodarone"],
  pharm: ["pharmacology", "drug", "drugs", "medication"],
  meds: ["pharmacology", "drug", "drugs"],
  beta: ["beta-blocker", "metoprolol", "propranolol", "pharmacology"],
  ace: ["acei", "enalapril", "ramipril", "pharmacology"],
  tof: ["tetralogy", "fallot", "congenital"],
  asd: ["atrial", "septal", "defect", "congenital"],
  vsd: ["ventricular", "septal", "defect", "congenital"],
  pda: ["patent", "ductus", "arteriosus", "congenital"],
  as: ["aortic", "stenosis", "murmur", "valve"],
  ar: ["aortic", "regurgitation", "murmur", "valve"],
  ms: ["mitral", "stenosis", "murmur", "valve"],
  mr: ["mitral", "regurgitation", "murmur", "valve"],
  trop: ["troponin", "biomarker"],
  bnp: ["nt-probnp", "biomarker", "failure"],
  cag: ["angiography", "coronary", "cath", "catheterization"],
  pci: ["angioplasty", "ptca", "stent", "cath"],
  ptca: ["pci", "angioplasty", "stent", "cath"],
  iabp: ["balloon", "pump", "counterpulsation", "cath"],
  pe: ["pulmonary", "embolism", "dvt", "wells"],
  dvt: ["deep", "vein", "thrombosis", "pe"],
  ie: ["endocarditis", "infective", "duke", "vegetation"],
  rhd: ["rheumatic", "jones", "mitral"],
  ph: ["pulmonary", "hypertension", "rvsp", "tr"],
  phtn: ["pulmonary", "hypertension", "rvsp"],
  vvi: ["pacemaker", "pacing"],
  ddd: ["pacemaker", "pacing"],
  icd: ["defibrillator", "pacemaker"],
  crt: ["resynchronization", "pacemaker"],
};

export const INAYA_GUIDES: InayaGuide[] = [
  // ---- ECG BASICS & PATTERNS ----
  {
    title: "Normal ECG Intervals",
    keywords: ["pr", "qrs", "qt", "qtc", "interval", "intervals", "boxes", "calibration", "speed", "gain"],
    category: "Bedside Reference",
    href: "/ecg-lab",
    body: [
      "**HR:** 60–100 bpm · **P wave:** < 120 ms, < 2.5 mm",
      "**PR:** 120–200 ms (3–5 sm boxes)",
      "**QRS:** 80–110 ms (narrow < 120 ms)",
      "**QTc:** M < 450 ms · F < 460 ms (> 500 ms = Torsades risk)",
      "**Calibration:** 25 mm/s (1 sm box = 40 ms) · 10 mm/mV",
    ].join("\n"),
    followUp: "Try measuring them live with the calipers in ECG Lab! 😊",
  },
  {
    title: "12-Lead ECG Electrode Placement",
    keywords: ["lead", "leads", "placement", "electrode", "electrodes", "v1", "v2", "v3", "v4", "v5", "v6", "v4r", "v7", "v8", "v9", "precordial", "chest"],
    category: "ECG Basics",
    href: "/ecg-lab",
    body: [
      "**V1:** 4th ICS, right sternal border · **V2:** 4th ICS, left sternal border",
      "**V3:** Midway between V2 & V4 · **V4:** 5th ICS, midclavicular line",
      "**V5:** Anterior axillary line (level of V4) · **V6:** Midaxillary line",
      "**Special:** **V4R** (RV infarct) · **V7–V9** (posterior MI)",
    ].join("\n"),
  },
  {
    title: "ECG Axis (Quadrant Method)",
    keywords: ["axis", "deviation", "lad", "rad", "left-axis", "right-axis", "quadrant", "extreme"],
    category: "ECG Basics",
    href: "/ecg-lab",
    body: [
      "**Normal (−30° to +90°):** I (+), aVF (+)",
      "**Left Axis (−30° to −90°):** I (+), aVF (−), II (−) → *LAFB, LVH, inferior MI*",
      "**Right Axis (+90° to +180°):** I (−), aVF (+) → *RVH, LPFB, PE, COPD*",
      "**Extreme / NW (−90° to ±180°):** I (−), aVF (−) → *think VT!*",
    ].join("\n"),
    followUp: "Trick: 'Reaching' (↑I ↓aVF = Left) vs 'Leaving' (↓I ↑aVF = Right). 😉",
  },
  {
    title: "LBBB vs RBBB",
    keywords: ["lbbb", "rbbb", "william", "marrow", "bundle", "difference", "vs", "sgarbossa"],
    category: "ECG Lab",
    href: "/ecg-lab",
    body: [
      "**LBBB (WiLLiaM):** **W** in V1 · **M** (notched R) in V6 · QRS ≥ 120 ms · discordant ST–T.",
      "**RBBB (MaRRoW):** **M** (*rsR'*) in V1 · **W** (slurred S) in V6 · QRS ≥ 120 ms · T↓ in V1–V3.",
      "**New LBBB + chest pain:** Evaluate urgently using **Sgarbossa criteria**.",
    ].join("\n"),
  },
  {
    title: "Fascicular & Bifascicular Blocks",
    keywords: ["lafb", "lpfb", "fascicular", "bifascicular", "trifascicular", "hemiblock"],
    category: "ECG Lab",
    href: "/ecg-lab",
    body: [
      "**LAFB:** Left axis (−45° to −90°), rS in II/III/aVF, qR in I/aVL.",
      "**LPFB:** Right axis (> +90°), qR in II/III/aVF, rS in I/aVL (rule out RVH/PE first).",
      "**Bifascicular:** RBBB + LAFB (or LPFB), normal PR.",
      "**Trifascicular:** Bifascicular + prolonged PR (> 200 ms).",
    ].join("\n"),
  },
  {
    title: "LAE vs RAE",
    keywords: ["lae", "rae", "mitrale", "pulmonale", "atrial", "enlargement", "difference", "vs", "morris"],
    category: "ECG Lab",
    href: "/ecg-lab",
    body: [
      "**LAE (P Mitrale):** Broad notched **M** P wave ≥ 120 ms in II · negative terminal P in V1 (Morris index).",
      "**RAE (P Pulmonale):** Tall peaked P > 2.5 mm in II, III, aVF · positive P ≥ 1.5 mm in V1.",
    ].join("\n"),
  },
  {
    title: "LVH vs RVH",
    keywords: ["lvh", "rvh", "hypertrophy", "sokolow", "lyon", "cornell", "strain", "difference", "vs"],
    category: "ECG Lab",
    href: "/ecg-lab",
    body: [
      "**LVH:** Sokolow-Lyon `S(V1)+R(V5/V6) ≥ 35 mm` · Cornell `R(aVL)+S(V3) > 28 (M) / > 20 (F)` · lateral strain.",
      "**RVH:** Right axis (> +90°) · Dominant R in V1 (`R/S > 1`, `R > 7 mm`) · Deep S in V5–V6 · RV strain V1–V3.",
    ].join("\n"),
  },
  {
    title: "STEMI vs Pericarditis",
    keywords: ["stemi", "pericarditis", "convex", "concave", "tombstone", "difference", "vs"],
    category: "ECG Lab",
    href: "/ecg-lab",
    body: [
      "**STEMI:** Territorial · **convex** ST↑ · Q waves · reciprocal ST↓.",
      "**Pericarditis:** Diffuse · **concave** ST↑ · **PR depression** (PR↑ in aVR).",
    ].join("\n"),
  },
  {
    title: "Wellens, De Winter & Brugada",
    keywords: ["wellens", "winter", "dewinter", "brugada", "channelopathy", "coved", "biphasic"],
    category: "Advanced ECG",
    href: "/ecg-lab",
    body: [
      "**Wellens:** Type A biphasic (+/−) or Type B deep symmetric inverted T in V2–V3 → critical proximal LAD! **NO stress test.**",
      "**De Winter:** Upsloping ST↓ + tall symmetric T waves in V1–V6 → proximal LAD occlusion equivalent.",
      "**Brugada Type 1:** Coved ST↑ ≥ 2 mm + negative T in V1–V2 (Na⁺ channelopathy; fever unmasks).",
    ].join("\n"),
  },
  {
    title: "Coronary Artery Territories",
    keywords: ["coronary", "territory", "territories", "lad", "lcx", "rca", "pda", "lmca", "anterior", "inferior", "lateral", "posterior", "septal", "localization"],
    category: "Clinical Cardiology",
    href: "/ecg-lab",
    body: [
      "**V1–V2 (Septal):** Proximal LAD · **V3–V4 (Anterior):** LAD",
      "**I, aVL, V5–V6 (Lateral):** LCx / diagonal",
      "**II, III, aVF (Inferior):** RCA (~85%) or LCx",
      "**Posterior (tall R + ST↓ V1–V3):** PDA / LCx (confirm with V7–V9)",
    ].join("\n"),
  },
  {
    title: "AV Blocks Summary",
    keywords: ["av", "block", "blocks", "mobitz", "wenckebach", "complete", "dissociation", "difference", "vs"],
    category: "ECG Lab",
    href: "/ecg-lab",
    body: [
      "**1st°:** Constant PR > 200 ms, no drops.",
      "**Mobitz I:** Longer, longer, drop → resets (AV nodal).",
      "**Mobitz II:** Constant PR + sudden drop (infra-nodal → pacing!).",
      "**3rd°:** Complete AV dissociation — P & escape QRS independent (emergency!).",
    ].join("\n"),
  },
  {
    title: "AFib vs Flutter vs SVT vs WPW",
    keywords: ["afib", "flutter", "svt", "avnrt", "wpw", "sawtooth", "delta", "irregularly", "difference", "vs", "cha2ds2"],
    category: "ECG Lab",
    href: "/ecg-lab",
    body: [
      "**AFib:** Irregularly irregular R–R · absent P waves (stroke risk: CHA₂DS₂-VASc).",
      "**Flutter:** Sawtooth F-waves (~300/min atrial; 2:1 = 150 bpm).",
      "**SVT:** Sudden regular narrow tach (150–250 bpm) → vagal / adenosine.",
      "**WPW:** Short PR + **delta wave** + wide QRS.",
    ].join("\n"),
  },
  {
    title: "Electrolytes & Digoxin on ECG",
    keywords: ["electrolyte", "electrolytes", "hyperkalemia", "hypokalemia", "potassium", "calcium", "hypercalcemia", "hypocalcemia", "magnesium", "digoxin", "mustache", "scooped"],
    category: "ECG Lab",
    href: "/ecg-lab",
    body: [
      "**↑K⁺:** Peaked T → flat P → wide QRS → sine wave.",
      "**↓K⁺:** ST↓, flat T, prominent **U waves**.",
      "**↑Ca²⁺:** Short QT · **↓Ca²⁺:** Long QT.",
      "**Digoxin effect:** Scooped ('Salvador Dali') ST↓ + short QT (≠ toxicity!).",
    ].join("\n"),
  },
  {
    title: "Pacemaker Basics & Modes",
    keywords: ["pacemaker", "pacing", "vvi", "ddd", "aai", "icd", "crt", "capture", "sensing", "nbg", "spike"],
    category: "Device Therapy",
    href: "/cardiology-notes/third-year/advance",
    body: [
      "**NBG code:** 1st = Chamber paced · 2nd = Chamber sensed · 3rd = Response (I/T/D).",
      "**VVI:** Single RV lead · **DDD:** Dual RA+RV (AV synchrony) · **CRT:** Biventricular for HFrEF + LBBB.",
      "**Failure to capture:** Spike with NO QRS · **Failure to sense:** Random spikes on T wave!",
    ].join("\n"),
  },

  // ---- ANATOMY, PHYSIOLOGY & ECHO ----
  {
    title: "Heart Anatomy & Valves",
    keywords: ["anatomy", "chamber", "chambers", "tricuspid", "mitral", "bicuspid", "pulmonic", "aortic", "septum", "pericardium", "myocardium", "endocardium", "svc", "ivc"],
    category: "Anatomy",
    href: "/animation-lab",
    body: [
      "**Right side (deoxygenated):** SVC/IVC → RA → **Tricuspid** → RV → **Pulmonic** → Pulmonary artery.",
      "**Left side (oxygenated):** Pulmonary veins → LA → **Mitral (bicuspid)** → LV → **Aortic** → Aorta.",
      "**Layers:** Epicardium (outer) · Myocardium (muscle) · Endocardium (inner).",
    ].join("\n"),
  },
  {
    title: "Cardiac Cycle, Sounds & Conduction",
    keywords: ["cardiac", "cycle", "wiggers", "s1", "s2", "s3", "s4", "lub", "dub", "conduction", "sa", "av", "purkinje", "animation", "isovolumetric", "diastole", "systole"],
    category: "Animation Lab",
    href: "/animation-lab",
    body: [
      "**S1 ('lub'):** AV valves close · **S2 ('dub'):** Semilunar valves close.",
      "**S3:** Volume overload / HFrEF · **S4:** Stiff LV / LVH.",
      "**Order:** SA → Internodal/Bachmann → AV → His → Bundle Branches → Purkinje.",
    ].join("\n"),
    followUp: "Check Module 01 & 02 in Animation Lab to watch it live! 🎧",
  },
  {
    title: "Fetal Circulation & Shunts",
    keywords: ["fetal", "circulation", "foramen", "ovale", "ductus", "arteriosus", "venosus", "umbilical", "shunt"],
    category: "Physiology",
    href: "/cardiology-notes/second-year/introduction-to-cardiac-care-technology",
    body: [
      "**3 Fetal Shunts:** **Ductus venosus** (bypasses liver) · **Foramen ovale** (RA → LA) · **Ductus arteriosus** (PA → Aorta).",
      "**After birth:** First breath ↓ PVR, ↑ LA pressure → shunts close (persistent = **PFO / PDA**).",
    ].join("\n"),
  },
  {
    title: "Echo & Hemodynamic Normals",
    keywords: ["ef", "ejection", "fraction", "cardiac", "output", "stroke", "volume", "map", "pressure", "pressures", "pcwp", "svr", "pvr", "hemodynamics"],
    category: "Bedside Reference",
    href: "/#bedside-tools",
    body: [
      "**LVEF:** 52–72% (M) · 54–74% (F)",
      "**SV:** 60–100 mL · **CO:** 4–8 L/min · **CI:** 2.5–4.0 L/min/m²",
      "**MAP:** (SBP + 2×DBP) / 3 · Normal 70–105 mmHg",
      "**RA:** 2–6 · **RV:** 15–30/2–6 · **PA:** 15–30/8–15 · **PCWP:** 6–12 · **LV:** 90–140/5–12 mmHg",
    ].join("\n"),
  },
  {
    title: "Standard Echo Views",
    keywords: ["plax", "psax", "a4c", "a2c", "a5c", "subcostal", "suprasternal", "view", "views", "transthoracic", "tte", "tee", "echo"],
    category: "Echo Library",
    href: "/echo-library",
    body: [
      "**PLAX:** LA, MV, LV, LVOT, AV, aorta, RVOT.",
      "**PSAX:** AV (Mercedes-Benz), MV ('fish mouth'), papillary muscles.",
      "**A4C:** All 4 chambers — LVEF (Simpson's) & diastology.",
      "**A2C / A5C:** Anterior/inferior walls · LVOT/AV Doppler.",
      "**Subcostal:** IVC (RAP) & pericardial effusion.",
    ].join("\n"),
  },
  {
    title: "Echo Doppler Modes",
    keywords: ["doppler", "pw", "cw", "color", "tdi", "pulsed", "continuous", "aliasing", "nyquist", "bernoulli", "gradient"],
    category: "Echo Physics",
    href: "/echo-library",
    body: [
      "**PW (Pulsed Wave):** Measures low velocity at **exact depth** (aliases at Nyquist limit).",
      "**CW (Continuous Wave):** Measures **high velocities** (e.g., severe AS/TR) — no aliasing, range ambiguity.",
      "**Color Doppler:** Blood direction (**BART**: Blue Away, Red Toward).",
      "**Bernoulli:** `ΔP = 4v²` (estimates valve gradient from peak velocity).",
    ].join("\n"),
  },
  {
    title: "Diastolic Dysfunction (E/A & E/e')",
    keywords: ["diastolic", "dysfunction", "ea", "e/a", "e/e", "relaxation", "pseudonormal", "restrictive", "tmdi"],
    category: "Echo Library",
    href: "/echo-library",
    body: [
      "**Normal:** E > A (0.8–2.0), E/e' < 8.",
      "**Grade I (Impaired relaxation):** E < A (< 0.8), prolonged DT.",
      "**Grade II (Pseudonormal):** E > A (0.8–2.0), flips with Valsalva, ↑ E/e' (> 14).",
      "**Grade III (Restrictive):** E/A > 2.0, short DT, high filling pressure.",
    ].join("\n"),
  },
  {
    title: "Valvular Murmurs",
    keywords: ["murmur", "murmurs", "stenosis", "regurgitation", "aortic", "mitral", "tricuspid", "pulmonic", "systolic", "diastolic", "valve", "mvp", "prolapse"],
    category: "Clinical Cardiology",
    href: "/echo-library",
    body: [
      "**AS:** Crescendo-decrescendo systolic (RUSB → carotids).",
      "**MR:** Holosystolic blowing (apex → axilla).",
      "**AR:** Early diastolic decrescendo (LSB).",
      "**MS:** Opening snap + diastolic rumble (causes LAE).",
      "**MVP:** Mid-systolic click + late systolic murmur.",
    ].join("\n"),
  },
  {
    title: "Cardiac Tamponade & Beck's Triad",
    keywords: ["tamponade", "beck", "becks", "effusion", "pulsus", "paradoxus", "pericardiocentesis", "electrical", "alternans"],
    category: "Emergency Cardiology",
    href: "/echo-library",
    body: [
      "**Beck's Triad:** Hypotension + elevated JVP + muffled heart sounds.",
      "**Signs:** **Pulsus paradoxus** (> 10 mmHg SBP drop on inspiration), **electrical alternans** on ECG.",
      "**Echo:** Pericardial effusion + **diastolic RV collapse** + plethoric IVC → urgent pericardiocentesis!",
    ].join("\n"),
  },
  {
    title: "Pulmonary Hypertension (RVSP)",
    keywords: ["pulmonary", "hypertension", "rvsp", "tr", "jet", "pasp", "cor", "pulmonale"],
    category: "Echo Library",
    href: "/echo-library",
    body: [
      "**RVSP ≈ PASP:** `4(V_TR)² + RAP` (using simplified Bernoulli on TR jet).",
      "**Echo clues:** D-shaped flattened septum, dilated RA/RV, elevated TR velocity (> 2.8 m/s).",
    ].join("\n"),
  },
  {
    title: "Infective Endocarditis (Duke Criteria)",
    keywords: ["endocarditis", "infective", "duke", "vegetation", "vegetations", "osler", "janeway", "roth", "splinter"],
    category: "Pathology & Micro",
    href: "/cardiology-notes/second-year/applied-pathology-and-microbiology",
    body: [
      "**Major Duke:** (1) Positive blood cultures (typical organism) · (2) Echo evidence (**vegetation**, abscess, new regurgitation).",
      "**Peripheral signs:** Osler nodes (painful), Janeway lesions (painless), splinter hemorrhages, Roth spots.",
    ].join("\n"),
  },

  // ---- CATH LAB & INTERVENTIONS ----
  {
    title: "Cardiac Catheterization & CAG Views",
    keywords: ["cath", "catheterization", "cag", "angiography", "angiogram", "rao", "lao", "cranial", "caudal", "radial", "femoral", "allen", "seldinger"],
    category: "Cath Lab",
    href: "/cardiology-notes/third-year/advance",
    body: [
      "**Access:** Radial (preferred — lower bleed; check modified Allen's/Barbeau) or Femoral (**Seldinger technique**).",
      "**Key views:** **LAO Cranial** (spider/bifurcation) · **RAO Cranial** (mid/distal LAD) · **RAO Caudal** (LCx/OM) · **LAO 45°** (RCA).",
      "**Pullback & shunt run:** Step-up in O₂ saturation (e.g., RA→RV = VSD; SVC→RA = ASD).",
    ].join("\n"),
  },
  {
    title: "PCI, Stents & DAPT",
    keywords: ["pci", "ptca", "angioplasty", "stent", "stents", "des", "bms", "dapt", "restenosis", "thrombosis", "timi"],
    category: "Cath Lab",
    href: "/cardiology-notes/third-year/advance",
    body: [
      "**BMS (Bare Metal):** Higher restenosis; shorter DAPT.",
      "**DES (Drug-Eluting):** Much lower restenosis; requires **DAPT** (Aspirin + P2Y12 inhibitor like clopidogrel/ticagrelor).",
      "**TIMI flow:** 0 (none) → 1 (penetration) → 2 (partial) → **3 (normal brisk flow = goal!)**.",
    ].join("\n"),
  },
  {
    title: "IABP (Intra-Aortic Balloon Pump)",
    keywords: ["iabp", "balloon", "pump", "counterpulsation", "augmentation", "dicrotic", "notch"],
    category: "Cath Lab",
    href: "/cardiology-notes/third-year/advance",
    body: [
      "**Inflation (Diastole — dicrotic notch):** ↑ **coronary perfusion** (diastolic augmentation).",
      "**Deflation (Just before systole):** ↓ **afterload** & LV O₂ demand.",
      "**Contraindicated in:** Severe **Aortic Regurgitation (AR)** & aortic dissection!",
    ].join("\n"),
  },

  // ---- PHARMACOLOGY, ANTIDOTES & CRITICAL CARE ----
  {
    title: "Cardiac Pharmacology",
    keywords: ["pharmacology", "drug", "drugs", "beta-blocker", "metoprolol", "acei", "ramipril", "furosemide", "diuretic", "amiodarone", "adenosine", "atropine", "nitroglycerin", "nitrate", "heparin", "warfarin", "aspirin", "clopidogrel", "statin", "spironolactone"],
    category: "Pharmacology",
    href: "/cardiology-notes/second-year/pharmacology",
    body: [
      "**Beta-blockers:** ↓ HR & O₂ demand (post-MI, HFrEF).",
      "**ACEi / ARBs:** ↓ afterload, prevent remodeling (check K⁺ & Cr).",
      "**Furosemide:** Clears edema (watch ↓K⁺ → U waves!).",
      "**ACLS:** Adenosine (SVT), Amiodarone (VT/VF/AF), Atropine (brady).",
      "**Antithrombotics:** Aspirin+P2Y12 (PCI), Heparin (aPTT), Warfarin (INR), DOACs.",
    ].join("\n"),
  },
  {
    title: "Cardiac Drug Antidotes",
    keywords: ["antidote", "antidotes", "reversal", "protamine", "vitamin", "digibind", "overdose", "toxicity", "bleeding"],
    category: "Pharmacology",
    href: "/cardiology-notes/second-year/pharmacology",
    body: [
      "**Heparin:** **Protamine sulfate** (1 mg per 100 U heparin).",
      "**Warfarin:** **Vitamin K** (+ PCC / FFP if active bleed).",
      "**Digoxin toxicity:** **Digibind** (digoxin immune Fab) + correct K⁺/Mg²⁺.",
      "**Beta-blocker / CCB overdose:** Glucagon / high-dose insulin / IV calcium.",
    ].join("\n"),
  },
  {
    title: "Inotropes & Vasopressors",
    keywords: ["inotrope", "inotropes", "vasopressor", "vasopressors", "dopamine", "dobutamine", "norepinephrine", "noradrenaline", "epinephrine", "adrenaline", "milrinone", "phenylephrine"],
    category: "Critical Care",
    href: "/cardiology-notes/second-year/pharmacology",
    body: [
      "**Norepinephrine:** 1st-line pressor in septic & cardiogenic shock (potent α1 > β1).",
      "**Dobutamine:** β1 inotrope (↑ contractility & CO, mild vasodilation).",
      "**Milrinone:** PDE-3 inhibitor ('inodilator' — watch hypotension!).",
      "**Epinephrine:** Arrest (1 mg IV q3–5m) & anaphylaxis.",
    ].join("\n"),
  },
  {
    title: "Cardiac Biomarkers",
    keywords: ["troponin", "biomarker", "biomarkers", "ckmb", "ck-mb", "bnp", "nt-probnp", "dimer", "d-dimer", "myoglobin", "lab", "labs"],
    category: "Diagnostics",
    href: "/cardiology-notes/second-year/applied-pathology-and-microbiology",
    body: [
      "**hs-Troponin I/T:** MI gold standard — rises 2–4h, peaks 12–24h, lasts 7–14d.",
      "**CK-MB:** Normalizes in 48–72h → best for **re-infarction**.",
      "**BNP / NT-proBNP:** Ventricular stretch (heart failure).",
      "**D-dimer:** Rules out low-risk PE / aortic dissection.",
    ].join("\n"),
  },
  {
    title: "Heart Failure (HFrEF vs HFpEF)",
    keywords: ["failure", "hfref", "hfpef", "nyha", "gdmt", "cardiomyopathy", "edema", "dyspnea", "orthopnea"],
    category: "Clinical Cardiology",
    href: "/cardiology-notes/second-year/medicine-relevant-to-cardiac-care-technology",
    body: [
      "**HFrEF:** EF ≤ 40% · **HFmrEF:** 41–49% · **HFpEF:** ≥ 50%.",
      "**NYHA:** I (none) · II (ordinary) · III (mild) · IV (rest).",
      "**4 Pillars:** ARNI/ACEi, Beta-blocker, MRA, SGLT2i.",
    ].join("\n"),
  },
  {
    title: "Hypertension Classification",
    keywords: ["hypertension", "htn", "stage", "crisis", "emergency", "urgency", "blood", "pressure"],
    category: "Clinical Cardiology",
    href: "/cardiology-notes/second-year/medicine-relevant-to-cardiac-care-technology",
    body: [
      "**Normal:** < 120 / < 80 · **Elevated:** 120–129 / < 80",
      "**Stage 1:** 130–139 / 80–89 · **Stage 2:** ≥ 140 / ≥ 90 mmHg",
      "**Hypertensive Emergency:** > 180/120 **+ end-organ damage** (gradual IV BP reduction!).",
    ].join("\n"),
  },
  {
    title: "CPR / ACLS & Hs and Ts",
    keywords: ["cpr", "acls", "arrest", "shockable", "defibrillation", "pea", "asystole", "vfib", "epinephrine", "reversible"],
    category: "Emergency Cardiology",
    href: "/ecg-lab",
    body: [
      "**Shockable:** VFib & pulseless VT → Defib + CPR + Epi + Amiodarone.",
      "**Non-shockable:** Asystole & PEA → CPR + Epi (1 mg q3–5m) + **Hs & Ts**.",
      "**Hs & Ts:** Hypoxia, Hypovolemia, H⁺, Hypo/Hyper-K⁺, Hypothermia · Tamponade, Tension pneumo, Toxins, Thrombosis (PE/MI).",
    ].join("\n"),
  },
  {
    title: "Types of Shock",
    keywords: ["shock", "cardiogenic", "hypovolemic", "septic", "distributive", "obstructive"],
    category: "Emergency Cardiology",
    href: "/cardiology-notes/third-year/clinical",
    body: [
      "**Cardiogenic:** ↓ CO, ↑ PCWP, ↑ SVR · **Hypovolemic:** ↓ CO, ↓ PCWP, ↑ SVR.",
      "**Distributive:** Normal/↑ CO early, ↓↓ SVR · **Obstructive:** Tamponade, PE, tension pneumo.",
    ].join("\n"),
  },
  {
    title: "Congenital Heart Diseases",
    keywords: ["congenital", "tetralogy", "fallot", "tof", "asd", "vsd", "pda", "ebstein", "coarctation", "tga", "cyanotic", "eisenmenger"],
    category: "Clinical Cardiology",
    href: "/echo-library",
    body: [
      "**Acyanotic:** ASD (fixed split S2, inc. RBBB), VSD, PDA (machinery murmur).",
      "**Cyanotic (5 Ts):** TOF (boot-shaped heart), TGA, Tricuspid atresia, Truncus, TAPVR.",
      "**Ebstein:** Apical tricuspid displacement + atrialized RV.",
    ].join("\n"),
  },
  {
    title: "Rheumatic Heart Disease (Jones Criteria)",
    keywords: ["rheumatic", "jones", "rhd", "streptococcus", "chorea", "polyarthritis", "erythema", "marginatum"],
    category: "Clinical Cardiology",
    href: "/cardiology-notes/second-year/applied-pathology-and-microbiology",
    body: [
      "**Major (JONES):** **J**oints (polyarthritis), **O**♥ (carditis), **N**odules, **E**rythema marginatum, **S**ydenham chorea.",
      "**Long-term hallmark:** **Mitral stenosis** ('fish-mouth' valve + LAE / AFib).",
    ].join("\n"),
  },
  {
    title: "DVT & Pulmonary Embolism (PE)",
    keywords: ["pe", "pulmonary", "embolism", "dvt", "thrombosis", "wells", "s1q3t3", "mc connell", "mcconnell"],
    category: "Emergency Cardiology",
    href: "/cardiology-notes/third-year/clinical",
    body: [
      "**ECG in PE:** Most common = **sinus tachycardia** · Classic = **S1Q3T3**, RV strain (T↓ V1–V4).",
      "**Echo:** RV dilation, flattened septum, **McConnell's sign** (free-wall akinesia with apical sparing).",
      "**Workup:** Wells score → D-dimer (low risk) or CTPA (high risk).",
    ].join("\n"),
  },
  {
    title: "Cardiology Formulas",
    keywords: ["formula", "formulas", "calculate", "calculator", "bazett", "300", "1500", "rule", "pulse", "bsa"],
    category: "Bedside Reference",
    href: "/#bedside-tools",
    body: [
      "**HR (regular):** `300 / large boxes` or `1500 / small boxes`",
      "**HR (irregular):** `QRS in 6 sec × 10`",
      "**QTc (Bazett):** `QT / √RR` · **MAP:** `(SBP + 2×DBP) / 3`",
      "**CO:** `HR × SV` · **EF:** `(EDV − ESV) / EDV × 100%`",
      "**Try typing:** `map 120/80` or `hr 4 boxes` or `ef 120 50`! 😉",
    ].join("\n"),
  },
];

export const INAYA_VIVA_QUIZ: InayaQuizItem[] = [
  { q: "Normal **PR interval** is how many milliseconds?", options: ["60–100 ms", "120–200 ms", "220–300 ms"], correct: ["120–200", "120-200", "120 to 200", "120", "200"], explain: "120–200 ms (3–5 small boxes)! > 200 ms = 1st° AV block." },
  { q: "Which mnemonic matches **RBBB**?", options: ["MaRRoW", "WiLLiaM"], correct: ["marrow"], explain: "**MaRRoW** — M (*rsR'*) in V1, W (slurred S) in V6!" },
  { q: "Broad notched **M-shaped P wave** (≥ 120 ms) in Lead II?", options: ["LAE", "RAE", "LVH"], correct: ["lae", "mitrale", "left atrial"], explain: "**LAE (P mitrale)** — think *M* for Mitrale / Left atrium!" },
  { q: "Tall **peaked P wave** (> 2.5 mm) in inferior leads?", options: ["RAE", "LAE", "WPW"], correct: ["rae", "pulmonale", "right atrial"], explain: "**RAE (P pulmonale)** — classic in COPD & pulmonary HTN!" },
  { q: "Which artery supplies the **inferior wall** (II, III, aVF) in ~85% of people?", options: ["RCA", "LAD", "Left main"], correct: ["rca", "right coronary"], explain: "**RCA** (right-dominant circulation)!" },
  { q: "Normal **PCWP** (wedge pressure)?", options: ["2–6 mmHg", "6–12 mmHg", "20–30 mmHg"], correct: ["6–12", "6-12", "6 to 12"], explain: "**6–12 mmHg** — mirrors left atrial pressure!" },
  { q: "Which arrhythmia shows **sawtooth F-waves** at ~300/min atrial rate?", options: ["Atrial Flutter", "AFib", "SVT"], correct: ["flutter"], explain: "**Atrial Flutter**! Regular narrow tach at 150 bpm = suspect 2:1 flutter." },
  { q: "Diffuse **concave** ST↑ + **PR depression** = ?", options: ["Pericarditis", "Anterior STEMI", "Hyperkalemia"], correct: ["pericarditis"], explain: "**Acute Pericarditis**! Smiley face ST + PR↓." },
  { q: "What causes the **S1 ('lub')** heart sound?", options: ["AV valves closing", "Semilunar valves closing"], correct: ["av", "mitral", "tricuspid"], explain: "**AV valve closure** (mitral + tricuspid) at onset of systole!" },
  { q: "Which electrolyte produces prominent **U waves**?", options: ["Hypokalemia", "Hyperkalemia", "Hypercalcemia"], correct: ["hypokalemia", "low k"], explain: "**Hypokalemia (↓K⁺)** — ST↓, flat T, prominent U waves!" },
  { q: "What is the **antidote for Heparin**?", options: ["Protamine sulfate", "Vitamin K", "Digibind"], correct: ["protamine"], explain: "**Protamine sulfate** (1 mg per 100 U heparin)!" },
  { q: "What is the **antidote for Warfarin**?", options: ["Vitamin K", "Protamine", "Atropine"], correct: ["vitamin k", "vit k"], explain: "**Vitamin K** (plus PCC/FFP for active bleeding)!" },
  { q: "Biphasic T waves in **V2–V3** with chest-pain history — never stress test! Name it:", options: ["Wellens syndrome", "Brugada", "Digoxin effect"], correct: ["wellens"], explain: "**Wellens syndrome** — critical proximal LAD stenosis!" },
  { q: "Coved ST↑ ≥ 2 mm + negative T in **V1–V2**?", options: ["Brugada Type 1", "RBBB", "LVH"], correct: ["brugada"], explain: "**Brugada Type 1** — inherited Na⁺ channelopathy!" },
  { q: "Sokolow-Lyon **LVH** cutoff `S(V1) + R(V5/V6)` is?", options: ["≥ 25 mm", "≥ 35 mm", "≥ 45 mm"], correct: ["35"], explain: "**≥ 35 mm** (3.5 mV) at standard 10 mm/mV calibration!" },
  { q: "**IABP** is strictly contraindicated in which valve disease?", options: ["Severe AR", "Severe AS", "Mitral stenosis"], correct: ["ar", "aortic regurgitation"], explain: "**Severe Aortic Regurgitation** — diastolic inflation worsens regurg into LV!" },
  { q: "Simplified **Bernoulli equation** for pressure gradient?", options: ["ΔP = 4v²", "ΔP = 2v", "ΔP = v²"], correct: ["4v", "4v2", "4v²"], explain: "**ΔP = 4v²** — used for AS, TR, and MR gradients!" },
  { q: "Color Doppler mnemonic **BART** means?", options: ["Blue Away, Red Toward", "Blue Above, Red Top"], correct: ["blue away", "red toward", "away"], explain: "**Blue Away, Red Toward** the ultrasound probe!" },
  { q: "First-line **shockable** arrest rhythms in ACLS?", options: ["VFib & pulseless VT", "Asystole & PEA"], correct: ["vfib", "vf", "vt", "shockable"], explain: "**VFib & pulseless VT** — immediate defibrillation!" },
  { q: "Most common ECG finding in **Pulmonary Embolism (PE)**?", options: ["Sinus tachycardia", "S1Q3T3", "AFib"], correct: ["sinus tachycardia", "sinus tach"], explain: "**Sinus tachycardia**! S1Q3T3 is classic but less common." },
  { q: "Which biomarker is best for detecting **re-infarction** 3–5 days post-MI?", options: ["CK-MB", "Troponin", "BNP"], correct: ["ck-mb", "ckmb"], explain: "**CK-MB** — returns to normal in 48–72 hours!" },
  { q: "Which **cardiac shunt** causes a **fixed split S2**?", options: ["ASD", "VSD", "PDA"], correct: ["asd", "atrial septal"], explain: "**ASD** (atrial septal defect) — often also shows incomplete RBBB!" },
  { q: "First-line drug for stable regular narrow **SVT (AVNRT)** after vagal fails?", options: ["Adenosine", "Atropine", "Digoxin"], correct: ["adenosine"], explain: "**IV Adenosine** (rapid bolus + flush)!" },
  { q: "In **25 mm/s** ECG speed, **1 small box** equals how many ms?", options: ["20 ms", "40 ms", "200 ms"], correct: ["40"], explain: "**40 ms**! (1 large box = 5 small boxes = 200 ms.)" },
  { q: "What is **Beck's Triad** for cardiac tamponade?", options: ["Hypotension + ↑JVP + muffled sounds", "Fever + rash + murmur"], correct: ["hypotension", "jvp", "muffled"], explain: "**Hypotension + elevated JVP + muffled heart sounds**!" },
  { q: "In **IABP**, when does the balloon **inflate**?", options: ["Diastole", "Systole"], correct: ["diastole", "diastolic"], explain: "**Diastole** (at the dicrotic notch) to boost coronary perfusion!" },
  { q: "Classic **Mobitz I (Wenckebach)** feature?", options: ["Progressive PR lengthening → drop", "Constant PR → drop"], correct: ["progressive", "longer", "lengthening"], explain: "**Longer, longer, drop** — then resets shorter!" },
  { q: "Which heart sound suggests **volume overload / HFrEF**?", options: ["S3", "S4", "Opening snap"], correct: ["s3"], explain: "**S3 gallop** ('Kentucky') in early diastole!" },
  { q: "Goal **TIMI flow** grade after successful PCI?", options: ["TIMI 1", "TIMI 2", "TIMI 3"], correct: ["timi 3", "3"], explain: "**TIMI 3** — normal brisk coronary perfusion!" },
  { q: "In **HFrEF**, LVEF cutoff is?", options: ["≤ 40%", "≤ 50%", "≤ 60%"], correct: ["40"], explain: "**LVEF ≤ 40%** (HFmrEF = 41–49%, HFpEF = ≥ 50%)!" },
];

/** Fast bounded Levenshtein distance for medical typo tolerance. */
export function editDistance(a: string, b: string): number {
  if (Math.abs(a.length - b.length) > 2) return 99;
  const dp: number[] = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let prev = dp[0];
    dp[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const temp = dp[j];
      dp[j] =
        a[i - 1] === b[j - 1]
          ? prev
          : 1 + Math.min(prev, dp[j], dp[j - 1]);
      prev = temp;
    }
  }
  return dp[b.length];
}

export function fuzzyTokenMatch(token: string, keyword: string): boolean {
  if (token === keyword) return true;
  if (token.length >= 5 && keyword.length >= 5) {
    const maxDist = token.length >= 8 ? 2 : 1;
    return editDistance(token, keyword) <= maxDist;
  }
  return false;
}

/**
 * Live built-in cardiology calculators right inside Inaya AI!
 * Examples:
 * - "hr 4 boxes" / "hr 15 small boxes"
 * - "map 120/80"
 * - "qtc 420 rr 0.81" or "qtc 400 hr 75"
 * - "co hr 70 sv 65"
 * - "ef 120 50" (EDV ESV)
 */
export function tryInlineCalculator(raw: string): InayaReply | null {
  const lower = raw.toLowerCase().trim();

  // ECG Heart Rate from large or small boxes
  const hrBox = lower.match(/\b(?:hr|heart\s*rate|rate)\s*(?:of|=|:)?\s*(\d+(?:\.\d+)?)\s*(large|big|small|sm)?\s*box(?:es)?\b/);
  if (hrBox) {
    const count = Number(hrBox[1]);
    if (count > 0 && count < 100) {
      const isSmall = hrBox[2] === "small" || hrBox[2] === "sm";
      const bpm = Math.round((isSmall ? 1500 : 300) / count);
      const rhythmTag = bpm < 60 ? "bradycardia" : bpm > 100 ? "tachycardia" : "normal range";
      return {
        messages: [
          `**HR = ${bpm} bpm** (${isSmall ? "1500" : "300"} ÷ ${count} ${isSmall ? "small" : "large"} boxes) — *${rhythmTag}*! ⚡`,
        ],
        mood: "excited",
        quickReplies: ["Normal intervals", "Quiz me", "Cardiology formulas"],
      };
    }
  }

  // MAP from SBP/DBP
  const mapMatch = lower.match(/\bmap\s*(?:of|=|:)?\s*(\d{2,3})\s*[/\s]\s*(\d{2,3})\b/);
  if (mapMatch) {
    const sbp = Number(mapMatch[1]);
    const dbp = Number(mapMatch[2]);
    if (sbp > dbp && sbp <= 300 && dbp >= 20) {
      const map = Math.round((sbp + 2 * dbp) / 3);
      const status =
        map < 65 ? "⚠️ low (< 65 mmHg — watch organ perfusion!)" : map > 105 ? "elevated (> 105 mmHg)" : "normal (70–105 mmHg)";
      return {
        messages: [
          `**MAP = ${map} mmHg** for ${sbp}/${dbp} → *${status}*!`,
          `Formula: \`(${sbp} + 2×${dbp}) ÷ 3\``,
        ],
        mood: map < 65 ? "angry" : "happy",
        quickReplies: ["Types of shock", "Hemodynamic normals", "Quiz me"],
      };
    }
  }

  // Bazett QTc from QT (ms) + RR (s) or HR (bpm)
  const qtcRr = lower.match(/\bqtc?\s*(\d{3})\s*(?:ms)?\s*(?:rr|r-r)\s*(\d(?:\.\d+)?)\b/);
  if (qtcRr) {
    const qt = Number(qtcRr[1]);
    const rr = Number(qtcRr[2]);
    if (rr > 0.2 && rr < 3) {
      const qtc = Math.round(qt / Math.sqrt(rr));
      const risk = qtc > 500 ? "⚠️ high Torsades risk (> 500 ms)!" : qtc > 460 ? "prolonged" : "normal range";
      return {
        messages: [`**QTc (Bazett) = ${qtc} ms** → *${risk}*`],
        mood: qtc > 500 ? "angry" : "happy",
        quickReplies: ["Long QT", "Torsades", "Electrolytes on ECG"],
      };
    }
  }

  const qtcHr = lower.match(/\bqtc?\s*(\d{3})\s*(?:ms)?\s*(?:hr|bpm)\s*(\d{2,3})\b/);
  if (qtcHr) {
    const qt = Number(qtcHr[1]);
    const hr = Number(qtcHr[2]);
    if (hr >= 25 && hr <= 250) {
      const rr = 60 / hr;
      const qtc = Math.round(qt / Math.sqrt(rr));
      const risk = qtc > 500 ? "⚠️ high Torsades risk (> 500 ms)!" : qtc > 460 ? "prolonged" : "normal range";
      return {
        messages: [`**QTc (Bazett) = ${qtc} ms** (at ${hr} bpm, RR = ${rr.toFixed(2)}s) → *${risk}*`],
        mood: qtc > 500 ? "angry" : "happy",
        quickReplies: ["Normal intervals", "Electrolytes on ECG", "Quiz me"],
      };
    }
  }

  // Cardiac Output: "co 70 65" or "co hr 70 sv 65"
  const coMatch = lower.match(/\b(?:co|cardiac\s*output)\s*(?:hr)?\s*(\d{2,3})\s*(?:bpm)?\s*(?:sv)?\s*(\d{2,3})\b/);
  if (coMatch) {
    const hr = Number(coMatch[1]);
    const sv = Number(coMatch[2]);
    if (hr >= 25 && hr <= 250 && sv >= 10 && sv <= 250) {
      const co = ((hr * sv) / 1000).toFixed(2);
      const status = Number(co) < 4 ? "low (< 4 L/min)" : Number(co) > 8 ? "high (> 8 L/min)" : "normal (4–8 L/min)";
      return {
        messages: [`**Cardiac Output = ${co} L/min** (${hr} × ${sv} mL) → *${status}*!`],
        mood: "excited",
        quickReplies: ["Hemodynamic normals", "Types of shock", "Quiz me"],
      };
    }
  }

  // Ejection Fraction: "ef edv 120 esv 50" or "ef 120 50"
  const efMatch = lower.match(/\b(?:ef|lvef)\s*(?:edv)?\s*(\d{2,3})\s*(?:esv|[/\s])\s*(\d{2,3})\b/);
  if (efMatch) {
    const edv = Number(efMatch[1]);
    const esv = Number(efMatch[2]);
    if (edv > esv && edv <= 400 && esv >= 5) {
      const ef = ((edv - esv) / edv) * 100;
      const cls = ef <= 40 ? "HFrEF (≤ 40%)" : ef < 50 ? "HFmrEF (41–49%)" : "Preserved / Normal (≥ 50%)";
      return {
        messages: [`**LVEF = ${ef.toFixed(1)}%** (SV = ${edv - esv} mL) → *${cls}*!`],
        mood: "excited",
        quickReplies: ["Heart failure", "Echo views", "Quiz me"],
      };
    }
  }

  return null;
}
