import { NextResponse } from "next/server";
import { getEcgAnswers, getEchoAnswers } from "@/lib/case-answers";
import { getDriveApiKey, getDriveFolderContents } from "@/lib/drive";
import { SUBJECT_DRIVE_FOLDERS } from "@/lib/drive-config";
import { getQuestionBank } from "@/lib/sheet-quiz";
import { searchStudyLibrary } from "@/lib/study-search";
import { getYouTubeVideos } from "@/lib/youtube";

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
  "explain", "difference", "between", "answer", "question", "case", "notes",
]);

function extractTerms(query: string): { lowerQuery: string; terms: string[] } {
  const lowerQuery = query.toLowerCase().trim();
  const terms = lowerQuery
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((t) => (t.length >= 2 || /^\d+$/.test(t)) && !STOP_WORDS.has(t));
  return { lowerQuery, terms };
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

  if (lowerQuery.length >= 4) {
    if (title.includes(lowerQuery)) score += 10;
    else if (body.includes(lowerQuery)) score += 6;
  }

  for (const term of terms) {
    if (title.includes(term)) score += 4;
    if (body.includes(term)) score += 1.5;
  }

  return score;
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

  // 1. Question Bank (prioritize live sheet questions when connected)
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
          `Answer: ${answerText}`,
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

  // 2. ECG Case Interpretations ("the cardiac journal ecg manager")
  if (ecgRes.status === "fulfilled" && ecgRes.value.found) {
    for (const rec of ecgRes.value.records) {
      const detailText = rec.details.map((d) => `${d.label}: ${d.value}`).join(" · ");
      const titleText = `${rec.caseLabel} ${rec.answer} ${rec.category}`;
      const bodyText = `${rec.matchKeys.join(" ")} ${rec.question} ${rec.explanation} ${detailText}`;
      const score = scoreMatch(lowerQuery, terms, titleText, bodyText);
      if (score >= 4) {
        const parts = [
          rec.answer ? `Interpretation: ${rec.answer}` : "",
          detailText,
          rec.explanation,
        ].filter(Boolean);

        ranked.push({
          score: score + 2,
          title: rec.caseLabel || rec.answer || "ECG Case",
          category: "ECG Library",
          href: "/ecg-library",
          body: parts.join("\n"),
        });
      }
    }
  }

  // 3. Echo Case Database ("the cardiac journal - echo case database")
  if (echoRes.status === "fulfilled" && echoRes.value.found) {
    for (const rec of echoRes.value.records) {
      const detailText = rec.details.map((d) => `${d.label}: ${d.value}`).join(" · ");
      const optionsText = rec.options.map((o) => `${o.label}. ${o.text}`).join(" ");
      const titleText = `${rec.caseLabel} ${rec.category} ${rec.answer}`;
      const bodyText = `${rec.matchKeys.join(" ")} ${rec.question} ${optionsText} ${rec.explanation} ${detailText}`;
      const score = scoreMatch(lowerQuery, terms, titleText, bodyText);
      if (score >= 4) {
        const parts = [
          rec.question ? `Q: ${rec.question}` : "",
          rec.answer ? `Answer: ${rec.answer}` : "",
          detailText,
          rec.explanation,
        ].filter(Boolean);

        ranked.push({
          score: score + 2,
          title: rec.caseLabel || rec.answer || "Echo Case",
          category: "Echo Library",
          href: "/echo-library",
          body: parts.join("\n"),
        });
      }
    }
  }

  // 4. Video Library (when added)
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
 * 100% free study assistant endpoint — zero paid AI keys required.
 * Answers directly from connected Google Sheets (Questions bank, ECG Manager,
 * Echo Case Database, Videos), subject library directories, and Drive files.
 */
export async function POST(request: Request) {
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

  const { lowerQuery, terms } = extractTerms(rawMessage);
  const [sheetHits, driveSources] = await Promise.all([
    searchAllSheets(lowerQuery, terms),
    searchDriveFilesIfConfigured(terms),
  ]);
  const libraryHits = searchStudyLibrary(rawMessage, 3);

  const sources: ChatSource[] = [];
  const seenHref = new Set<string>();
  const addSource = (src: ChatSource) => {
    const key = `${src.href}::${src.title}`;
    if (seenHref.has(key)) return;
    seenHref.add(key);
    sources.push(src);
  };

  sheetHits.forEach((h) =>
    addSource({ title: h.title, category: h.category, href: h.href, external: h.external })
  );
  libraryHits.forEach((h) =>
    addSource({ title: h.title, category: h.category, href: h.href, external: false })
  );
  driveSources.forEach(addSource);

  if (sheetHits.length === 0 && libraryHits.length === 0 && driveSources.length === 0) {
    return NextResponse.json({
      answer:
        "I did not find a direct match for that question yet. Try searching for a specific topic, ECG rhythm, Echo view, or subject name below.",
      mode: "library",
      sources: [
        {
          title: "Cardiology Notes",
          category: "Study Library",
          href: "/cardiology-notes",
        },
        {
          title: "ECG Library",
          category: "Diagnostics",
          href: "/ecg-library",
        },
        {
          title: "Echo Library",
          category: "Cardiac Imaging",
          href: "/echo-library",
        },
        {
          title: "AI Mock Tests",
          category: "Practice",
          href: "/ai-mock-tests",
        },
      ],
    });
  }

  const answerBlocks: string[] = [];
  for (const hit of sheetHits.slice(0, 2)) {
    answerBlocks.push(`• ${hit.title} (${hit.category})\n${hit.body}`);
  }
  if (answerBlocks.length < 2) {
    for (const hit of libraryHits.slice(0, 2 - answerBlocks.length)) {
      answerBlocks.push(`• ${hit.title}: ${hit.snippet}`);
    }
  }

  return NextResponse.json({
    answer:
      answerBlocks.length > 0
        ? `Here is what I found in The Cardiac Journal:\n\n${answerBlocks.join("\n\n")}`
        : "I found matching study resources in the library. Use the links below to open them directly.",
    mode: "library",
    sources: sources.slice(0, 6),
  });
}
