import { NextResponse } from "next/server";
import { getEcgAnswers, getEchoAnswers } from "@/lib/case-answers";
import { getDriveApiKey, getDriveFolderContents } from "@/lib/drive";
import { SUBJECT_DRIVE_FOLDERS } from "@/lib/drive-config";
import { ECG_LAB_PATTERNS } from "@/lib/ecg-lab-data";
import { createRateLimiter, getClientIp } from "@/lib/rate-limit";
import { getQuestionBank } from "@/lib/sheet-quiz";
import { searchStudyLibrary } from "@/lib/study-search";
import { getYouTubeVideos } from "@/lib/youtube";

const chatLimiter = createRateLimiter({ limit: 30, windowMs: 60_000 });

interface ChatSource {
  title: string;
  category: string;
  href: string;
  external?: boolean;
}

interface RankedAnswer {
  score: number;
  title: string;
  category: string;
  href: string;
  body: string;
  external?: boolean;
}

const STOP_WORDS = new Set([
  "the", "and", "for", "with", "what", "whats", "how", "why", "when", "where", "who",
  "are", "is", "was", "were", "can", "could", "you", "your", "tell", "about", "find",
  "show", "give", "me", "from", "this", "that", "have", "has", "does", "do", "into",
  "please", "pls", "plz", "explain", "describe", "define", "answer", "question",
  "case", "notes", "criteria", "pattern", "mean", "means", "meaning", "value",
  "values", "range", "ranges", "normal", "of", "in", "on", "to", "a", "an", "or",
  "my", "want", "need", "help", "know", "like", "just", "some", "any", "it",
]);

const SYNONYMS: Record<string, string[]> = {
  af: ["afib", "atrial", "fibrillation"],
  afib: ["atrial", "fibrillation"],
  afl: ["flutter", "atrial"],
  mi: ["stemi", "nstemi", "infarction", "ischemia", "acs"],
  acs: ["stemi", "nstemi", "ischemia", "troponin"],
  chb: ["third", "complete", "avb", "block"],
  avb: ["av", "block"],
  vf: ["vfib", "ventricular", "fibrillation"],
  vt: ["ventricular", "tachycardia"],
  tdp: ["torsades"],
  ef: ["ejection", "fraction"],
  lvef: ["ejection", "fraction", "hfref"],
  co: ["cardiac", "output"],
  sv: ["stroke", "volume"],
  hr: ["heart", "rate"],
  bp: ["blood", "pressure", "map"],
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
};

interface QuickReference {
  title: string;
  keywords: string[];
  body: string;
  href: string;
  category: string;
}

