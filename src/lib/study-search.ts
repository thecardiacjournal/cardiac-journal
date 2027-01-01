import { SUBJECT_NOTES } from "@/content/notes";

export interface StudySourceHit {
  title: string;
  category: string;
  href: string;
  snippet: string;
  score: number;
}

interface SearchEntry {
  title: string;
  category: string;
  href: string;
  snippet: string;
  searchText: string;
}

export const QUICK_SEARCH_LINKS: readonly Omit<StudySourceHit, "score">[] = [
  {
    title: "Study Dashboard & All 18 Labs",
    category: "Directory",
    href: "/dashboard",
    snippet: "Exam countdown, daily streak, pinned bookmarks, syllabus checklist & full lab index.",
  },
  {
    title: "Emergency & ICU Guide (ACLS & Infusions)",
    category: "Acute Care",
    href: "/emergency-icu",
    snippet: "Code Blue timer, tachy/brady, STEMI targets, vasopressor calculator & reversals.",
  },
  {
    title: "Cardiology Notes (7 Subjects)",
    category: "Notes",
    href: "/cardiology-notes",
    snippet: "Second Year and Third Year B.Sc. CCT syllabus notes, slides, and PYQs.",
  },
  {
    title: "ECG Lab (39 Live Rhythms)",
    category: "Simulator",
    href: "/ecg-lab",
    snippet: "Dual-channel live oscilloscope with calipers, hypertrophy, and block patterns.",
  },
  {
    title: "Echo Library & Quiz",
    category: "Imaging",
    href: "/echo-library",
    snippet: "Echocardiography cases with on-demand diagnosis reveal.",
  },
  {
    title: "Action Potential & Drug Targets",
    category: "Animation Lab",
    href: "/animation-lab#action-potential",
    snippet: "Interactive Phases 0–4 vs. SA Node pacemaker with Vaughan Williams overlays.",
  },
  {
    title: "LV Pressure–Volume Loop",
    category: "Animation Lab",
    href: "/animation-lab#pv-loop",
    snippet: "Preload, afterload, contractility, and HFrEF hemodynamic simulator.",
  },
  {
    title: "AI Mock Tests",
    category: "Practice",
    href: "/ai-mock-tests",
    snippet: "Timed randomized MCQ practice with score breakdowns and explanations.",
  },
];

const STOP_WORDS = new Set([
  "the", "and", "for", "with", "what", "how", "why", "when", "where", "who",
  "are", "is", "was", "were", "can", "you", "your", "tell", "about", "find",
  "show", "give", "me", "from", "this", "that", "have", "does", "into", "notes",
  "normal", "please", "explain", "difference", "between",
]);

