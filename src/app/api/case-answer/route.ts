import { NextResponse } from "next/server";
import { getEcgAnswers, getEchoAnswers } from "@/lib/case-answers";
import {
  matchCaseAnswer,
  type RevealedCaseAnswer,
} from "@/lib/case-answer-types";
import {
  createSingleflightCache,
  createTieredRateLimiter,
  getClientIp,
  rateLimitHeaders,
  readJsonBody,
} from "@/lib/rate-limit";

const answerLimiter = createTieredRateLimiter({
  burst: { limit: 15, windowMs: 10_000 },
  sustained: { limit: 45, windowMs: 60_000 },
  global: { limit: 10_000, windowMs: 60_000 },
});

type CaseDb = Awaited<ReturnType<typeof getEcgAnswers>>;

// Coalesces concurrent Sheets answer-bank reads per library kind (60s L1 cache).
const caseDbCache = createSingleflightCache<CaseDb>({
  ttlMs: 60_000,
  maxEntries: 4,
  shouldCache: (v) =>
    Boolean(v && typeof v === "object" && (v as CaseDb).found),
});

interface CaseLookupInput {
  fileId: string;
  fileName: string;
  displayName: string;
  selectedOptionIndex?: number;
}

function buildRevealed(
  item: CaseLookupInput,
  records: CaseDb["records"]
): RevealedCaseAnswer {
  const matched = matchCaseAnswer(
    {
      id: item.fileId,
      name: item.fileName,
      displayName: item.displayName,
    },
    records
  );

  if (
    !matched ||
    (!matched.answer && !matched.explanation && matched.details.length === 0)
  ) {
    return {
      found: false,
      answer: "",
      correctOptionIndex: null,
      explanation: "",
      details: [],
      isCorrect: null,
    };
  }

  const hasSelection =
    typeof item.selectedOptionIndex === "number" &&
    matched.correctOptionIndex !== null;

  return {
    found: true,
    answer: matched.answer,
    correctOptionIndex: matched.correctOptionIndex,
    explanation: matched.explanation,
    details: matched.details,
    isCorrect: hasSelection
      ? item.selectedOptionIndex === matched.correctOptionIndex
      : null,
  };
}

/**
 * Server-only answer endpoint for ECG & Echo libraries.
 * Students never receive spreadsheet IDs, links, or preloaded answers in page HTML.
 * Answers are read on the server via Google Sheets API and returned strictly here
 * only when "View answer" is pressed.
 */
export async function POST(request: Request) {
  const rl = answerLimiter.check(getClientIp(request));
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many answer requests. Please wait a moment and try again." },
      {
        status: 429,
        headers: {
          "Cache-Control": "no-store",
          ...rateLimitHeaders(rl),
        },
      }
    );
  }

  const parsed = await readJsonBody<{
    kind?: unknown;
    fileId?: unknown;
    fileName?: unknown;
    displayName?: unknown;
    selectedOptionIndex?: unknown;
    items?: unknown;
  }>(request, 65_536);
  if (!parsed.ok) {
    return NextResponse.json(
      { error: parsed.error },
      {
        status: parsed.status,
        headers: { "Cache-Control": "no-store", ...rateLimitHeaders(rl) },
      }
    );
  }
  const body = parsed.data;

  const kind = body.kind;
  if (kind !== "ecg" && kind !== "echo") {
    return NextResponse.json(
      { error: "Invalid library kind." },
      {
        status: 400,
        headers: { "Cache-Control": "no-store", ...rateLimitHeaders(rl) },
      }
    );
  }

  const db = await caseDbCache.getOrLoad(kind, () =>
    kind === "ecg" ? getEcgAnswers() : getEchoAnswers()
  );

  // Batch lookup (used by "Show all answers" button)
  if (Array.isArray(body.items)) {
    const safeItems = body.items
      .filter(
        (it): it is CaseLookupInput =>
          Boolean(it) &&
          typeof it === "object" &&
          typeof (it as CaseLookupInput).fileId === "string" &&
          typeof (it as CaseLookupInput).fileName === "string" &&
          typeof (it as CaseLookupInput).displayName === "string" &&
          (it as CaseLookupInput).fileId.length <= 200 &&
          (it as CaseLookupInput).fileName.length <= 200 &&
          (it as CaseLookupInput).displayName.length <= 200
      )
      .slice(0, 60);

    const answers: Record<string, RevealedCaseAnswer> = {};
    for (const item of safeItems) {
      answers[item.fileId] = buildRevealed(item, db.records);
    }

    return NextResponse.json(
      { answers },
      { headers: { "Cache-Control": "no-store", ...rateLimitHeaders(rl) } }
    );
  }

  // Single case lookup (used by "View answer" button below a card)
  if (
    typeof body.fileId !== "string" ||
    typeof body.fileName !== "string" ||
    typeof body.displayName !== "string" ||
    body.fileId.length > 200 ||
    body.fileName.length > 200 ||
    body.displayName.length > 200
  ) {
    return NextResponse.json(
      { error: "Missing or invalid case identifiers." },
      {
        status: 400,
        headers: { "Cache-Control": "no-store", ...rateLimitHeaders(rl) },
      }
    );
  }

  const safeOptionIndex =
    typeof body.selectedOptionIndex === "number" &&
    Number.isInteger(body.selectedOptionIndex) &&
    body.selectedOptionIndex >= 0 &&
    body.selectedOptionIndex <= 20
      ? body.selectedOptionIndex
      : undefined;

  const result = buildRevealed(
    {
      fileId: body.fileId,
      fileName: body.fileName,
      displayName: body.displayName,
      selectedOptionIndex: safeOptionIndex,
    },
    db.records
  );

  return NextResponse.json(result, {
    headers: { "Cache-Control": "no-store", ...rateLimitHeaders(rl) },
  });
}
