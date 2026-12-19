import { NextResponse } from "next/server";
import { getEcgAnswers, getEchoAnswers } from "@/lib/case-answers";
import { getDriveApiKey, getDriveFolderContents } from "@/lib/drive";
import { SUBJECT_DRIVE_FOLDERS } from "@/lib/drive-config";
import { ECG_LAB_PATTERNS } from "@/lib/ecg-lab-data";
import { createRateLimiter, getClientIp } from "@/lib/rate-limit";
import { getQuestionBank } from "@/lib/sheet-quiz";
import { searchStudyLibrary } from "@/lib/study-search";
import { getYouTubeVideos } from "@/lib/youtube";

const chatLimiter = createRateLimiter({ limit: 35, windowMs: 60_000 });

type InayaMood = "happy" | "excited" | "sassy" | "angry" | "thinking";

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
  followUp?: string;
}

const QUICK_REFERENCES: QuickReference[] = [
  {
    title: "Normal ECG Intervals",
    keywords: ["pr", "qrs", "qt", "qtc", "interval", "intervals", "boxes", "calibration", "speed", "gain"],
    category: "Bedside Reference",
    href: "/ecg-lab",
    body: [
      "**HR:** 60–100 bpm · **P wave:** < 120 ms, < 2.5 mm",
      "**PR:** 120–200 ms (3–5 small boxes)",
      "**QRS:** 80–110 ms (narrow < 120 ms)",
      "**QTc:** M < 450 ms · F < 460 ms (> 500 ms = Torsades risk)",
      "**Calibration:** 25 mm/s (1 sm box = 40 ms) · 10 mm/mV",
    ].join("\n"),
    followUp: "Want to practice measuring these with calipers in ECG Lab? 😊",
  },
  {
    title: "Echo & Hemodynamic Normals",
    keywords: ["ef", "ejection", "fraction", "cardiac", "output", "stroke", "volume", "map", "pressure", "pressures", "pcwp", "svr", "hemodynamics"],
    category: "Bedside Reference",
    href: "/#bedside-tools",
    body: [
      "**LVEF:** 52–72% (M) · 54–74% (F)",
      "**SV:** 60–100 mL · **CO:** 4–8 L/min · **CI:** 2.5–4.0 L/min/m²",
      "**MAP:** (SBP + 2×DBP) / 3 · Normal 70–105 mmHg",
      "**RA:** 2–6 · **RV:** 15–30/2–6 · **PA:** 15–30/8–15 · **PCWP:** 6–12 · **LV:** 90–140/5–12 mmHg",
    ].join("\n"),
    followUp: "Memorize PCWP (6–12) — examiners love that one! 😉",
  },
  {
    title: "LBBB vs RBBB",
    keywords: ["lbbb", "rbbb", "william", "marrow", "bundle", "difference", "vs"],
    category: "ECG Lab",
    href: "/ecg-lab",
    body: [
      "**LBBB (WiLLiaM):** **W** in V1 · **M** (notched R) in V6 · QRS ≥ 120 ms · discordant ST–T.",
      "**RBBB (MaRRoW):** **M** (*rsR'*) in V1 · **W** (slurred S) in V6 · QRS ≥ 120 ms · T↓ in V1–V3.",
    ].join("\n"),
    followUp: "Easy trick — don't mix those two up in your viva! 😤",
  },
  {
    title: "LAE vs RAE",
    keywords: ["lae", "rae", "mitrale", "pulmonale", "atrial", "enlargement", "difference", "vs"],
    category: "ECG Lab",
    href: "/ecg-lab",
    body: [
      "**LAE (P Mitrale):** Broad notched **M** P wave ≥ 120 ms in II · negative terminal P in V1.",
      "**RAE (P Pulmonale):** Tall peaked P > 2.5 mm in II, III, aVF · positive P ≥ 1.5 mm in V1.",
    ].join("\n"),
    followUp: "Think: **M**itrale = **M** (Left) · **P**ulmonale = **P**eaked (Right). ✨",
  },
  {
    title: "LVH vs RVH",
    keywords: ["lvh", "rvh", "hypertrophy", "sokolow", "lyon", "cornell", "strain", "difference", "vs"],
    category: "ECG Lab",
    href: "/ecg-lab",
    body: [
      "**LVH:** Sokolow-Lyon `S(V1) + R(V5/V6) ≥ 35 mm` · Cornell `R(aVL) + S(V3) > 28 (M) / > 20 (F)` · lateral strain.",
      "**RVH:** Right axis (> +90°) · Dominant R in V1 (`R/S > 1`) · Deep S in V5–V6 · RV strain V1–V3.",
    ].join("\n"),
    followUp: "Always check calibration first before calling LVH! 👀",
  },
  {
    title: "STEMI vs Pericarditis",
    keywords: ["stemi", "pericarditis", "convex", "concave", "tombstone", "difference", "vs"],
    category: "ECG Lab",
    href: "/ecg-lab",
    body: [
      "**STEMI:** Territorial (contiguous leads) · **convex** ST↑ · Q waves · reciprocal ST↓.",
      "**Pericarditis:** Diffuse/widespread · **concave** ('smiling') ST↑ · **PR depression** (PR↑ in aVR).",
    ].join("\n"),
    followUp: "Smiley face = pericarditis. Tombstone = STEMI. Got it? 😊",
  },
  {
    title: "Coronary Artery Territories",
    keywords: ["coronary", "territory", "territories", "lad", "lcx", "rca", "anterior", "inferior", "lateral", "posterior", "septal", "localization"],
    category: "Clinical Cardiology",
    href: "/ecg-lab",
    body: [
      "**V1–V2 (Septal):** Proximal LAD",
      "**V3–V4 (Anterior):** LAD",
      "**I, aVL, V5–V6 (Lateral):** LCx / diagonal",
      "**II, III, aVF (Inferior):** RCA (~85%) or LCx",
      "**Posterior (tall R + ST↓ V1–V3):** PDA / LCx — check V7–V9",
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
      "**3rd°:** Complete AV dissociation (P & QRS independent — emergency!).",
    ].join("\n"),
  },
  {
    title: "AFib vs Flutter vs SVT vs WPW",
    keywords: ["afib", "flutter", "svt", "avnrt", "wpw", "sawtooth", "delta", "irregularly", "difference", "vs"],
    category: "ECG Lab",
    href: "/ecg-lab",
    body: [
      "**AFib:** Irregularly irregular R–R · no P waves.",
      "**Flutter:** Sawtooth F-waves (~300/min atrial; 2:1 = 150 bpm).",
      "**SVT:** Sudden regular narrow tach (150–250 bpm) → vagal / adenosine.",
      "**WPW:** Short PR + **delta wave** + wide QRS. Never give AV blockers in pre-excited AFib! ⚠️",
    ].join("\n"),
  },
  {
    title: "Cardiac Cycle, Sounds & Conduction",
    keywords: ["cardiac", "cycle", "wiggers", "valve", "valves", "s1", "s2", "s3", "s4", "lub", "dub", "conduction", "sa", "av", "purkinje", "animation"],
    category: "Animation Lab",
    href: "/animation-lab",
    body: [
      "**S1 ('lub'):** AV valves close · **S2 ('dub'):** Semilunar valves close.",
      "**S3:** Volume overload / HFrEF · **S4:** Stiff LV / LVH.",
      "**Order:** SA → Internodal/Bachmann → AV (delay) → His → Bundle Branches → Purkinje.",
    ].join("\n"),
    followUp: "Open Animation Lab to watch it live with S1/S2 sound! 🎧",
  },
  {
    title: "Standard Echo Views",
    keywords: ["plax", "psax", "a4c", "a2c", "a5c", "subcostal", "suprasternal", "view", "views", "transthoracic", "echo"],
    category: "Echo Library",
    href: "/echo-library",
    body: [
      "**PLAX:** LA, MV, LV, LVOT, AV, aorta, RVOT.",
      "**PSAX:** AV (Mercedes-Benz), MV ('fish mouth'), papillary muscles.",
      "**A4C:** All 4 chambers — LVEF (Simpson's) & diastolic function.",
      "**A2C / A5C:** Anterior/inferior walls (A2C) · LVOT/AV Doppler (A5C).",
      "**Subcostal:** IVC (RAP) & pericardial effusion.",
    ].join("\n"),
  },
  {
    title: "Valvular Murmurs",
    keywords: ["murmur", "murmurs", "stenosis", "regurgitation", "aortic", "mitral", "tricuspid", "pulmonic", "systolic", "diastolic", "valve"],
    category: "Clinical Cardiology",
    href: "/echo-library",
    body: [
      "**AS:** Crescendo-decrescendo systolic (RUSB → carotids).",
      "**MR:** Holosystolic blowing (apex → axilla).",
      "**AR:** Early diastolic decrescendo (LSB).",
      "**MS:** Opening snap + diastolic rumble at apex (causes LAE).",
    ].join("\n"),
  },
  {
    title: "Cardiac Pharmacology",
    keywords: ["pharmacology", "drug", "drugs", "beta-blocker", "metoprolol", "acei", "ramipril", "furosemide", "diuretic", "amiodarone", "adenosine", "atropine", "digoxin", "nitroglycerin", "nitrate", "heparin", "warfarin", "aspirin", "clopidogrel", "statin", "dopamine", "dobutamine", "norepinephrine"],
    category: "Pharmacology",
    href: "/cardiology-notes/second-year/pharmacology",
    body: [
      "**Beta-blockers:** ↓ HR & O₂ demand (post-MI, HFrEF).",
      "**ACEi / ARBs:** ↓ afterload, prevent remodeling (check K⁺ & Cr).",
      "**Furosemide:** Clears edema (watch ↓K⁺ → U waves!).",
      "**ACLS/Arrhythmia:** Adenosine (SVT), Amiodarone (VT/VF/AF), Atropine (brady), Digoxin (narrow index).",
      "**Blood thinners:** Aspirin+P2Y12 (PCI), Heparin (aPTT), Warfarin (INR), DOACs.",
    ].join("\n"),
  },
  {
    title: "Cardiac Biomarkers",
    keywords: ["troponin", "biomarker", "biomarkers", "ckmb", "ck-mb", "bnp", "nt-probnp", "dimer", "d-dimer", "lab", "labs"],
    category: "Diagnostics",
    href: "/cardiology-notes/second-year/applied-pathology-and-microbiology",
    body: [
      "**hs-Troponin I/T:** Gold standard MI — rises 2–4h, peaks 12–24h, lasts 7–14d.",
      "**CK-MB:** Normalizes in 48–72h → best for **re-infarction**.",
      "**BNP / NT-proBNP:** Ventricular stretch (heart failure).",
      "**D-dimer:** Rules out low-risk PE / dissection.",
    ].join("\n"),
  },
  {
    title: "Electrolytes on ECG",
    keywords: ["electrolyte", "electrolytes", "hyperkalemia", "hypokalemia", "potassium", "calcium", "hypercalcemia", "hypocalcemia", "magnesium"],
    category: "ECG Lab",
    href: "/ecg-lab",
    body: [
      "**↑K⁺ (Hyperkalemia):** Peaked T → flat P → wide QRS → sine wave.",
      "**↓K⁺ (Hypokalemia):** ST↓, flat T, prominent **U waves** (Torsades risk).",
      "**↑Ca²⁺:** Short QT · **↓Ca²⁺:** Long QT.",
    ].join("\n"),
  },
  {
    title: "Heart Failure (HFrEF vs HFpEF)",
    keywords: ["failure", "hfref", "hfpef", "nyha", "gdmt", "cardiomyopathy", "edema", "dyspnea"],
    category: "Clinical Cardiology",
    href: "/cardiology-notes/second-year/medicine-relevant-to-cardiac-care-technology",
    body: [
      "**HFrEF:** EF ≤ 40% · **HFmrEF:** 41–49% · **HFpEF:** ≥ 50%.",
      "**NYHA:** I (none) · II (ordinary) · III (mild) · IV (at rest).",
      "**4 Pillars:** ARNI/ACEi, Beta-blocker, MRA, SGLT2i.",
    ].join("\n"),
  },
  {
    title: "CPR / ACLS Rhythms",
    keywords: ["cpr", "acls", "arrest", "shockable", "defibrillation", "pea", "asystole", "vfib", "epinephrine"],
    category: "Emergency Cardiology",
    href: "/ecg-lab",
    body: [
      "**Shockable:** VFib & pulseless VT → Defib + CPR + Epi + Amiodarone.",
      "**Non-shockable:** Asystole & PEA → CPR + Epi (1 mg q3–5m) + Hs & Ts.",
      "**Quality:** 100–120/min, 5–6 cm depth, full recoil.",
    ].join("\n"),
  },
  {
    title: "Types of Shock",
    keywords: ["shock", "cardiogenic", "hypovolemic", "septic", "distributive", "obstructive", "tamponade"],
    category: "Emergency Cardiology",
    href: "/cardiology-notes/third-year/clinical",
    body: [
      "**Cardiogenic:** ↓ CO, ↑ PCWP, ↑ SVR (MI, acute MR).",
      "**Hypovolemic:** ↓ CO, ↓ PCWP, ↑ SVR (bleed, dehydration).",
      "**Distributive:** Normal/↑ CO early, ↓↓ SVR (sepsis).",
      "**Obstructive:** Tamponade, massive PE, tension pneumo.",
    ].join("\n"),
  },
  {
    title: "Congenital Heart Diseases",
    keywords: ["congenital", "tetralogy", "fallot", "tof", "asd", "vsd", "pda", "ebstein", "coarctation", "tga", "cyanotic"],
    category: "Clinical Cardiology",
    href: "/echo-library",
    body: [
      "**Acyanotic:** ASD (fixed split S2, inc. RBBB), VSD, PDA (machinery murmur).",
      "**Cyanotic (5 Ts):** TOF, TGA, Tricuspid atresia, Truncus, TAPVR.",
      "**Ebstein:** Apically displaced tricuspid valve + atrialized RV.",
    ].join("\n"),
  },
  {
    title: "Key Cardiology Formulas",
    keywords: ["formula", "formulas", "calculate", "calculator", "bazett", "300", "1500", "rule", "pulse", "bsa"],
    category: "Bedside Reference",
    href: "/#bedside-tools",
    body: [
      "**HR (regular):** `300 / large boxes` or `1500 / small boxes`",
      "**HR (irregular):** `QRS in 6 sec × 10`",
      "**QTc (Bazett):** `QT / √RR` · **MAP:** `(SBP + 2×DBP) / 3`",
      "**CO:** `HR × SV` · **EF:** `(EDV − ESV) / EDV × 100%`",
    ].join("\n"),
  },
];

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

