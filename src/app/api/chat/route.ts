import { NextResponse } from "next/server";
import { getEcgAnswers, getEchoAnswers } from "@/lib/case-answers";
import { getDriveApiKey, getDriveFolderContents } from "@/lib/drive";
import { SUBJECT_DRIVE_FOLDERS } from "@/lib/drive-config";
import { ECG_LAB_PATTERNS } from "@/lib/ecg-lab-data";
import { createRateLimiter, getClientIp } from "@/lib/rate-limit";
import { getQuestionBank } from "@/lib/sheet-quiz";
import { searchStudyLibrary } from "@/lib/study-search";
import { getYouTubeVideos } from "@/lib/youtube";

const chatLimiter = createRateLimiter({ limit: 25, windowMs: 60_000 });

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
  "the", "and", "for", "with", "what", "how", "why", "when", "where", "who",
  "are", "is", "was", "were", "can", "you", "your", "tell", "about", "find",
  "show", "give", "me", "from", "this", "that", "have", "does", "into", "please",
  "explain", "answer", "question", "case", "notes", "criteria", "pattern", "mean",
  "means", "normal", "value", "values", "range", "ranges",
]);

const SYNONYMS: Record<string, string[]> = {
  af: ["afib", "atrial", "fibrillation"],
  afib: ["atrial", "fibrillation"],
  afl: ["flutter", "atrial"],
  mi: ["stemi", "nstemi", "infarction", "ischemia"],
  chb: ["third", "complete", "avb", "block"],
  avb: ["av", "block"],
  vf: ["vfib", "ventricular", "fibrillation"],
  vt: ["ventricular", "tachycardia"],
  tdp: ["torsades"],
  ef: ["ejection", "fraction"],
  co: ["cardiac", "output"],
  hr: ["heart", "rate"],
  ecg: ["electrocardiogram"],
  ekg: ["ecg", "electrocardiogram"],
  echo: ["echocardiography", "echocardiogram"],
  "k+": ["hyperkalemia", "hypokalemia", "potassium"],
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
  qtc: ["qt", "long-qt", "prolonged"],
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
    title: "Normal ECG Intervals",
    keywords: ["pr", "qrs", "qt", "qtc", "interval", "intervals", "boxes", "calibration"],
    category: "Bedside Reference",
    href: "/ecg-lab",
    body: [
      "**Heart rate:** 60–100 bpm (resting adult)",
      "**P wave:** < 120 ms (< 3 small boxes), < 2.5 mm tall in Lead II",
      "**PR interval:** 120–200 ms (3–5 small boxes)",
      "**QRS duration:** 80–110 ms (narrow < 120 ms)",
      "**QTc (Bazett):** Men < 450 ms · Women < 460 ms (high Torsades risk > 500 ms)",
      "**Standard calibration:** 25 mm/s (1 small box = 40 ms) · 10 mm = 1 mV",
    ].join("\n"),
  },
  {
    title: "Normal Echocardiography & Hemodynamics",
    keywords: ["ef", "ejection", "fraction", "cardiac", "output", "stroke", "volume", "map", "pressure", "pressures"],
    category: "Bedside Reference",
    href: "/#bedside-tools",
    body: [
      "**LV Ejection Fraction (LVEF):** 52–72% (men) · 54–74% (women)",
      "**Stroke Volume (SV):** 60–100 mL/beat",
      "**Cardiac Output (CO = HR × SV):** 4.0–8.0 L/min",
      "**Mean Arterial Pressure (MAP):** (SBP + 2×DBP) / 3 · Normal 70–105 mmHg",
      "**RA pressure:** 2–6 mmHg · **RV:** 15–30 / 2–6 mmHg · **PA:** 15–30 / 8–15 mmHg · **LV:** 90–140 / 5–12 mmHg",
    ].join("\n"),
  },
  {
    title: "LBBB vs RBBB (WiLLiaM · MaRRoW)",
    keywords: ["lbbb", "rbbb", "william", "marrow", "bundle", "difference", "vs"],
    category: "ECG Lab",
    href: "/ecg-lab",
    body: [
      "**LBBB — WiLLiaM:** **W** (deep QS/S) in V1, **M** (broad notched R) in V6 · QRS ≥ 120 ms · Discordant ST–T.",
      "**RBBB — MaRRoW:** **M** (*rsR'* bunny ears) in V1, **W** (wide slurred S) in V6 · QRS ≥ 120 ms · ST–T inverted in V1–V3.",
      "**Tip:** Compare both live side-by-side in **ECG Lab** using 50 mm/s sweep speed!",
    ].join("\n"),
  },
  {
    title: "LAE vs RAE (P Mitrale vs P Pulmonale)",
    keywords: ["lae", "rae", "mitrale", "pulmonale", "atrial", "enlargement", "p-wave", "difference", "vs"],
    category: "ECG Lab",
    href: "/ecg-lab",
    body: [
      "**LAE (P Mitrale):** Broad, notched **M-shaped P wave** ≥ 120 ms in Lead II · Negative terminal P in V1 (Morris index).",
      "**RAE (P Pulmonale):** Tall, **peaked/tented P wave** > 2.5 mm in II, III, aVF · Initial positive P ≥ 1.5 mm in V1.",
    ].join("\n"),
  },
  {
    title: "STEMI vs Acute Pericarditis",
    keywords: ["stemi", "pericarditis", "convex", "concave", "difference", "vs"],
    category: "ECG Lab",
    href: "/ecg-lab",
    body: [
      "**Acute STEMI:** Territorial (contiguous leads), **convex** ('tombstone') ST elevation, pathologic Q waves, reciprocal ST depression.",
      "**Acute Pericarditis:** Widespread/diffuse, **concave** ('smiling') ST elevation, **PR depression** (PR↑ in aVR), no Q waves.",
    ].join("\n"),
  },
  {
    title: "3D Cardiac Cycle & Conduction System",
    keywords: ["cardiac", "cycle", "wiggers", "valve", "valves", "s1", "s2", "lub", "dub", "conduction", "sa", "av", "purkinje", "animation"],
    category: "Animation Lab",
    href: "/animation-lab",
    body: [
      "**S1 ('lub'):** Closure of AV valves (mitral + tricuspid) at onset of ventricular systole.",
      "**S2 ('dub'):** Closure of semilunar valves (aortic + pulmonic) at onset of diastole.",
      "**Conduction order:** SA Node → Internodal/Bachmann's → AV Node (delay) → Bundle of His → Bundle Branches → Purkinje Fibers.",
      "Explore both **Module 01 (3D Cardiac Cycle)** and **Module 02 (Conduction System)** interactively in Animation Lab!",
    ].join("\n"),
  },
];

