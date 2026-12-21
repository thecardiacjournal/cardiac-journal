import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { getPublicEchoQuizzes } from "@/lib/echo-quiz-service";
import {
  createGlobalCooldown,
  createTieredRateLimiter,
  getClientIp,
  rateLimitHeaders,
} from "@/lib/rate-limit";

const listLimiter = createTieredRateLimiter({
  burst: { limit: 12, windowMs: 10_000 },
  sustained: { limit: 40, windowMs: 60_000 },
  global: { limit: 5_000, windowMs: 60_000 },
});
const refreshLimiter = createTieredRateLimiter({
  sustained: { limit: 4, windowMs: 60_000 },
});
// Prevents distributed `?refresh=1` floods from stampeding Google Sheets API.
const globalRefreshCooldown = createGlobalCooldown(60_000);

/**
 * Returns ONLY Published, answer-free Echo Diagnosis Quizzes from `Echo_Library` (`Sheet1`).
 * Never exposes API keys, spreadsheet IDs, Draft rows, or answers.
 * Pass `?refresh=1` to politely refresh cached quizzes (per-IP + global 60s cooldown).
 */
export async function GET(request: Request) {
  const ip = getClientIp(request);
  const rl = listLimiter.check(ip);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many requests. Please wait a moment and try again." },
      { status: 429, headers: rateLimitHeaders(rl) }
    );
  }

  const wantsRefresh = new URL(request.url).searchParams.get("refresh") === "1";
  let refreshed = false;
  if (wantsRefresh) {
    const rrl = refreshLimiter.check(ip);
    if (rrl.allowed && globalRefreshCooldown.tryAcquire("echo-quiz").allowed) {
      revalidateTag("echo-quiz", "max");
      refreshed = true;
    }
  }

  const result = await getPublicEchoQuizzes();

  return NextResponse.json(result, {
    status: result.error ? 502 : 200,
    headers: refreshed
      ? { "Cache-Control": "no-store", ...rateLimitHeaders(rl) }
      : {
          // Edge CDN serves 100k+ concurrent reads without touching serverless or Google Sheets.
          "Cache-Control": "public, s-maxage=120, stale-while-revalidate=600",
        },
  });
}