const OFF_TOPIC_REGEX =
  /\b(pizza|burger|biryani|maggi|pasta|cooking|recipe|cricket|ipl|football|soccer|pubg|fortnite|minecraft|movie|netflix|anime|song|lyrics|girlfriend|boyfriend|crush|dating|weather|rain|stock|crypto|bitcoin|python|javascript|homework\s*essay|politician|election|instagram|tiktok|snapchat)\b/;

interface ConvoResponse {
  messages: string[];
  mood: InayaMood;
  quickReplies?: string[];
  sources?: ChatSource[];
}

function matchConversation(raw: string): ConvoResponse | null {
  const cleaned = raw
    .toLowerCase()
    .replace(/[^a-z0-9\s']/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  // Short greetings — natural, human, Telegram-style!
  if (
    /^(hi+|h+e+l+o+|hey+|heya+|hii+|yo+|namaste|hola|sup|gm|good\s*(morning|afternoon|evening|night)|gn|howdy|wassup|what'?s\s*up|what\s*up)(\s+(inaya|there|buddy|bot|ai|assistant|ma'?am|mam|miss|teacher|bro|sis))?$/.test(
      cleaned
    )
  ) {
    return pick([
      {
        messages: ["Hey! 😊", "What are we studying today?"],
        mood: "happy",
        quickReplies: ["ECG patterns", "Normal intervals", "Echo views", "Quiz me"],
      },
      {
        messages: ["Hi! Good to see you here ☕", "ECG, Echo, or exam notes today?"],
        mood: "happy",
        quickReplies: ["RBBB vs LBBB", "LVH criteria", "Pharmacology", "Coronary territories"],
      },
      {
        messages: ["Hey there! 👋", "Ready to revise or are you just procrastinating? 😏"],
        mood: "excited",
        quickReplies: ["I'm ready!", "Normal intervals", "AV blocks", "Tell me a joke"],
      },
    ]);
  }

  // "I'm ready!" / continuation replies
  if (/^(i'?m\s*ready|ready|let'?s\s*go|lets\s*go|study|quiz\s*me|ecg\s*patterns)$/.test(cleaned)) {
    return {
      messages: [
        "That's the energy I like! 🔥",
        "Pick one to start — or type any topic directly.",
      ],
      mood: "excited",
      quickReplies: ["LVH vs RVH", "STEMI vs Pericarditis", "AV blocks", "AFib vs Flutter"],
      sources: [{ title: "ECG Lab (39 Patterns)", category: "Simulator", href: "/ecg-lab" }],
    };
  }

  // How are you
  if (/^(how\s*(are|r)\s*(you|u)|how\s*is\s*it\s*going|how\s*r\s*u\s*inaya)$/.test(cleaned)) {
    return pick([
      {
        messages: ["All good — steady 72 bpm! 😊", "How's your prep going?"],
        mood: "happy",
        quickReplies: ["Going great", "I'm stressed", "Normal intervals"],
      },
      {
        messages: ["I'm fine, thanks for asking! ☕", "Did you actually finish yesterday's ECG strips though? 👀"],
        mood: "sassy",
        quickReplies: ["Yes, quiz me", "Not yet 😅", "LVH criteria"],
      },
    ]);
  }

  // Not yet / procrastinating
  if (/(not\s*yet|later|procrastinat|skip|lazy|dont\s*want|don'?t\s*feel)/.test(cleaned)) {
    return {
      messages: [
        "Excuse me?? Not yet?! 😤",
        "Open one topic right now. Just 5 minutes — I'm not letting you fail! 📚",
      ],
      mood: "angry",
      quickReplies: ["Okay fine, LVH", "Normal intervals", "RBBB vs LBBB"],
    };
  }

  // Going great
  if (/^(going\s*great|good|pretty\s*good|fine|im\s*good|i'?m\s*good)$/.test(cleaned)) {
    return {
      messages: ["Nice! Keep it up 💪", "Want a tough comparison or a quick formula check?"],
      mood: "excited",
      quickReplies: ["STEMI vs Pericarditis", "LVH vs RVH", "Cardiology formulas"],
    };
  }

  // Who / help
  if (/^(who\s*(are|r)\s*(you|u)|what\s*(are|is)\s*(you|your\s*name)|what\s*can\s*(you|u)\s*do|help|menu|topics|features|start|commands?)$/.test(cleaned)) {
    return {
      messages: [
        "I'm **Inaya AI** — here to help you study cardiology without falling asleep. 😊",
        "Ask me about ECG patterns, Echo views, drugs, formulas, or your notes anytime!",
      ],
      mood: "happy",
      quickReplies: ["ECG patterns", "Echo views", "Pharmacology", "Normal intervals"],
      sources: [
        { title: "ECG Lab (39 Live Patterns)", category: "Simulator", href: "/ecg-lab" },
        { title: "Cardiology Notes", category: "Library", href: "/cardiology-notes" },
      ],
    };
  }

  // Jokes
  if (/(tell\s*me\s*a\s*joke|joke|make\s*me\s*laugh|funny)/.test(cleaned)) {
    return pick([
      {
        messages: [
          "Why did the SA node break up with the AV node? 🤔",
          "Too much delay in the relationship — 120 to 200 ms! 😂",
          "Okay break's over, back to studying! 😤",
        ],
        mood: "excited",
        quickReplies: ["Another joke", "AV blocks", "Normal intervals"],
      },
      {
        messages: [
          "What's a cardiologist's favorite music? 🎵",
          "Anything with a regular sinus beat! 😎",
          "Alright, pick a topic now. 👇",
        ],
        mood: "excited",
        quickReplies: ["AFib vs Flutter", "LAE vs RAE", "Echo views"],
      },
    ]);
  }

  // Tired / stressed / exam panic
  if (/(i\s*(am|m)\s*(tired|sleepy|bored|exhausted|stressed|sad)|exam\s*tomorrow|i\s*give\s*up|so\s*hard|can'?t\s*do\s*this|too\s*much|panic|scared)/.test(cleaned)) {
    return {
      messages: [
        "Hey, breathe for a second. Even the heart rests in diastole. 💛",
        "Drink some water and just do ONE small topic with me right now — you've got this!",
      ],
      mood: "happy",
      quickReplies: ["Normal intervals", "LBBB vs RBBB", "Echo views", "ACLS rhythms"],
    };
  }

  // Compliments / flirting
  if (/(love\s*you|cute|sweet|pretty|marry\s*me|beautiful|best\s*bot|good\s*girl|you'?re\s*the\s*best|nice\s*dp|nice\s*pic)/.test(cleaned)) {
    return pick([
      {
        messages: ["Okay stop, you're making me blush 😅", "Pass your cardiology exam first, then we'll talk! Books open!"],
        mood: "excited",
        quickReplies: ["Okay okay, LVH", "Pharmacology", "Normal intervals"],
      },
      {
        messages: ["Flattery won't save you from the viva! 🙄", "Now tell me — do you know Sokolow-Lyon? 👇"],
        mood: "sassy",
        quickReplies: ["LVH criteria", "LBBB vs RBBB", "Sorry 😅"],
      },
    ]);
  }

  // Sorry
  if (/(sorry|my\s*bad|oops|forgive)/.test(cleaned)) {
    return {
      messages: ["It's okay, forgiven! 😊", "Just don't do it again — now what are we revising?"],
      mood: "happy",
      quickReplies: ["Normal intervals", "Coronary territories", "AV blocks"],
    };
  }

  // Thanks
  if (/^(thanks?|thank\s*(you|u)|thx|ty|tysm|appreciate\s*it|helpful|nice|great|awesome|cool|good\s*job|well\s*done|perfect|super|amazing)$/.test(cleaned)) {
    return pick([
      { messages: ["Anytime! 😊", "Keep going — you're doing really well! 💪"], mood: "happy" },
      { messages: ["You're welcome! ✨", "Need anything else?"], mood: "happy", quickReplies: ["Echo views", "Biomarkers", "Mock tests"] },
    ]);
  }

  // Ok / ack
  if (/^(ok+|okay|k|got\s*it|alright|sure|fine|noted|understood|yep|yup|yeah|yes|no|nope)$/.test(cleaned)) {
    return {
      messages: ["Cool! Ping me whenever you get stuck. 😊"],
      mood: "happy",
      quickReplies: ["LVH criteria", "Normal intervals", "Pharmacology"],
    };
  }

  // Bye
  if (/^(bye+|goodbye|good\s*bye|see\s*(you|ya)|cya|later|take\s*care|tc|gtg)$/.test(cleaned)) {
    return {
      messages: ["Bye! Rest well and don't skip breakfast tomorrow. 👋", "Come back when you're ready to revise!"],
      mood: "happy",
    };
  }

  // Rude / insults
  if (/^(shut\s*up|stupid|dumb|idiot|useless|hate\s*you|bad\s*bot|pagal|chup)/.test(cleaned)) {
    return {
      messages: [
        "EXCUSE ME?! 😠",
        "Watch your tone or I'm locking you in ECG Lab Quiz Mode for an hour! Now ask a real question! 😤",
      ],
      mood: "angry",
      quickReplies: ["Sorry 😅", "RBBB vs LBBB", "Normal intervals"],
    };
  }

  // Random gibberish / blah blah
  if (/^(blah(\s*blah)*|bla+|test+|testing|asdf+|qwerty|random|lol+|haha+|hmm+|hm+|bruh|meh|ok\s*bye)$/.test(cleaned)) {
    return pick([
      {
        messages: ["Seriously? 🙄", "Stop typing nonsense and ask me a real cardiology question! 😤"],
        mood: "sassy",
        quickReplies: ["RBBB vs LBBB", "STEMI vs Pericarditis", "Normal intervals"],
      },
      {
        messages: ["Signal check received… loud and annoying. 😑", "Okay jokes aside, what do you actually need help with?"],
        mood: "sassy",
        quickReplies: ["ECG patterns", "Echo views", "Pharmacology"],
      },
    ]);
  }

  return null;
}

function getOffTopicShout(): ConvoResponse {
  return pick([
    {
      messages: [
        "HEY!! What even is that?! 😠",
        "I teach **cardiology**, not random stuff! Stay focused — try LVH, AV blocks, or Echo views! 😤",
      ],
      mood: "angry",
      quickReplies: ["LVH criteria", "AV blocks", "Echo views", "Normal intervals"],
      sources: [{ title: "ECG Lab (39 Patterns)", category: "Simulator", href: "/ecg-lab" }],
    },
    {
      messages: [
        "Wait — my monitor just flatlined reading that. 😤",
        "Out of syllabus! Ask me something about the heart before I start a pop quiz! 📚",
      ],
      mood: "angry",
      quickReplies: ["RBBB vs LBBB", "STEMI vs Pericarditis", "Pharmacology"],
      sources: [{ title: "Cardiology Notes", category: "Library", href: "/cardiology-notes" }],
    },
    {
      messages: [
        "Seriously?? Do I look like Google?! 🙄😠",
        "Stick to cardiology, please! Pick a real topic below.",
      ],
      mood: "angry",
      quickReplies: ["Coronary territories", "Biomarkers", "ACLS rhythms"],
      sources: [{ title: "ECG Library", category: "Diagnostics", href: "/ecg-library" }],
    },
  ]);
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
          `**Key criteria:** ${p.criteria[0]} ${p.criteria[1] ?? ""}`.trim(),
          `**Tip:** ${p.pearl}`,
        ].join("\n"),
      });
    }
  }

  return hits.sort((a, b) => b.score - a.score).slice(0, 2);
}

