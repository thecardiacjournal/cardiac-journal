import { NextResponse } from "next/server";
import { getEchoQuizAnswer } from "@/lib/echo-quiz-service";
import {
  createSingleflightCache,
  createTieredRateLimiter,
  getClientIp,
  rateLimitHeaders,
  readJsonBody,
} from "@/lib/rate-limit";

const answerLimiter = createTieredRateLimiter({
  burst: { limit: 15, windowMs: 10_000 },
  sustained: { limit: 60, windowMs: 60_000 },
  global: { limit: 10_000, windowMs: 60_000 },
});

// Coalesces concurrent reveals of the same quizId into one lookup + 60s L1 cache.
const answerCache = createSingleflightCache<
  Awaited<ReturnType<typeof getEchoQuizAnswer>>
>({
  ttlMs: 60_000,
  maxEntries: 500,
  shouldCache: (v) =>
    Boolean(v && typeof v === "object" && (v as { found?: boolean }).found),
});

/**
 * Server-only diagnosis reveal endpoint for Echo Library.
 * Answers stay strictly hidden until the student clicks "Reveal Answer".
 */
export async function POST(request: Request) {
  const rl = answerLimiter.check(getClientIp(request));
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many requests. Please wait a moment and try again." },
      {
        status: 429,
        headers: {
          "Cache-Control": "no-store",
          ...rateLimitHeaders(rl),
        },
      }
    );
  }

  const parsed = await readJsonBody<{ quizId?: unknown }>(request, 4_096);
  if (!parsed.ok) {
    return NextResponse.json(
      { error: parsed.error },
      {
        status: parsed.status,
        headers: { "Cache-Control": "no-store", ...rateLimitHeaders(rl) },
      }
    );
  }
  const quizId =
    typeof parsed.data.quizId === "string" ? parsed.data.quizId.trim() : "";

  if (!quizId || quizId.length > 64) {
    return NextResponse.json(
      { error: "Missing or invalid quizId." },
      {
        status: 400,
        headers: { "Cache-Control": "no-store", ...rateLimitHeaders(rl) },
      }
    );
  }

  const result = await answerCache.getOrLoad(quizId.toLowerCase(), () =>
    getEchoQuizAnswer(quizId)
  );
  if (!result.found) {
    return NextResponse.json(
      { found: false, quizId, answer: "" },
      {
        status: 404,
        headers: { "Cache-Control": "no-store", ...rateLimitHeaders(rl) },
      }
    );
  }

  return NextResponse.json(result, {
    headers: { "Cache-Control": "no-store", ...rateLimitHeaders(rl) },
  });
}
