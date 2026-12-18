export type EcgWaveformId =
  | "nsr"
  | "afib"
  | "brady"
  | "vt"
  | "first-degree-avb"
  | "stemi"
  | "aflutter"
  | "lbbb";

export interface EcgCase {
  slug: string;
  title: string;
  category: "Sinus rhythms" | "Arrhythmias" | "Conduction blocks" | "Ischemia & infarction";
  rhythmType: string;
  difficulty: "Foundational" | "Intermediate" | "Advanced";
  waveformId: EcgWaveformId;
  leadShown: string;
  rate: string;
  regularity: string;
  pWave: string;
  prInterval: string;
  qrsDuration: string;
  qtcInterval: string;
  summary: string;
  keyFindings: string[];
  interpretationSteps: string[];
  clinicalContext: string;
  attribution: string;
  lastReviewed: string;
}

export const ECG_CASES: EcgCase[] = [
  {
    slug: "normal-sinus-rhythm",
    title: "Normal sinus rhythm (NSR)",
    category: "Sinus rhythms",
    rhythmType: "Regular",
    difficulty: "Foundational",
    waveformId: "nsr",
    leadShown: "Lead II rhythm strip (25 mm/s, 10 mm/mV)",
    rate: "72 beats/min",
    regularity: "Regular",
    pWave: "Upright in I, II, aVF; inverted in aVR; 1:1 before every QRS",
    prInterval: "160 ms (4 small boxes)",
    qrsDuration: "88 ms (2.2 small boxes)",
    qtcInterval: "410 ms",
    summary:
      "Baseline physiological cardiac rhythm originating from the sinoatrial (SA) node with normal atrioventricular (AV) and intraventricular conduction.",
    keyFindings: [
      "Ventricular rate between 60 and 100 beats/min.",
      "Consistent upright P wave in lead II preceding every QRS complex.",
      "Constant PR interval between 120 and 200 ms (0.12–0.20 s).",
      "Narrow QRS complex measuring less than 120 ms.",
    ],
    interpretationSteps: [
      "Confirm calibration: 25 mm/s paper speed and 10 mm/mV amplitude (standard 2 large boxes tall calibration pulse).",
      "Calculate heart rate using 300 divided by large boxes between R waves (~4.2 large boxes ≈ 72 beats/min).",
      "Verify rhythm regularity by comparing consecutive R–R intervals across the strip.",
      "Inspect P-wave morphology and confirm every P wave is followed by a QRS complex.",
      "Measure PR (160 ms), QRS (88 ms), and corrected QT (QTc 410 ms) intervals, and confirm an isoelectric ST segment.",
    ],
    clinicalContext:
      "Normal sinus rhythm serves as the reference baseline against which all rhythm disturbances and conduction abnormalities are compared.",
    attribution: "Schematic illustration authored by The Cardiac Journal (synthetic educational tracing; no patient data).",
    lastReviewed: "December 2026",
  },
  {
    slug: "atrial-fibrillation",
    title: "Atrial fibrillation (AF)",
    category: "Arrhythmias",
    rhythmType: "Irregularly irregular",
    difficulty: "Foundational",
    waveformId: "afib",
    leadShown: "Lead II rhythm strip (25 mm/s, 10 mm/mV)",
    rate: "110 beats/min (mean ventricular response)",
    regularity: "Irregularly irregular",
    pWave: "Absent; replaced by fibrillatory (f) waves",
    prInterval: "Not measurable",
    qrsDuration: "84 ms",
    qtcInterval: "418 ms",
    summary:
      "Supraventricular tachyarrhythmia characterized by uncoordinated atrial activation, loss of organized P waves, and irregularly irregular R–R intervals.",
    keyFindings: [
      "No discrete, repeating P waves; undulating baseline with low-amplitude fibrillatory waves.",
      "Completely unpredictable (irregularly irregular) R–R intervals.",
      "Narrow QRS complexes unless accompanied by aberrant conduction or bundle branch block.",
    ],
    interpretationSteps: [
      "Check R–R spacing across at least 6 seconds (30 large boxes); note complete absence of any repeating pattern.",
      "Count QRS complexes in 6 seconds and multiply by 10 to estimate the average ventricular rate.",
      "Inspect the baseline closely between QRS complexes for fibrillatory undulations instead of discrete P waves.",
      "Measure QRS width to exclude pre-excitation or ventricular tachycardia.",
    ],
    clinicalContext:
      "Loss of coordinated atrial contraction predisposes to left atrial appendage thrombus formation and thromboembolic stroke, making anticoagulation assessment essential.",
    attribution: "Schematic illustration authored by The Cardiac Journal (synthetic educational tracing; no patient data).",
    lastReviewed: "December 2026",
  },
  {
    slug: "sinus-bradycardia",
    title: "Sinus bradycardia",
    category: "Sinus rhythms",
    rhythmType: "Regular",
    difficulty: "Foundational",
    waveformId: "brady",
    leadShown: "Lead II rhythm strip (25 mm/s, 10 mm/mV)",
    rate: "48 beats/min",
    regularity: "Regular",
    pWave: "Upright in lead II; normal morphology, 1:1 with QRS",
    prInterval: "172 ms",
    qrsDuration: "92 ms",
    qtcInterval: "420 ms",
    summary:
      "Normal sinus impulse formation and conduction occurring at a resting ventricular rate below 60 beats/min.",
    keyFindings: [
      "Regular rhythm with heart rate below 60 beats/min (48 beats/min in this strip).",
      "Normal upright P wave in lead II preceding every QRS complex.",
      "Normal PR interval (120–200 ms) and narrow QRS complex.",
    ],
    interpretationSteps: [
      "Confirm regular R–R intervals and calculate rate (~6.25 large boxes between R waves ≈ 48 beats/min).",
      "Verify sinus origin: upright P wave in lead II with consistent PR interval.",
      "Check for dropped beats or pauses that would indicate sinoatrial block or AV block.",
      "Correlate with clinical symptoms such as dizziness, syncope, or hypotension.",
    ],
    clinicalContext:
      "Frequently physiological in trained athletes and during sleep. Pathological causes include beta-adrenergic blocker therapy, hypothyroidism, increased vagal tone, and inferior myocardial ischemia.",
    attribution: "Schematic illustration authored by The Cardiac Journal (synthetic educational tracing; no patient data).",
    lastReviewed: "December 2026",
  },
  {
    slug: "first-degree-av-block",
    title: "First-degree atrioventricular (AV) block",
    category: "Conduction blocks",
    rhythmType: "Regular",
    difficulty: "Intermediate",
    waveformId: "first-degree-avb",
    leadShown: "Lead II rhythm strip (25 mm/s, 10 mm/mV)",
    rate: "66 beats/min",
    regularity: "Regular",
    pWave: "Normal upright P wave; 1:1 before every QRS",
    prInterval: "260 ms (6.5 small boxes)",
    qrsDuration: "90 ms",
    qtcInterval: "412 ms",
    summary:
      "Uniform delay in conduction through the AV node producing a persistently prolonged PR interval exceeding 200 ms with no dropped QRS complexes.",
    keyFindings: [
      "Constant PR interval measuring greater than 200 ms (>5 small boxes).",
      "Every P wave is successfully conducted to the ventricles (no dropped beats).",
      "Regular R–R intervals with typically narrow QRS complexes.",
    ],
    interpretationSteps: [
      "Confirm a regular sinus rhythm with consistent 1:1 AV conduction.",
      "Measure precisely from the onset of the P wave to the start of the QRS complex (6.5 small boxes = 260 ms).",
      "Compare PR intervals across consecutive beats to confirm they are fixed rather than progressively lengthening (which would suggest Mobitz type I block).",
      "Assess whether the QRS is narrow (AV nodal delay) or wide (possible infranodal delay).",
    ],
    clinicalContext:
      "Usually benign when isolated. Common causes include enhanced vagal tone, AV nodal blocking drugs (verapamil, diltiazem, beta blockers, digoxin), and inferior wall ischemia.",
    attribution: "Schematic illustration authored by The Cardiac Journal (synthetic educational tracing; no patient data).",
    lastReviewed: "December 2026",
  },
  {
    slug: "st-elevation-myocardial-infarction",
    title: "ST-elevation myocardial infarction (STEMI)",
    category: "Ischemia & infarction",
    rhythmType: "Regular",
    difficulty: "Intermediate",
    waveformId: "stemi",
    leadShown: "Lead II / V3 schematic (25 mm/s, 10 mm/mV)",
    rate: "88 beats/min",
    regularity: "Regular",
    pWave: "Present and upright before every QRS",
    prInterval: "156 ms",
    qrsDuration: "96 ms",
    qtcInterval: "438 ms",
    summary:
      "Acute transmural myocardial injury demonstrating convex ST-segment elevation at the J point above baseline.",
    keyFindings: [
      "Convex ('tombstone') ST-segment elevation exceeding 2 mm (0.2 mV) above the isoelectric PR segment.",
      "Elevated J point merging into a broad, hyperacute or upright T wave.",
      "Possible developing pathological Q wave as infarction evolves.",
    ],
    interpretationSteps: [
      "Establish the true isoelectric baseline using the TP segment (or PR segment during tachycardia).",
      "Locate the J point where the QRS complex ends and the ST segment begins.",
      "Measure vertical ST elevation in millimetres (1 small box = 1 mm = 0.1 mV).",
      "Check contiguous leads on a full 12-lead ECG to localize the affected coronary artery territory and identify reciprocal ST depression.",
    ],
    clinicalContext:
      "Represents a time-critical acute coronary syndrome typically caused by complete coronary artery occlusion. Urgent reperfusion evaluation is standard clinical teaching.",
    attribution: "Schematic illustration authored by The Cardiac Journal (synthetic educational tracing; no patient data).",
    lastReviewed: "December 2026",
  },
  {
    slug: "atrial-flutter",
    title: "Atrial flutter (typical sawtooth pattern)",
    category: "Arrhythmias",
    rhythmType: "Regular (fixed 3:1 conduction)",
    difficulty: "Intermediate",
    waveformId: "aflutter",
    leadShown: "Lead II rhythm strip (25 mm/s, 10 mm/mV)",
    rate: "100 beats/min (atrial rate 300 beats/min)",
    regularity: "Regular (3:1 AV block)",
    pWave: "Replaced by continuous 'sawtooth' flutter (F) waves",
    prInterval: "Not applicable",
    qrsDuration: "86 ms",
    qtcInterval: "406 ms",
    summary:
      "Macro-reentrant atrial tachycardia revolving around the cavotricuspid isthmus, producing regular sawtooth flutter waves at approximately 300 beats/min.",
    keyFindings: [
      "Uniform, continuous 'sawtooth' flutter (F) waves with negative deflection in inferior leads (II, III, aVF).",
      "Atrial rate close to 300 beats/min with physiological AV conduction ratios (2:1, 3:1, or 4:1).",
      "Regular ventricular response when the conduction ratio is fixed (100 beats/min with 3:1 block).",
    ],
    interpretationSteps: [
      "Look for an absence of an isoelectric baseline between atrial deflections.",
      "Calculate the atrial rate between consecutive flutter peaks (1 large box = 300 beats/min).",
      "Determine the conduction ratio by counting flutter waves per QRS complex.",
      "Be alert for 2:1 flutter whenever a regular narrow-complex tachycardia sits near 150 beats/min.",
    ],
    clinicalContext:
      "Shares thromboembolic risk and anticoagulation principles with atrial fibrillation. Definitive rhythm control often involves radiofrequency catheter ablation of the cavotricuspid isthmus.",
    attribution: "Schematic illustration authored by The Cardiac Journal (synthetic educational tracing; no patient data).",
    lastReviewed: "December 2026",
  },
  {
    slug: "ventricular-tachycardia",
    title: "Monomorphic ventricular tachycardia (VT)",
    category: "Arrhythmias",
    rhythmType: "Regular wide-complex",
    difficulty: "Advanced",
    waveformId: "vt",
    leadShown: "Lead II rhythm strip (25 mm/s, 10 mm/mV)",
    rate: "176 beats/min",
    regularity: "Regular",
    pWave: "Dissociated (hidden inside wide QRS complexes)",
    prInterval: "Not measurable",
    qrsDuration: "164 ms",
    qtcInterval: "Not reliably measurable",
    summary:
      "Rapid, regular wide-complex rhythm originating below the His bundle bifurcation, carrying high risk of hemodynamic collapse and ventricular fibrillation.",
    keyFindings: [
      "Three or more consecutive wide QRS complexes (≥120 ms; 164 ms shown) at a rate above 100 beats/min.",
      "Uniform (monomorphic) beat-to-beat morphology suggestive of a single reentrant scar focus.",
      "Secondary ST–T wave changes discordant to the main QRS vector.",
    ],
    interpretationSteps: [
      "Measure QRS width immediately; anything ≥120 ms at a fast rate warrants treating as ventricular tachycardia until proven otherwise.",
      "Assess regularity and beat-to-beat morphological consistency (monomorphic vs. polymorphic).",
      "Inspect a full 12-lead ECG for AV dissociation, capture beats, or fusion beats.",
      "Always evaluate hemodynamic stability first in any clinical setting.",
    ],
    clinicalContext:
      "Most commonly associated with structural heart disease and prior myocardial infarction scar. Requires immediate recognition during cardiac care monitoring and cath lab procedures.",
    attribution: "Schematic illustration authored by The Cardiac Journal (synthetic educational tracing; no patient data).",
    lastReviewed: "December 2026",
  },
  {
    slug: "left-bundle-branch-block",
    title: "Left bundle branch block (LBBB)",
    category: "Conduction blocks",
    rhythmType: "Regular",
    difficulty: "Advanced",
    waveformId: "lbbb",
    leadShown: "Lead V6 schematic (25 mm/s, 10 mm/mV)",
    rate: "70 beats/min",
    regularity: "Regular",
    pWave: "Normal sinus P waves before every QRS",
    prInterval: "168 ms",
    qrsDuration: "144 ms (3.6 small boxes)",
    qtcInterval: "448 ms",
    summary:
      "Complete conduction block in the left bundle branch causing delayed, sequential right-to-left ventricular depolarization and wide, notched lateral R waves.",
    keyFindings: [
      "QRS duration ≥120 ms (144 ms in this schematic).",
      "Broad, notched, or slurred monophasic R wave in lateral leads (I, aVL, V5, V6) with absent septal Q waves.",
      "Appropriate discordance: ST segment and T wave deflect opposite to the main QRS vector.",
    ],
    interpretationSteps: [
      "Verify sinus origin and regular AV conduction.",
      "Measure QRS duration to confirm complete bundle branch block (≥120 ms).",
      "Inspect lateral leads (V5–V6, I, aVL) for broad notched R waves and lead V1 for a dominant deep S wave (rS or QS).",
      "Check for discordant ST–T wave orientation; concordant ST changes raise concern for acute ischemia (Sgarbossa criteria).",
    ],
    clinicalContext:
      "New-onset LBBB may indicate underlying hypertensive heart disease, cardiomyopathy, aortic stenosis, or acute coronary ischemia. It complicates standard ECG interpretation of STEMI.",
    attribution: "Schematic illustration authored by The Cardiac Journal (synthetic educational tracing; no patient data).",
    lastReviewed: "December 2026",
  },
];

export const ECG_CATEGORIES = [
  "All",
  "Sinus rhythms",
  "Arrhythmias",
  "Conduction blocks",
  "Ischemia & infarction",
] as const;