const QUICK_REFERENCES: QuickReference[] = [
  {
    title: "Normal ECG Intervals & Calibration",
    keywords: ["pr", "qrs", "qt", "qtc", "interval", "intervals", "boxes", "calibration", "speed", "gain"],
    category: "Bedside Reference",
    href: "/ecg-lab",
    body: [
      "**Heart rate:** 60–100 bpm (resting adult)",
      "**P wave:** < 120 ms (< 3 small boxes), < 2.5 mm tall in Lead II",
      "**PR interval:** 120–200 ms (3–5 small boxes)",
      "**QRS duration:** 80–110 ms (narrow < 120 ms)",
      "**QTc (Bazett):** Men < 450 ms · Women < 460 ms (high Torsades risk > 500 ms)",
      "**Calibration:** 25 mm/s (1 small box = 40 ms, 1 large box = 200 ms) · 10 mm = 1 mV",
    ].join("\n"),
  },
  {
    title: "Normal Echocardiography & Hemodynamics",
    keywords: ["ef", "ejection", "fraction", "cardiac", "output", "stroke", "volume", "map", "pressure", "pressures", "pcwp", "svr", "hemodynamics"],
    category: "Bedside Reference",
    href: "/#bedside-tools",
    body: [
      "**LVEF:** 52–72% (men) · 54–74% (women)",
      "**Stroke Volume (SV):** 60–100 mL/beat · **Cardiac Output (CO):** 4.0–8.0 L/min · **CI:** 2.5–4.0 L/min/m²",
      "**MAP:** (SBP + 2×DBP) / 3 · Normal 70–105 mmHg",
      "**RA:** 2–6 mmHg · **RV:** 15–30 / 2–6 · **PA:** 15–30 / 8–15 · **PCWP:** 6–12 · **LV:** 90–140 / 5–12 mmHg",
    ].join("\n"),
  },
  {
    title: "LBBB vs RBBB (WiLLiaM · MaRRoW)",
    keywords: ["lbbb", "rbbb", "william", "marrow", "bundle", "difference", "vs"],
    category: "ECG Lab",
    href: "/ecg-lab",
    body: [
      "**LBBB (WiLLiaM):** **W** (deep QS/S) in V1 · **M** (broad notched R) in V6 · QRS ≥ 120 ms · Discordant ST–T.",
      "**RBBB (MaRRoW):** **M** (*rsR'* bunny ears) in V1 · **W** (wide slurred S) in V6 · QRS ≥ 120 ms · Inverted T in V1–V3.",
      "**Tip:** Inspect both at 50 mm/s inside **ECG Lab**.",
    ].join("\n"),
  },
  {
    title: "LAE vs RAE (P Mitrale vs P Pulmonale)",
    keywords: ["lae", "rae", "mitrale", "pulmonale", "atrial", "enlargement", "difference", "vs"],
    category: "ECG Lab",
    href: "/ecg-lab",
    body: [
      "**LAE (P Mitrale):** Broad, notched **M-shaped P wave** ≥ 120 ms in Lead II · Negative terminal P in V1 (Morris index). Common in mitral stenosis.",
      "**RAE (P Pulmonale):** Tall, **peaked P wave** > 2.5 mm in II, III, aVF · Initial positive P ≥ 1.5 mm in V1. Common in COPD / cor pulmonale.",
    ].join("\n"),
  },
  {
    title: "LVH vs RVH Criteria",
    keywords: ["lvh", "rvh", "hypertrophy", "sokolow", "lyon", "cornell", "strain", "difference", "vs"],
    category: "ECG Lab",
    href: "/ecg-lab",
    body: [
      "**LVH:** Sokolow-Lyon `S(V1) + R(V5 or V6) ≥ 35 mm` · Cornell `R(aVL) + S(V3) > 28 mm (M) / > 20 mm (F)` · Lateral ST–T strain.",
      "**RVH:** Right axis deviation (> +90° to +110°) · Dominant R wave in V1 (`R/S > 1`, `R > 7 mm`) · Deep S in V5–V6 · RV strain in V1–V3.",
    ].join("\n"),
  },
  {
    title: "STEMI vs Acute Pericarditis",
    keywords: ["stemi", "pericarditis", "convex", "concave", "tombstone", "difference", "vs"],
    category: "ECG Lab",
    href: "/ecg-lab",
    body: [
      "**Acute STEMI:** Territorial (contiguous leads), **convex** ('tombstone') ST↑, pathologic Q waves, reciprocal ST↓.",
      "**Acute Pericarditis:** Diffuse/widespread, **concave** ('smiling') ST↑, **PR depression** (PR↑ in aVR), no Q waves.",
    ].join("\n"),
  },
  {
    title: "Coronary Artery Territories (ECG Localization)",
    keywords: ["coronary", "territory", "territories", "lad", "lcx", "rca", "anterior", "inferior", "lateral", "posterior", "septal", "localization"],
    category: "Clinical Cardiology",
    href: "/ecg-lab",
    body: [
      "**Septal (V1–V2):** Proximal LAD",
      "**Anterior (V3–V4):** LAD",
      "**Lateral (I, aVL, V5–V6):** LCx (or diagonal branch of LAD)",
      "**Inferior (II, III, aVF):** RCA (~85%, dominant) or LCx",
      "**Posterior (tall R & ST↓ in V1–V3):** Posterior descending / LCx (confirm with V7–V9)",
    ].join("\n"),
  },
  {
    title: "AV Blocks Summary (1st°, 2nd°, 3rd°)",
    keywords: ["av", "block", "blocks", "mobitz", "wenckebach", "complete", "dissociation", "difference", "vs"],
    category: "ECG Lab",
    href: "/ecg-lab",
    body: [
      "**1st° AV Block:** Constant PR > 200 ms, zero dropped beats.",
      "**Mobitz I (Wenckebach):** Progressive PR lengthening → dropped QRS → resets shorter (AV nodal, usually benign).",
      "**Mobitz II:** Constant PR with sudden unpredictable dropped QRS (infra-nodal, high risk → pacing).",
      "**3rd° Complete AV Block:** Complete AV dissociation — P waves & slow escape QRS march independently (emergency!).",
    ].join("\n"),
  },
  {
    title: "Atrial Arrhythmias: AFib vs Flutter vs SVT vs WPW",
    keywords: ["afib", "flutter", "svt", "avnrt", "wpw", "sawtooth", "delta", "irregularly", "difference", "vs"],
    category: "ECG Lab",
    href: "/ecg-lab",
    body: [
      "**AFib:** Irregularly irregular R–R · Absent P waves · Fibrillatory baseline.",
      "**Atrial Flutter:** Regular sawtooth F-waves (~300/min atrial; 2:1 = 150 bpm, 3:1 = 100 bpm).",
      "**SVT (AVNRT):** Abrupt regular narrow-complex tachycardia (150–250 bpm); treat stable cases with vagal maneuver / adenosine.",
      "**WPW:** Short PR (< 120 ms) + slurred **delta wave** + wide QRS (Bundle of Kent). Avoid AV nodal blockers in pre-excited AFib!",
    ].join("\n"),
  },
  {
    title: "3D Cardiac Cycle, Heart Sounds & Conduction",
    keywords: ["cardiac", "cycle", "wiggers", "valve", "valves", "s1", "s2", "s3", "s4", "lub", "dub", "conduction", "sa", "av", "purkinje", "animation"],
    category: "Animation Lab",
    href: "/animation-lab",
    body: [
      "**S1 ('lub'):** AV valve closure (mitral + tricuspid) · onset of systole.",
      "**S2 ('dub'):** Semilunar valve closure (aortic + pulmonic) · onset of diastole.",
      "**S3 (early diastole):** Volume overload / HFrEF ('Kentucky'). **S4 (late diastole):** Stiff LV / LVH ('Tennessee').",
      "**Conduction order:** SA Node → Internodal/Bachmann's → AV Node (delay) → Bundle of His → Bundle Branches → Purkinje Fibers.",
    ].join("\n"),
  },
  {
    title: "Standard Echocardiography Views",
    keywords: ["plax", "psax", "a4c", "a2c", "a5c", "subcostal", "suprasternal", "view", "views", "transthoracic", "echo"],
    category: "Echo Library",
    href: "/echo-library",
    body: [
      "**PLAX (Parasternal Long Axis):** LA, MV, LV, LVOT, AV, ascending aorta, RVOT, descending aorta.",
      "**PSAX (Parasternal Short Axis):** AV level (Mercedes-Benz), MV ('fish mouth'), papillary muscles, apex.",
      "**A4C (Apical 4-Chamber):** RA, LA, RV, LV, TV, MV, septa — key for LVEF (Simpson's) & diastolic function.",
      "**A2C / A5C:** Anterior/inferior LV walls (A2C) and LVOT/AV Doppler gradients (A5C).",
      "**Subcostal / Suprasternal:** IVC collapsibility (RAP estimate), pericardial effusion, and aortic arch.",
    ].join("\n"),
  },
  {
    title: "Valvular Heart Disease & Murmurs",
    keywords: ["murmur", "murmurs", "stenosis", "regurgitation", "aortic", "mitral", "tricuspid", "pulmonic", "systolic", "diastolic", "valve"],
    category: "Clinical Cardiology",
    href: "/echo-library",
    body: [
      "**Aortic Stenosis (AS):** Crescendo-decrescendo systolic ejection murmur at RUSB radiating to carotids.",
      "**Mitral Regurgitation (MR):** Holosystolic blowing murmur at apex radiating to axilla.",
      "**Aortic Regurgitation (AR):** Early diastolic decrescendo murmur along left sternal border.",
      "**Mitral Stenosis (MS):** Opening snap + low-pitched diastolic rumble at apex (associated with LAE / *P mitrale*).",
    ].join("\n"),
  },
  {
    title: "High-Yield Cardiac Pharmacology",
    keywords: ["pharmacology", "drug", "drugs", "beta-blocker", "metoprolol", "acei", "ramipril", "furosemide", "diuretic", "amiodarone", "adenosine", "atropine", "digoxin", "nitroglycerin", "nitrate", "heparin", "warfarin", "aspirin", "clopidogrel", "statin", "dopamine", "dobutamine", "norepinephrine"],
    category: "Pharmacology",
    href: "/cardiology-notes/second-year/pharmacology",
    body: [
      "**Beta-blockers (metoprolol, bisoprolol):** ↓ HR & contractility, improve survival in HFrEF & post-MI.",
      "**ACEi / ARBs:** Afterload reduction, prevent remodeling (monitor K⁺ & creatinine; cough with ACEi).",
      "**Loop diuretics (furosemide):** Relieve congestion/edema (watch hypokalemia → U waves!).",
      "**Emergency drugs:** Adenosine (SVT), Amiodarone (VT/VF/AF), Atropine (symptomatic bradycardia), Digoxin (rate control/contractility; narrow index).",
      "**Antiplatelets / Anticoagulants:** Aspirin + P2Y12 (DAPT post-PCI); Heparin (aPTT), Warfarin (INR), DOACs.",
    ].join("\n"),
  },
  {
    title: "Cardiac Biomarkers",
    keywords: ["troponin", "biomarker", "biomarkers", "ckmb", "ck-mb", "bnp", "nt-probnp", "dimer", "d-dimer", "lab", "labs"],
    category: "Diagnostics",
    href: "/cardiology-notes/second-year/applied-pathology-and-microbiology",
    body: [
      "**Troponin I / T (hs-cTn):** Gold standard for myocardial injury/MI — rises 2–4 hr, peaks 12–24 hr, lasts 7–14 days.",
      "**CK-MB:** Rises 3–6 hr, normalizes in 48–72 hr (useful for detecting **re-infarction**).",
      "**BNP / NT-proBNP:** Released with ventricular stretch — key for diagnosing acute heart failure.",
      "**D-dimer:** High sensitivity to rule out low-risk PE / aortic dissection.",
    ].join("\n"),
  },
  {
    title: "Electrolyte Abnormalities on ECG",
    keywords: ["electrolyte", "electrolytes", "hyperkalemia", "hypokalemia", "potassium", "calcium", "hypercalcemia", "hypocalcemia", "magnesium"],
    category: "ECG Lab",
    href: "/ecg-lab",
    body: [
      "**Hyperkalemia (↑K⁺):** Peaked tented T waves → flat/lost P → prolonged PR → wide QRS → sine wave.",
      "**Hypokalemia (↓K⁺):** ST depression, flattened T waves, prominent **U waves**, risk of Torsades.",
      "**Hypercalcemia (↑Ca²⁺):** Shortened QT interval · **Hypocalcemia (↓Ca²⁺):** Prolonged QT interval (long ST segment).",
    ].join("\n"),
  },
  {
    title: "Heart Failure: HFrEF vs HFpEF & NYHA",
    keywords: ["failure", "hfref", "hfpef", "nyha", "gdmt", "cardiomyopathy", "edema", "dyspnea"],
    category: "Clinical Cardiology",
    href: "/cardiology-notes/second-year/medicine-relevant-to-cardiac-care-technology",
    body: [
      "**HFrEF:** LVEF ≤ 40% (systolic dysfunction) · **HFmrEF:** 41–49% · **HFpEF:** ≥ 50% (diastolic stiffness).",
      "**NYHA Class:** I (no limitation) · II (ordinary activity) · III (less than ordinary) · IV (symptoms at rest).",
      "**HFrEF 4 Pillars:** ARNI/ACEi, Beta-blocker, MRA (spironolactone), SGLT2 inhibitor.",
    ].join("\n"),
  },
  {
    title: "CPR / ACLS Cardiac Arrest Rhythms",
    keywords: ["cpr", "acls", "arrest", "shockable", "defibrillation", "pea", "asystole", "vfib", "epinephrine"],
    category: "Emergency Cardiology",
    href: "/ecg-lab",
    body: [
      "**Shockable:** **VFib** and **pulseless VT** → High-quality CPR + immediate unsynchronized defibrillation + Epinephrine + Amiodarone.",
      "**Non-shockable:** **Asystole** and **PEA** → CPR + Epinephrine (1 mg q3–5 min) + treat reversible **Hs & Ts** (Hypoxia, Hypovolemia, K⁺, Tamponade, Tension pneumo, Thrombosis).",
      "**CPR quality:** 100–120/min, depth 5–6 cm, full recoil, minimize interruptions.",
    ].join("\n"),
  },
  {
    title: "Types of Shock",
    keywords: ["shock", "cardiogenic", "hypovolemic", "septic", "distributive", "obstructive", "tamponade"],
    category: "Emergency Cardiology",
    href: "/cardiology-notes/third-year/clinical",
    body: [
      "**Cardiogenic:** ↓ CO, ↑ PCWP, ↑ SVR (e.g., massive MI, acute MR, arrhythmias).",
      "**Hypovolemic:** ↓ CO, ↓ PCWP, ↑ SVR (hemorrhage, severe dehydration).",
      "**Distributive (Septic/Anaphylactic):** Normal/↑ CO early, ↓↓ SVR (warm extremities).",
      "**Obstructive:** Impaired filling/ejection (cardiac tamponade, massive PE, tension pneumothorax).",
    ].join("\n"),
  },
  {
    title: "Common Congenital Heart Diseases (CHD)",
    keywords: ["congenital", "tetralogy", "fallot", "tof", "asd", "vsd", "pda", "ebstein", "coarctation", "tga", "cyanotic"],
    category: "Clinical Cardiology",
    href: "/echo-library",
    body: [
      "**Acyanotic (Left-to-Right shunt):** **ASD** (fixed split S2, incomplete RBBB), **VSD**, **PDA** (continuous machinery murmur).",
      "**Cyanotic ('5 Ts'):** **TOF** (VSD + overriding aorta + pulmonary stenosis + RVH), **TGA**, Tricuspid atresia, Truncus arteriosus, TAPVR.",
      "**Ebstein Anomaly:** Apical displacement of tricuspid valve leaflets + atrialized RV.",
    ].join("\n"),
  },
  {
    title: "Essential Cardiology Formulas",
    keywords: ["formula", "formulas", "calculate", "calculator", "bazett", "300", "1500", "rule", "pulse", "bsa"],
    category: "Bedside Reference",
    href: "/#bedside-tools",
    body: [
      "**ECG HR (regular):** `300 / large boxes` or `1500 / small boxes` (at 25 mm/s).",
      "**ECG HR (irregular):** `QRS count in 6 s (30 large boxes) × 10`.",
      "**Bazett QTc:** `QT / √RR` (in seconds). **MAP:** `(SBP + 2×DBP) / 3`.",
      "**CO:** `HR × SV` · **EF:** `(EDV − ESV) / EDV × 100%`.",
    ].join("\n"),
  },
];

