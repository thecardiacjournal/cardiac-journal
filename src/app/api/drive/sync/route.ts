import { createHash, timingSafeEqual } from "node:crypto";
import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { getEcgAnswers, getEchoAnswers } from "@/lib/case-answers";
import { getDriveApiKey } from "@/lib/drive";
import { getPublicEchoQuizzes } from "@/lib/echo-quiz-service";
import {
  createGlobalCooldown,
  createSingleflightCache,
  createTieredRateLimiter,
  getClientIp,
  rateLimitHeaders,
} from "@/lib/rate-limit";
import {
  getQuizSheetSource,
  getSheetsApiKey,
  getVideosSheetSource,
} from "@/lib/sheets";

const syncPostLimiter = createTieredRateLimiter({
  burst: { limit: 3, windowMs: 10_000 },
  sustained: { limit: 5, windowMs: 60_000 },
  global: { limit: 20, windowMs: 60_000 },
});
const syncGetLimiter = createTieredRateLimiter({
  burst: { limit: 4, windowMs: 10_000 },
  sustained: { limit: 12, windowMs: 60_000 },
  global: { limit: 1_000, windowMs: 60_000 },
});
const syncTagCooldown = createGlobalCooldown(10_000);

const statusCache = createSingleflightCache<Record<string, unknown>>({
  ttlMs: 60_000,
  maxEntries: 1,
});

function verifySecret(provided: string | undefined, expected: string): boolean {
  if (!provided) return false;
  const a = createHash("sha256").update(provided).digest();
  const b = createHash("sha256").update(expected).digest();
  return timingSafeEqual(a, b);
}

/**
 * On-demand cache invalidation endpoint for Google Drive & Google Sheets content.
 * Call after uploading new files or adding rows if you want them live immediately
 * instead of waiting for the automatic revalidation window.
 *
 * Example:
 *   POST /api/drive/sync
 *   Header: x-sync-secret: <DRIVE_REVALIDATE_SECRET>
 *   Optional JSON body: { "folderId": "<specific-folder-id>" }
 */
export async function POST(request: Request) {
  const rl = syncPostLimiter.check(getClientIp(request));
  if (!rl.allowed) {
    return NextResponse.json(
      { ok: false, message: "Too many sync requests. Please slow down." },
      { status: 429, headers: rateLimitHeaders(rl) }
    );
  }

  const configuredSecret = process.env.DRIVE_REVALIDATE_SECRET?.trim();
  const providedSecret =
    request.headers.get("x-sync-secret")?.trim() ??
    new URL(request.url).searchParams.get("secret")?.trim();

  if (!configuredSecret) {
    return NextResponse.json(
      { ok: false, message: "DRIVE_REVALIDATE_SECRET is not configured." },
      { status: 503, headers: rateLimitHeaders(rl) }
    );
  }

  if (!verifySecret(providedSecret, configuredSecret)) {
    return NextResponse.json(
      { ok: false, message: "Unauthorized." },
      { status: 401, headers: rateLimitHeaders(rl) }
    );
  }

  let folderId: string | undefined;
  try {
    const body = (await request.json()) as { folderId?: string };
    if (body.folderId && typeof body.folderId === "string") {
      folderId = body.folderId.trim();
    }
  } catch {
    // Empty body is fine — revalidate all Drive and Sheets content.
  }

  const tag = folderId ? `drive-folder-${folderId}` : "drive-content";
  const cooldown = syncTagCooldown.tryAcquire(tag);
  if (!cooldown.allowed) {
    return NextResponse.json(
      {
        ok: true,
        revalidatedTag: tag,
        coalesced: true,
        retryAfterSec: cooldown.retryAfterSec,
      },
      { headers: rateLimitHeaders(rl) }
    );
  }

  revalidateTag(tag, "max");
  statusCache.clear();

  return NextResponse.json(
    {
      ok: true,
      revalidatedTag: tag,
      timestamp: new Date().toISOString(),
    },
    { headers: rateLimitHeaders(rl) }
  );
}

export async function GET(request: Request) {
  const rl = syncGetLimiter.check(getClientIp(request));
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many status requests. Please wait a moment." },
      { status: 429, headers: rateLimitHeaders(rl) }
    );
  }

  const payload = await statusCache.getOrLoad("status", async () => {
    const [ecg, echo, echoQuiz] = await Promise.all([
      getEcgAnswers(),
      getEchoAnswers(),
      getPublicEchoQuizzes(),
    ]);

    return {
      status: "ready",
      configured: Boolean(getDriveApiKey()),
      sheetsApiConfigured: Boolean(getSheetsApiKey()),
      quizSheetConfigured: Boolean(getQuizSheetSource()),
      videosSheetConfigured: Boolean(getVideosSheetSource()),
      ecgSheetFound: ecg.found,
      ecgAnswerCount: ecg.records.length,
      echoSheetFound: echo.found,
      echoAnswerCount: echo.records.length,
      echoQuizSheetFound: echoQuiz.configured && !echoQuiz.error,
      echoQuizPublishedCount: echoQuiz.totalPublished,
      syncSecretConfigured: Boolean(process.env.DRIVE_REVALIDATE_SECRET?.trim()),
    };
  });

  return NextResponse.json(payload, {
    headers: {
      // Edge CDN absorbs repeated health checks without touching Google APIs.
      "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300",
    },
  });
}
