import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { getPublicEchoQuizzes } from "@/lib/echo-quiz-service";
import { createRateLimiter, getClientIp } from "@/lib/rate-limit";

const listLimiter = createRateLimiter({ limit: 40, windowMs: 60_000 });
const refreshLimiter = createRateLimiter({ limit: 6, windowMs: 60_000 });

/**
 * Returns ONLY Published, answer-free Echo Diagnosis Quizzes from `Echo_Library` (`Sheet1`).
 * Never exposes API keys, spreadsheet IDs, Draft rows, or answers.
 * Pass `?refresh=1` to politely refresh cached quizzes (rate-limited).
 */
export async function GET(request: Request) {
  const ip = getClientIp(request);
  const rl = listLimiter.check(ip);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many requests. Please wait a moment and try again." },
      { status: 429, headers: { "Retry-After": String(rl.retryAfterSec) } }
    );
  }

  const wantsRefresh = new URL(request.url).searchParams.get("refresh") === "1";
  if (wantsRefresh) {
    const rrl = refreshLimiter.check(ip);
    if (rrl.allowed) {
      revalidateTag("echo-quiz", "max");
    }
  }

  const result = await getPublicEchoQuizzes();

  return NextResponse.json(result, {
    status: result.error ? 502 : 200,
    headers: {
      "Cache-Control": wantsRefresh
        ? "no-store"
        : "public, s-maxage=60, stale-while-revalidate=300",
    },
  });
}
