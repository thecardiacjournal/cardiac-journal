import { NextResponse } from "next/server";
import { getEchoQuizAnswer } from "@/lib/echo-quiz-service";
import { createRateLimiter, getClientIp } from "@/lib/rate-limit";

const answerLimiter = createRateLimiter({ limit: 60, windowMs: 60_000 });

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
          "Retry-After": String(rl.retryAfterSec),
        },
      }
    );
  }

  let quizId = "";
  try {
    const body = (await request.json()) as { quizId?: unknown };
    quizId = typeof body.quizId === "string" ? body.quizId.trim() : "";
  } catch {
    return NextResponse.json(
      { error: "Invalid request payload." },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  if (!quizId || quizId.length > 64) {
    return NextResponse.json(
      { error: "Missing or invalid quizId." },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  const result = await getEchoQuizAnswer(quizId);
  if (!result.found) {
    return NextResponse.json(
      { found: false, quizId, answer: "" },
      { status: 404, headers: { "Cache-Control": "no-store" } }
    );
  }

  return NextResponse.json(result, {
    headers: { "Cache-Control": "no-store" },
  });
}