function isGreeting(raw: string): boolean {
  const cleaned = raw.toLowerCase().replace(/[^a-z\s]/g, "").trim();
  return /^(hi|hello|hey|hii|heya|yo|good morning|good afternoon|good evening|help|start|what can you do|who are you)$/.test(
    cleaned
  );
}

function extractTerms(query: string): { lowerQuery: string; terms: string[] } {
  const lowerQuery = query.toLowerCase().trim();
  const baseTerms = lowerQuery
    .replace(/[^a-z0-9+\s-]/g, " ")
    .split(/\s+/)
    .filter((t) => (t.length >= 2 || /^\d+$/.test(t)) && !STOP_WORDS.has(t));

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
 * Searches all 39 ECG Lab patterns, bedside reference guides, live question banks,
 * ECG/Echo case libraries, video lessons, and subject notes.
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

  if (isGreeting(rawMessage)) {
    return NextResponse.json({
      answer:
        "Hi! I'm **Pulsey**, your study buddy for The Cardiac Journal.\n\nTry asking me about:\n• Any of the **39 ECG patterns** (e.g., *LVH*, *RBBB vs LBBB*, *Wellens*, *Pericarditis*)\n• **Normal intervals & pressures** (PR, QRS, QTc, EF, MAP)\n• **3D Cardiac Cycle & Conduction System**\n• Subject notes, PYQs, Echo cases, or mock test questions",
      mode: "library",
      sources: [
        { title: "ECG Lab (39 Live Patterns)", category: "Simulator", href: "/ecg-lab" },
        { title: "Animation Lab", category: "3D & Conduction", href: "/animation-lab" },
        { title: "Cardiology Notes", category: "Study Library", href: "/cardiology-notes" },
        { title: "AI Mock Tests", category: "Practice", href: "/ai-mock-tests" },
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
      answer:
        "I didn't find an exact match for that yet. Try a short keyword like **LVH**, **AFib**, **LBBB vs RBBB**, **normal PR**, **pericarditis**, **Pharmacology**, or **Echo**.",
      mode: "library",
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
    sources: sources.slice(0, 5),
  });
}