function buildIndex(): SearchEntry[] {
  const entries: SearchEntry[] = [];

  for (const note of SUBJECT_NOTES) {
    entries.push({
      title: `${note.title} (${note.year})`,
      category: "Cardiology Notes",
      href: `/cardiology-notes/${note.yearSlug}/${note.slug}`,
      snippet: note.summary,
      searchText: `${note.title} ${note.shortTitle} ${note.year} ${note.summary}`.toLowerCase(),
    });
  }

  entries.push(
    {
      title: "Second Year Exam Preparation (PYQs)",
      category: "Exam Prep",
      href: "/cardiology-notes/second-year-exam-preparation",
      snippet: "Previous year questions and most repeated topics across all four Second Year subjects.",
      searchText: "second 2nd year exam preparation pyq previous year questions repeated important".toLowerCase(),
    },
    {
      title: "Third Year Exam Preparation (PYQs)",
      category: "Exam Prep",
      href: "/cardiology-notes/third-year-exam-preparation",
      snippet: "High-yield examination questions covering Advance, Applied, and Clinical cardiology papers.",
      searchText: "third 3rd year exam preparation pyq advance applied clinical previous year questions".toLowerCase(),
    },
    {
      title: "ECG Lab",
      category: "Interactive Simulator",
      href: "/ecg-lab",
      snippet:
        "Live dual-channel ECG oscilloscope covering 39 patterns including LVH, RVH, LAE, RAE, LBBB, RBBB, LAFB, LPFB, AV blocks, arrhythmias, ischemia, electrolytes, and interactive calipers.",
      searchText:
        "ecg lab live monitor oscilloscope simulator calipers lvh rvh lae rae lbbb rbbb lafb lpfb bifascicular incomplete rbbb trifascicular junctional afib flutter pac svt wpw av block mobitz wenckebach pvc vt torsades vfib asystole stemi nstemi pericarditis wellens hyperkalemia hypokalemia long qt digoxin brugada".toLowerCase(),
    },
    {
      title: "ECG Library",
      category: "Diagnostics",
      href: "/ecg-library",
      snippet: "Anonymized electrocardiogram (ECG) cases and reference strips.",
      searchText: "ecg electrocardiogram rhythm strip library cases reveal".toLowerCase(),
    },
    {
      title: "Echo Library",
      category: "Cardiac Imaging",
      href: "/echo-library",
      snippet: "Echocardiography still frames, views, and interactive video quiz cases.",
      searchText: "echo echocardiography video loop doppler library quiz valve".toLowerCase(),
    },
    {
      title: "Animation Lab",
      category: "Visual Learning",
      href: "/animation-lab",
      snippet: "Interactive 3D cardiac cycle simulation with valves, ECG sync, and S1/S2 sounds.",
      searchText: "animation video lecture learning lab 3d cardiac cycle heart valves wiggers".toLowerCase(),
    },
    {
      title: "Cardiac Conduction System",
      category: "Animation Lab",
      href: "/animation-lab#conduction-system",
      snippet: "Animated impulse propagation from SA node to Purkinje fibers synchronized to Lead II ECG.",
      searchText: "conduction system sa node av node bundle his purkinje bachmann p wave pr segment qrs".toLowerCase(),
    },
    {
      title: "Cardiac Action Potential & Drug Targets",
      category: "Animation Lab",
      href: "/animation-lab#action-potential",
      snippet: "Ventricular Phases 0–4 vs. SA nodal pacemaker curves with Vaughan Williams drug overlays.",
      searchText: "action potential phase 0 1 2 3 4 plateau pacemaker funny current vaughan williams class i ii iii iv erp rrp antiarrhythmic sodium potassium calcium".toLowerCase(),
    },
    {
      title: "LV Pressure–Volume Loop & Hemodynamics",
      category: "Animation Lab",
      href: "/animation-lab#pv-loop",
      snippet: "Interactive PV loop showing preload, afterload, contractility, HFrEF, EDV, ESV, SV, and EF.",
      searchText: "pressure volume loop pv loop preload afterload contractility espvr edv esv sv ef ejection fraction frank starling hfref heart failure hemodynamics".toLowerCase(),
    },
    {
      title: "AI Mock Tests",
      category: "Practice",
      href: "/ai-mock-tests",
      snippet: "Randomized MCQ mock tests with instant explanations and score breakdowns.",
      searchText: "mock test mcq quiz exam practice timer".toLowerCase(),
    },
    {
      title: "Clinical Risk Score Suite",
      category: "Stratification",
      href: "/risk-scores",
      snippet: "CHA₂DS₂-VASc, HAS-BLED, TIMI, Wells PE, Killip, NYHA & SCAI shock calculators.",
      searchText: "risk score chads2 vasc cha2ds2 hasbled timi wells pe killip nyha scai shock stroke bleed".toLowerCase(),
    },
    {
      title: "ABG & Acid–Base Interpreter",
      category: "ICU Lab",
      href: "/abg-lab",
      snippet: "Instant pH, PaCO₂, HCO₃⁻, Anion Gap, Winter's formula & compensation check.",
      searchText: "abg arterial blood gas acid base ph paco2 hco3 anion gap winters acidosis alkalosis copd lactic shock".toLowerCase(),
    },
    {
      title: "Pacemaker & ICD Troubleshooting Lab",
      category: "EP Lab",
      href: "/pacemaker-lab",
      snippet: "NBG 5-letter decoder, magnet mode, DDD, capture failure, undersensing & oversensing.",
      searchText: "pacemaker icd nbg ddd vvi crt capture failure undersensing oversensing magnet asynchronous".toLowerCase(),
    },
    {
      title: "Coronary Angiography Views Trainer",
      category: "Cath Lab",
      href: "/angiography",
      snippet: "RAO/LAO Caudal & Cranial, Spider View, AP Cranial & RCA projection guide.",
      searchText: "angiography angio views rao lao caudal cranial spider view left main lad lcx rca pda plv diagonal".toLowerCase(),
    },
    {
      title: "Valve Severity & Diastolic Grading",
      category: "Echo",
      href: "/echo-grading",
      snippet: "AS/AR/MS/MR severity cutoffs plus ASE diastolic dysfunction Grade I–III wizard.",
      searchText: "valve severity grading diastolic dysfunction grade i ii iii ea ratio tr vmax lavi as ar ms mr".toLowerCase(),
    },
    {
      title: "Cardiology Drug Pocket Reference",
      category: "Pharmacology",
      href: "/drugs",
      snippet: "Searchable antiarrhythmics, antiplatelets, anticoagulants, HF GDMT, diuretics & antidotes.",
      searchText: "drugs pharmacology amiodarone adenosine lidocaine metoprolol aspirin ticagrelor heparin warfarin doac apixaban arni entresto sglt2 mra furosemide nitroglycerin digoxin".toLowerCase(),
    },
    {
      title: "ECG Lead Placement Guide",
      category: "ECG Acquisition",
      href: "/lead-placement",
      snippet: "Standard V1–V6, right-sided V3R–V6R, posterior V7–V9, Lewis lead & RA/LA reversal.",
      searchText: "lead placement v1 v2 v3 v4 v5 v6 v4r right sided posterior v7 v8 v9 lewis lead reversal ra la".toLowerCase(),
    },
    {
      title: "IABP Timing Error Simulator",
      category: "MCS / ICU",
      href: "/iabp-lab",
      snippet: "Normal 1:2 IABP timing vs. Early/Late Inflation & Early/Late Deflation waveforms.",
      searchText: "iabp intra aortic balloon pump timing early late inflation deflation augmentation dicrotic notch".toLowerCase(),
    },
    {
      title: "OSCE & Clinical Case Vignette Trainer",
      category: "Cases",
      href: "/osce",
      snippet: "Multi-step emergency cases: RVMI, post-PCI tamponade, Torsades, hyperkalemia & SVT.",
      searchText: "osce vignette case trainer rvmi tamponade torsades hyperkalemia svt debrief".toLowerCase(),
    },
    {
      title: "Study Dashboard & All Interactive Labs",
      category: "Workspace",
      href: "/dashboard",
      snippet: "Exam countdown, daily streak, bookmarks, syllabus checklist & full directory of all 18 labs.",
      searchText: "dashboard streak countdown bookmark pinned syllabus checklist all labs directory".toLowerCase(),
    },
    {
      title: "Congenital Shunts & Blood-Flow Lab",
      category: "Congenital",
      href: "/shunts-lab",
      snippet: "Animated 4-chamber blood flow simulator for Normal heart, ASD, VSD, PDA & Tetralogy of Fallot.",
      searchText: "shunts asd vsd pda tof tetralogy fallot congenital cyanotic acyanotic blood flow qp qs eisenmenger".toLowerCase(),
    },
    {
      title: "Cardiac Emergency & ICU Pocket Guide",
      category: "Acute Care / ICU",
      href: "/emergency-icu",
      snippet:
        "ACLS Code Blue timer, 5 H's & 5 T's, tachy/brady pathways, STEMI door-to-wire targets, weight-based vasopressor calculator, reversals, and shock hemodynamics.",
      searchText:
        "emergency icu ccu acls code blue cpr timer epinephrine norepinephrine levophed dobutamine dopamine vasopressin nitroglycerin infusion calculator mcg kg min stemi fibrinolysis hyperkalemia torsades mgso4 heparin protamine warfarin digoxin shock wellens de winter 5 h 5 t post rosc".toLowerCase(),
    },
    {
      title: "Heart Sounds & Murmur Lab",
      category: "Interactive Lab",
      href: "/heart-sounds",
      snippet: "Live Web Audio synthesizer for S1/S2, S3, S4, AS, MR, MS, AR, and PDA with phonocardiogram.",
      searchText: "heart sounds murmur audio auscultation phonocardiogram s1 s2 s3 s4 gallop aortic stenosis mitral regurgitation mitral stenosis aortic regurgitation pda".toLowerCase(),
    },
    {
      title: "Cath Lab Hemodynamics Trainer",
      category: "Interactive Lab",
      href: "/cath-lab",
      snippet: "Interactive RA → RV → PA → PCWP → LV → Aorta pullback pressure tracings and valve gradients.",
      searchText: "cath lab hemodynamics catheterization pullback ra rv pa pcwp lv aorta tamponade constrictive square root sign aortic stenosis mitral stenosis pulmonary hypertension".toLowerCase(),
    },
    {
      title: "Cardiology Calculators Suite",
      category: "Formula Lab",
      href: "/calculators",
      snippet: "Instant calculators for HR, QTc (Bazett/Fridericia), MAP, CO, Fick CO, SVR, PVR, Qp:Qs, EF, AVA, BSA, and LAVI.",
      searchText: "calculator calculators formula hr qtc bazett fridericia map co fick svr pvr qp qs ef ava continuity bsa lavi mosteller".toLowerCase(),
    },
    {
      title: "12-Lead ECG Axis & Territory Wheel",
      category: "Interactive Lab",
      href: "/ecg-axis",
      snippet: "Hexaxial QRS axis wheel (Normal, LAD, RAD, Extreme) and STEMI coronary artery territory localizer.",
      searchText: "ecg axis wheel hexaxial lad rad extreme northwest stemi territory coronary lad lcx rca posterior reciprocal".toLowerCase(),
    },
    {
      title: "Echo Probe & Acoustic Window Trainer",
      category: "Interactive Lab",
      href: "/echo-windows",
      snippet: "Chest schematic guide for PLAX, PSAX, A4C, A2C, Subcostal, and Suprasternal echo views.",
      searchText: "echo windows probe position plax psax a4c a2c subcostal suprasternal marker dot doppler tte".toLowerCase(),
    },
    {
      title: "Spaced-Repetition Flashcards (SM-2)",
      category: "Active Recall",
      href: "/flashcards",
      snippet: "Offline SM-2 flashcards covering ECG criteria, Echo normals, Cath pressures, Pharmacology antidotes, and Cardiac Cycle.",
      searchText: "flashcards flashcard active recall sm2 spaced repetition viva memorize antidote sokolow tapse".toLowerCase(),
    },
    {
      title: "Frequently Asked Questions (FAQs)",
      category: "Help",
      href: "/faqs",
      snippet: "Answers about syllabus coverage, free access, ECG & Echo libraries, AI Mock Tests, and privacy.",
      searchText: "faq faqs frequently asked questions help free login privacy contact disclaimer".toLowerCase(),
    },
    {
      title: "About The Cardiac Journal",
      category: "About",
      href: "/about",
      snippet: "Mission, syllabus overview, editorial standards, roadmap, and contact details.",
      searchText: "about mission contact editorial standards cath lab roadmap".toLowerCase(),
    },
    {
      title: "Medical & Educational Disclaimer",
      category: "Policy",
      href: "/disclaimer",
      snippet: "Educational purpose, AI-generated label policy, patient privacy, and clinical caution notice.",
      searchText: "disclaimer policy medical legal privacy ai generated".toLowerCase(),
    }
  );

  return entries;
}

const INDEX = buildIndex();

function tokenize(query: string): string[] {
  return query
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((tok) => tok.length >= 2 && !STOP_WORDS.has(tok));
}

export function searchStudyLibrary(
  query: string,
  limit = 4
): StudySourceHit[] {
  const lower = query.toLowerCase();
  const tokens = tokenize(query);
  if (lower.includes("normal") && !tokens.includes("normal")) {
    tokens.push("normal");
  }
  if (tokens.length === 0) return [];

  const scored: StudySourceHit[] = [];
  for (const entry of INDEX) {
    let score = 0;
    const lowerTitle = entry.title.toLowerCase();
    for (const tok of tokens) {
      if (lowerTitle.includes(tok)) score += 4;
      if (entry.searchText.includes(tok)) score += 1.5;
    }
    if (lower.length >= 4 && entry.searchText.includes(lower.trim())) {
      score += 5;
    }
    if (score > 0) {
      scored.push({
        title: entry.title,
        category: entry.category,
        href: entry.href,
        snippet: entry.snippet,
        score,
      });
    }
  }

  return scored.sort((a, b) => b.score - a.score).slice(0, limit);
}