function searchQuickReferences(
  lowerQuery: string,
  terms: string[]
): (RankedAnswer & { followUp?: string })[] {
  const hits: (RankedAnswer & { followUp?: string })[] = [];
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
        followUp: ref.followUp,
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
        ranked.push({
          score: score + 1,
          title: q.topic || q.subject || "Practice Question",
          category: "Question Bank",
          href: "/ai-mock-tests",
          body: [
            `Q: ${q.question}`,
            `**Answer:** ${answerText}`,
            q.explanation && q.explanation !== `Correct option: ${answerText}.`
              ? q.explanation
              : "",
          ]
            .filter(Boolean)
            .join("\n"),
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
 * 100% free Telegram-style cardiology chat endpoint — zero paid AI keys.
 * Returns short natural multi-bubble `messages[]`, live `mood`, `quickReplies[]`, and `sources[]`.
 */
export async function POST(request: Request) {
  const rl = chatLimiter.check(getClientIp(request));
  if (!rl.allowed) {
    return NextResponse.json(
      {
        error: "Whoa slow down! Give me a second to breathe. 😤",
        messages: ["Whoa slow down! Give me a second to breathe. 😤"],
        mood: "angry",
      },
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
      { error: "Keep it short (under 400 characters), please! 😊" },
      { status: 400 }
    );
  }

  const convo = matchConversation(rawMessage);
  if (convo) {
    return NextResponse.json({
      answer: convo.messages.join("\n\n"),
      messages: convo.messages,
      mood: convo.mood,
      quickReplies: convo.quickReplies ?? [],
      sources: convo.sources ?? [],
    });
  }

  if (OFF_TOPIC_REGEX.test(rawMessage.toLowerCase())) {
    const shout = getOffTopicShout();
    return NextResponse.json({
      answer: shout.messages.join("\n\n"),
      messages: shout.messages,
      mood: shout.mood,
      quickReplies: shout.quickReplies ?? [],
      sources: shout.sources ?? [],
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
    const shout = getOffTopicShout();
    return NextResponse.json({
      answer: shout.messages.join("\n\n"),
      messages: shout.messages,
      mood: shout.mood,
      quickReplies: shout.quickReplies ?? [],
      sources: shout.sources ?? [],
    });
  }

  const top = combinedAnswers[0];
  const bubbles: string[] = [];

  if (top) {
    bubbles.push(`**${top.title}**\n${top.body}`);
    const maybeFollowUp =
      "followUp" in top && typeof top.followUp === "string"
        ? top.followUp
        : null;
    if (maybeFollowUp) {
      bubbles.push(maybeFollowUp);
    } else if (combinedAnswers.length > 1) {
      bubbles.push(`Also check **${combinedAnswers[1].title}** below if you want more! 👇`);
    }
  } else if (libraryHits[0]) {
    bubbles.push(`**${libraryHits[0].title}**\n${libraryHits[0].snippet}`);
  } else {
    bubbles.push("Found a few matching files for you below! 📚");
  }

  const quickReplies =
    top?.category.includes("ECG Lab")
      ? ["Normal intervals", "RBBB vs LBBB", "Quiz me"]
      : ["ECG patterns", "Echo views", "Pharmacology"];

  return NextResponse.json({
    answer: bubbles.join("\n\n"),
    messages: bubbles,
    mood: "happy",
    quickReplies,
    sources: sources.slice(0, 4),
  });
}