const OUT_OF_CONTEXT_SHOUTS = [
  "HEY!! STOP EVERYTHING!! What even IS that?! I'm a **CARDIOLOGY** mentor, not Google for random stuff!! Ask me something about the heart — like **LVH**, **AV blocks**, **coronary territories**, or **Echo views** — before I throw an ECG caliper at you!!",
  "EXCUSE ME?! Did my monitor just **FLATLINE** reading that question?! Out of syllabus!! Stick to **The Cardiac Journal** — try **RBBB vs LBBB**, **STEMI vs pericarditis**, **pharmacology**, or **normal PR interval** — GO!!",
  "WHOAAA, HOLD ON! My brain runs on **12-lead ECGs and cardiac physiology**, NOT random trivia!! Ask me a proper cardiology question right now — I'm watching you!",
  "OH NO YOU DIDN'T!! Are you trying to give me **sinus tachycardia** right now?! I don't know that — and I *refuse* to pretend! Try **Echo views**, **biomarkers**, **ACLS**, **shock**, or **normal intervals**!",
];

function pickShout(): string {
  return OUT_OF_CONTEXT_SHOUTS[
    Math.floor(Math.random() * OUT_OF_CONTEXT_SHOUTS.length)
  ];
}

const OFF_TOPIC_REGEX =
  /\b(pizza|burger|biryani|maggi|pasta|cooking|recipe|cricket|ipl|football|soccer|pubg|fortnite|minecraft|movie|netflix|anime|song|lyrics|girlfriend|boyfriend|crush|dating|weather|rain|stock|crypto|bitcoin|python|javascript|homework\s*essay|politician|election|instagram|tiktok|snapchat)\b/;

