import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { getEcgAnswers, getEchoAnswers } from "@/lib/case-answers";
import { getDriveApiKey } from "@/lib/drive";
import { getPublicEchoQuizzes } from "@/lib/echo-quiz-service";
import {
  getQuizSheetSource,
  getSheetsApiKey,
  getVideosSheetSource,
} from "@/lib/sheets";

/**
 * On-demand cache invalidation endpoint for Google Drive & Google Sheets content.
 * Call after uploading new files or adding rows if you want them live immediately
 * instead of waiting for the automatic 1-minute revalidation.
 *
 * Example:
 *   POST /api/drive/sync
 *   Header: x-sync-secret: <DRIVE_REVALIDATE_SECRET>
 *   Optional JSON body: { "folderId": "<specific-folder-id>" }
 */
export async function POST(request: Request) {
  const configuredSecret = process.env.DRIVE_REVALIDATE_SECRET?.trim();
  const providedSecret =
    request.headers.get("x-sync-secret")?.trim() ??
    new URL(request.url).searchParams.get("secret")?.trim();

  if (!configuredSecret) {
    return NextResponse.json(
      { ok: false, message: "DRIVE_REVALIDATE_SECRET is not configured." },
      { status: 503 }
    );
  }

  if (providedSecret !== configuredSecret) {
    return NextResponse.json(
      { ok: false, message: "Unauthorized." },
      { status: 401 }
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
  revalidateTag(tag, "max");

  return NextResponse.json({
    ok: true,
    revalidatedTag: tag,
    timestamp: new Date().toISOString(),
  });
}

export async function GET() {
  const [ecg, echo, echoQuiz] = await Promise.all([
    getEcgAnswers(),
    getEchoAnswers(),
    getPublicEchoQuizzes(),
  ]);

  return NextResponse.json({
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
  });
}
