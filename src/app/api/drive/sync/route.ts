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
  isValidDriveId,
  rateLimitHeaders,
  readJsonBody,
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
  // Header-only auth (never accept secrets in URL query strings, which get logged).
  const authHeader = request.headers.get("authorization")?.trim();
  const bearerSecret = authHeader?.toLowerCase().startsWith("bearer ")
    ? authHeader.slice(7).trim()
    : undefined;
  const providedSecret =
    request.headers.get("x-sync-secret")?.trim() || bearerSecret;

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
  const contentLength = Number(request.headers.get("content-length") ?? "0");
  if (request.body && (!Number.isFinite(contentLength) || contentLength > 0)) {
    const parsed = await readJsonBody<{ folderId?: unknown }>(request, 4_096);
    if (!parsed.ok) {
      if (parsed.status === 413) {
        return NextResponse.json(
          { ok: false, message: parsed.error },
          { status: 413, headers: rateLimitHeaders(rl) }
        );
      }
      // Empty/non-JSON body falls back to full content revalidation.
    } else if (typeof parsed.data.folderId === "string" && parsed.data.folderId.trim()) {
      const candidate = parsed.data.folderId.trim();
      if (!isValidDriveId(candidate)) {
        return NextResponse.json(
          { ok: false, message: "Invalid folderId format." },
          { status: 400, headers: rateLimitHeaders(rl) }
        );
      }
      folderId = candidate;
    }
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

  const configuredSecret = process.env.DRIVE_REVALIDATE_SECRET?.trim();
  const authHeader = request.headers.get("authorization")?.trim();
  const bearerSecret = authHeader?.toLowerCase().startsWith("bearer ")
    ? authHeader.slice(7).trim()
    : undefined;
  const providedSecret =
    request.headers.get("x-sync-secret")?.trim() || bearerSecret;

  const isAuthorized = Boolean(
    configuredSecret && verifySecret(providedSecret, configuredSecret)
  );

  // Public health checks never leak internal configuration flags or record counts.
  if (!isAuthorized) {
    return NextResponse.json(
      { status: "ready" },
      {
        headers: {
          "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300",
        },
      }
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
      syncSecretConfigured: true,
    };
  });

  return NextResponse.json(payload, {
    headers: {
      "Cache-Control": "no-store",
      ...rateLimitHeaders(rl),
    },
  });
}