const CONVERSATIONAL_PATTERNS: {
  regex: RegExp;
  reply: string;
  mood: "happy" | "excited" | "sassy" | "angry";
  sources?: ChatSource[];
}[] = [
    {
      regex: /^(hi+|h+e+l+o+|hey+|heya+|hii+|yo+|namaste|hola|sup|gm|good\s*(morning|afternoon|evening|night)|gn|howdy|wassup|what'?s\s*up|what\s*up)$/,
      mood: "excited",
      reply:
        "HIII!! Look who finally decided to study! I'm **Inaya AI** — calm, sweet, and *only* a tiny bit strict if you forget your PR interval!\n\nAsk me anything about:\n• **39 live ECG patterns** (*LVH*, *RBBB vs LBBB*, *Wellens*, *Pericarditis*, *AFib*)\n• **Intervals & formulas** (*normal PR/QRS/QTc*, *MAP*, *EF*, *300 rule*)\n• **Echo views, valves, pharmacology, biomarkers, ACLS, CHD & shock**\n• Your **notes, PYQs, ECG/Echo cases & mock tests**",
      sources: [
        { title: "ECG Lab (39 Live Patterns)", category: "Simulator", href: "/ecg-lab" },
        { title: "Animation Lab", category: "3D & Conduction", href: "/animation-lab" },
        { title: "Cardiology Notes", category: "Study Library", href: "/cardiology-notes" },
        { title: "AI Mock Tests", category: "Practice", href: "/ai-mock-tests" },
      ],
    },
    {
      regex: /^(how\s*(are|r)\s*(you|u)|how\s*is\s*it\s*going|how\s*do\s*you\s*do|how\s*r\s*u\s*inaya)$/,
      mood: "happy",
      reply:
        "Living my best life at a peaceful **72 bpm normal sinus rhythm**! Better question: how are *you* doing, and did you finish revising today's ECG strips yet? (Don't lie to me.)",
    },
    {
      regex: /^(who\s*(are|r)\s*(you|u)|what\s*(are|is)\s*(you|your\s*name)|what\s*can\s*(you|u)\s*do|help|menu|topics|features|start|commands?)$/,
      mood: "excited",
      reply:
        "I'm **Inaya AI** — your sweet, calm, funny (and slightly dramatic!) cardiology mentor here at **The Cardiac Journal**.\n\n**What I can help with:**\n• All **39 ECG Lab patterns** (criteria, intervals & pearls)\n• Side-by-side comparisons (*LBBB vs RBBB*, *LAE vs RAE*, *LVH vs RVH*, *STEMI vs Pericarditis*)\n• **Echo views, valve murmurs, pharmacology, biomarkers, HF, shock, CHD & ACLS**\n• Live searches across **notes, mock questions, ECG & Echo cases**",
      sources: [
        { title: "ECG Lab (39 Live Patterns)", category: "Simulator", href: "/ecg-lab" },
        { title: "Cardiology Notes", category: "Study Library", href: "/cardiology-notes" },
        { title: "Echo Library", category: "Cardiac Imaging", href: "/echo-library" },
      ],
    },
    {
      regex: /(tell\s*me\s*a\s*joke|joke|make\s*me\s*laugh|funny)/,
      mood: "excited",
      reply:
        "Okay fine, quick break! Why did the **SA node** break up with the **AV node**?\n\nBecause there was *too much delay* in the relationship — about **120 to 200 ms**!\n\nAlright, back to studying now, superstar!",
    },
    {
      regex: /(i\s*(am|m)\s*(tired|sleepy|bored|exhausted|stressed|sad)|exam\s*tomorrow|i\s*give\s*up|so\s*hard|can'?t\s*do\s*this|too\s*much)/,
      mood: "happy",
      reply:
        "Hey, take one deep breath with me — even the heart rests during **diastole**! You don't have to memorize everything in one night.\n\nDrink some water, pick **one** small topic (say *LBBB vs RBBB* or *normal intervals*), and nail that first. I'm right here cheering for you!",
      sources: [
        { title: "ECG Lab (Quiz Mode)", category: "Quick Practice", href: "/ecg-lab" },
        { title: "AI Mock Tests", category: "Revision", href: "/ai-mock-tests" },
      ],
    },
    {
      regex: /(love\s*you|cute|sweet|pretty|marry\s*me|beautiful|best\s*bot|good\s*girl)/,
      mood: "excited",
      reply:
        "Aww, careful — you're making my **sinus rate** jump to 110 bpm! Sweet words are nice, but acing your cardiology exam will make me *way* happier. What are we revising next?",
    },
    {
      regex: /(sorry|my\s*bad|oops|forgive)/,
      mood: "happy",
      reply:
        "Aww, it's totally okay! We reset just like a **PR interval** after a Wenckebach drop. Tell me what you want to learn!",
    },
    {
      regex: /^(thanks?|thank\s*(you|u)|thx|ty|tysm|appreciate\s*it|helpful|nice|great|awesome|cool|good\s*job|well\s*done|perfect|super|amazing)$/,
      mood: "excited",
      reply:
        "Always happy to help, darling! Go crush those viva questions — and remember, check the calibration before reading any voltage!",
    },
    {
      regex: /^(ok+|okay|k|got\s*it|alright|sure|fine|noted|understood|yep|yup|yeah|yes|no|nope)$/,
      mood: "happy",
      reply:
        "Perfect! Ping me whenever you need a quick answer — try **AV blocks**, **coronary territories**, **Echo views**, or **pharmacology**.",
    },
    {
      regex: /^(bye+|goodbye|good\s*bye|see\s*(you|ya)|cya|later|take\s*care|tc|gtg)$/,
      mood: "happy",
      reply:
        "Bye-bye! Rest well, stay hydrated, and don't skip breakfast before clinicals — I'll be watching your **study streak**!",
    },
    {
      regex: /^(shut\s*up|stupid|dumb|idiot|useless|hate\s*you|bad\s*bot)$/,
      mood: "angry",
      reply:
        "EXCUSE ME?! Watch that attitude or I'm putting you on **50 consecutive ECG strips** in Quiz Mode!! Now say sorry or ask a real cardiology question!",
    },
    {
      regex: /^(blah(\s*blah)*|bla+|test+|testing|asdf+|qwerty|random|lol+|haha+|hmm+|hm+)$/,
      mood: "sassy",
      reply:
        "Excuse me?! *Blah blah* is **not** a recognized arrhythmia in the textbook! Sit straight and ask me a real cardiology question — like **RBBB vs LBBB**, **STEMI vs pericarditis**, or **normal PR interval** — before I quiz you myself!",
    },
  ];

function matchConversation(raw: string) {
  const cleaned = raw
    .toLowerCase()
    .replace(/[^a-z0-9\s']/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  for (const item of CONVERSATIONAL_PATTERNS) {
    if (item.regex.test(cleaned)) return item;
  }

  // Catch casual greeting prefixes like "hi there", "hello inaya", "hey assistant"
  if (/^(hi+|hello+|hey+|namaste)\s+(inaya|there|buddy|bot|ai|assistant|friend|bro|sis|sir|madam|dear)\b/.test(cleaned)) {
    return CONVERSATIONAL_PATTERNS[0];
  }

  return null;
}

function extractTerms(query: string): { lowerQuery: string; terms: string[] } {
  const lowerQuery = query.toLowerCase().trim();
  const baseTerms = lowerQuery
    .replace(/[^a-z0-9+\s-]/g, " ")
    .split(/\s+/)
    .filter((t) => (t.length >= 2 || /^\d+$/.test(t) || t === "k") && !STOP_WORDS.has(t));

  const expanded = new Set<string>(baseTerms);
  for (const term of baseTerms) {
    const syns = SYNONYMS[term];
    if (syns) syns.forEach((s) => expanded.add(s));
  }

  return { lowerQuery, terms: Array.from(expanded) };
}

function scoreMatch(
  lowerQuery: string,
  terms: string[],
  titleText: string,
  bodyText: string
): number {
  const title = titleText.toLowerCase();
  const body = bodyText.toLowerCase();
  let score = 0;

  if (lowerQuery.length >= 3) {
    if (title.includes(lowerQuery)) score += 12;
    else if (body.includes(lowerQuery)) score += 6;
  }

  for (const term of terms) {
    if (title.includes(term)) score += 4;
    if (body.includes(term)) score += 1.5;
  }

  return score;
}

function searchEcgLab(lowerQuery: string, terms: string[]): RankedAnswer[] {
  if (terms.length === 0) return [];
  const hits: RankedAnswer[] = [];

  for (const p of ECG_LAB_PATTERNS) {
    const titleText = `${p.id} ${p.shortName} ${p.name} ${p.category}`;
    const bodyText = `${p.lead} ${p.clue} ${p.rhythm} ${p.pWave} ${p.prInterval} ${p.qrsDuration} ${p.stT} ${p.criteria.join(" ")} ${p.pearl}`;
    const score = scoreMatch(lowerQuery, terms, titleText, bodyText);
    if (score >= 4) {
      hits.push({
        score: score + 2.5,
        title: p.name,
        category: `ECG Lab · ${p.lead}`,
        href: "/ecg-lab",
        body: [
          `**HR:** ${p.hr} bpm · **PR:** ${p.prInterval} · **QRS:** ${p.qrsDuration}`,
          `**Criteria:** ${p.criteria[0]} ${p.criteria[1] ?? ""}`.trim(),
          `**Pearl:** ${p.pearl}`,
        ].join("\n"),
      });
    }
  }

  return hits.sort((a, b) => b.score - a.score).slice(0, 2);
}

function searchQuickReferences(
  lowerQuery: string,
  terms: string[]
): RankedAnswer[] {
  const hits: RankedAnswer[] = [];
  for (const ref of QUICK_REFERENCES) {
    let score = 0;
    const lowerTitle = ref.title.toLowerCase();
    if (lowerQuery.length >= 4 && lowerTitle.includes(lowerQuery)) score += 12;
    for (const t of terms) {
      if (ref.keywords.includes(t)) score += 5;
      if (lowerTitle.includes(t)) score += 3;
    }
    if (
      (lowerQuery.includes(" vs ") || lowerQuery.includes("difference")) &&
      ref.keywords.includes("vs") &&
      score >= 4
    ) {
      score += 8;
    }
    if (score >= 5) {
      hits.push({
        score: score + 2,
        title: ref.title,
        category: ref.category,
        href: ref.href,
        body: ref.body,
      });
    }
  }
  return hits.sort((a, b) => b.score - a.score).slice(0, 2);
}

async function searchAllSheets(
  lowerQuery: string,
  terms: string[]
): Promise<RankedAnswer[]> {
  if (terms.length === 0) return [];

  const [quizRes, ecgRes, echoRes, videoRes] = await Promise.allSettled([
    getQuestionBank(),
    getEcgAnswers(),
    getEchoAnswers(),
    getYouTubeVideos(),
  ]);

  const ranked: RankedAnswer[] = [];

  if (quizRes.status === "fulfilled") {
    const bank = quizRes.value;
    const pool = bank.configured
      ? bank.questions.filter((q) => q.source === "sheet")
      : bank.questions;

    for (const q of pool) {
      const answerText = q.options[q.correctIndex] ?? "";
      const titleText = `${q.topic} ${q.subject}`;
      const bodyText = `${q.question} ${q.options.join(" ")} ${answerText} ${q.explanation}`;
      const score = scoreMatch(lowerQuery, terms, titleText, bodyText);
      if (score >= 4) {
        const snippet = [
          `Q: ${q.question}`,
          `**Answer:** ${answerText}`,
          q.explanation && q.explanation !== `Correct option: ${answerText}.`
            ? q.explanation
            : "",
        ]
          .filter(Boolean)
          .join("\n");

        ranked.push({
          score: score + 1,
          title: q.topic || q.subject || "Practice Question",
          category: "Question Bank",
          href: "/ai-mock-tests",
          body: snippet,
        });
      }
    }
  }

  if (ecgRes.status === "fulfilled" && ecgRes.value.found) {
    for (const rec of ecgRes.value.records) {
      const detailText = rec.details.map((d) => `${d.label}: ${d.value}`).join(" · ");
      const titleText = `${rec.caseLabel} ${rec.answer} ${rec.category}`;
      const bodyText = `${rec.matchKeys.join(" ")} ${rec.question} ${rec.explanation} ${detailText}`;
      const score = scoreMatch(lowerQuery, terms, titleText, bodyText);
      if (score >= 4) {
        ranked.push({
          score: score + 2,
          title: rec.caseLabel || rec.answer || "ECG Case",
          category: "ECG Library",
          href: "/ecg-library",
          body: [
            rec.answer ? `**Interpretation:** ${rec.answer}` : "",
            detailText,
            rec.explanation,
          ]
            .filter(Boolean)
            .join("\n"),
        });
      }
    }
  }

  if (echoRes.status === "fulfilled" && echoRes.value.found) {
    for (const rec of echoRes.value.records) {
      const detailText = rec.details.map((d) => `${d.label}: ${d.value}`).join(" · ");
      const optionsText = rec.options.map((o) => `${o.label}. ${o.text}`).join(" ");
      const titleText = `${rec.caseLabel} ${rec.category} ${rec.answer}`;
      const bodyText = `${rec.matchKeys.join(" ")} ${rec.question} ${optionsText} ${rec.explanation} ${detailText}`;
      const score = scoreMatch(lowerQuery, terms, titleText, bodyText);
      if (score >= 4) {
        ranked.push({
          score: score + 2,
          title: rec.caseLabel || rec.answer || "Echo Case",
          category: "Echo Library",
          href: "/echo-library",
          body: [
            rec.question ? `Q: ${rec.question}` : "",
            rec.answer ? `**Answer:** ${rec.answer}` : "",
            detailText,
            rec.explanation,
          ]
            .filter(Boolean)
            .join("\n"),
        });
      }
    }
  }

  if (videoRes.status === "fulfilled" && videoRes.value.configured) {
    for (const video of videoRes.value.items) {
      const titleText = `${video.title} ${video.subject} ${video.section}`;
      const score = scoreMatch(lowerQuery, terms, titleText, video.description);
      if (score >= 4) {
        const isEcho = video.section.toLowerCase().includes("echo");
        ranked.push({
          score,
          title: video.title,
          category: isEcho ? "Echo Videos" : "Animation Lab",
          href: isEcho ? "/echo-library" : "/animation-lab",
          body: video.description || `${video.section} video lesson`,
        });
      }
    }
  }

  return ranked.sort((a, b) => b.score - a.score).slice(0, 3);
}

async function searchDriveFilesIfConfigured(
  terms: string[]
): Promise<ChatSource[]> {
  if (!getDriveApiKey() || terms.length === 0) return [];

  const matched: ChatSource[] = [];
  const subjectEntries = Object.entries(SUBJECT_DRIVE_FOLDERS);
  const results = await Promise.allSettled(
    subjectEntries.map(([, folderId]) =>
      getDriveFolderContents(folderId, { recursive: true, maxDepth: 2 })
    )
  );

  for (const res of results) {
    if (res.status !== "fulfilled" || !res.value.configured) continue;
    for (const file of res.value.items) {
      const hay = `${file.displayName} ${file.noteTypeLabel} ${file.folderPath}`.toLowerCase();
      if (terms.some((term) => term.length >= 3 && hay.includes(term))) {
        matched.push({
          title: file.displayName,
          category: file.noteTypeLabel,
          href: file.viewUrl,
          external: true,
        });
      }
      if (matched.length >= 3) return matched;
    }
  }

  return matched;
}

/**
 * 100% free cardiology study assistant endpoint — zero paid AI keys required.
 * Handles greetings, small talk, 20 high-yield cardiology reference topics,
 * all 39 ECG Lab patterns, live question banks, ECG/Echo cases, videos, and notes.
 */
export async function POST(request: Request) {
  const rl = chatLimiter.check(getClientIp(request));
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "You are sending questions too quickly. Please wait a moment." },
      {
        status: 429,
        headers: { "Retry-After": String(rl.retryAfterSec) },
      }
    );
  }

  let rawMessage = "";
  try {
    const body = (await request.json()) as { message?: string };
    rawMessage = typeof body.message === "string" ? body.message.trim() : "";
  } catch {
    return NextResponse.json(
      { error: "Invalid request payload." },
      { status: 400 }
    );
  }

  if (!rawMessage || rawMessage.length > 400) {
    return NextResponse.json(
      { error: "Please enter a short study question (up to 400 characters)." },
      { status: 400 }
    );
  }

  const convo = matchConversation(rawMessage);
  if (convo) {
    return NextResponse.json({
      answer: convo.reply,
      mode: "library",
      mood: convo.mood,
      sources: convo.sources ?? [],
    });
  }

  if (OFF_TOPIC_REGEX.test(rawMessage.toLowerCase())) {
    return NextResponse.json({
      answer: pickShout(),
      mode: "library",
      mood: "angry",
      sources: [
        { title: "ECG Lab (39 Live Patterns)", category: "Simulator", href: "/ecg-lab" },
        { title: "Cardiology Notes", category: "Study Library", href: "/cardiology-notes" },
      ],
    });
  }

  const { lowerQuery, terms } = extractTerms(rawMessage);
  const quickHits = searchQuickReferences(lowerQuery, terms);
  const ecgLabHits = searchEcgLab(lowerQuery, terms);
  const [sheetHits, driveSources] = await Promise.all([
    searchAllSheets(lowerQuery, terms),
    searchDriveFilesIfConfigured(terms),
  ]);
  const libraryHits = searchStudyLibrary(rawMessage, 3);

  const combinedAnswers = [...quickHits, ...ecgLabHits, ...sheetHits]
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);

  const sources: ChatSource[] = [];
  const seenHref = new Set<string>();
  const addSource = (src: ChatSource) => {
    const key = `${src.href}::${src.title}`;
    if (seenHref.has(key)) return;
    seenHref.add(key);
    sources.push(src);
  };

  combinedAnswers.forEach((h) =>
    addSource({ title: h.title, category: h.category, href: h.href, external: h.external })
  );
  libraryHits.forEach((h) =>
    addSource({ title: h.title, category: h.category, href: h.href, external: false })
  );
  driveSources.forEach(addSource);

  if (
    combinedAnswers.length === 0 &&
    libraryHits.length === 0 &&
    driveSources.length === 0
  ) {
    return NextResponse.json({
      answer: pickShout(),
      mode: "library",
      mood: "angry",
      sources: [
        { title: "ECG Lab (39 Live Patterns)", category: "Simulator", href: "/ecg-lab" },
        { title: "Cardiology Notes", category: "Study Library", href: "/cardiology-notes" },
        { title: "ECG Library", category: "Diagnostics", href: "/ecg-library" },
        { title: "Echo Library", category: "Cardiac Imaging", href: "/echo-library" },
      ],
    });
  }

  const answerBlocks: string[] = [];
  for (const hit of combinedAnswers.slice(0, 2)) {
    answerBlocks.push(`**${hit.title}** (${hit.category})\n${hit.body}`);
  }
  if (answerBlocks.length < 2) {
    for (const hit of libraryHits.slice(0, 2 - answerBlocks.length)) {
      answerBlocks.push(`**${hit.title}**\n${hit.snippet}`);
    }
  }

  return NextResponse.json({
    answer: answerBlocks.join("\n\n"),
    mode: "library",
    mood: "happy",
    sources: sources.slice(0, 5),
  });
}
