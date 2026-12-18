import { NextResponse } from "next/server";
import { getDriveApiKey, getDriveFolderContents } from "@/lib/drive";
import { SUBJECT_DRIVE_FOLDERS } from "@/lib/drive-config";
import { searchStudyLibrary } from "@/lib/study-search";

interface ChatSource {
  title: string;
  category: string;
  href: string;
  external?: boolean;
}

async function searchDriveFilesIfConfigured(
  query: string
): Promise<ChatSource[]> {
  if (!getDriveApiKey()) return [];
  const terms = query
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((t) => t.length >= 3);
  if (terms.length === 0) return [];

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
      if (terms.some((term) => hay.includes(term))) {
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
 * 100% free study assistant endpoint — ZERO paid API keys or Gemini keys required.
 * Searches live Google Drive files (when GOOGLE_DRIVE_API_KEY is configured),
 * subject directories, ECG strips, Echo views, and Animation Lab modules.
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

  const hits = searchStudyLibrary(rawMessage, 4);
  const driveSources = await searchDriveFilesIfConfigured(rawMessage);

  const sources: ChatSource[] = [
    ...hits.map((h) => ({
      title: h.title,
      category: h.category,
      href: h.href,
      external: false,
    })),
    ...driveSources,
  ];

  if (hits.length === 0 && driveSources.length === 0) {
    return NextResponse.json({
      answer:
        "I did not find a direct match for that phrase in the journal library or uploaded Google Drive files yet. Try asking about a subject name, uploaded file title, ECG rhythm, Echo view, or browse the subject libraries below.",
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
          title: "Randomized Mock Tests",
          category: "Practice",
          href: "/ai-mock-tests",
        },
      ],
    });
  }

  const summaryLines = hits.slice(0, 2).map((h) => `• ${h.title}: ${h.snippet}`);
  return NextResponse.json({
    answer:
      summaryLines.length > 0
        ? `Here is what I found in The Cardiac Journal:\n\n${summaryLines.join("\n\n")}`
        : "I found matching study files uploaded in Google Drive. Use the links below to open them directly.",
    mode: "library",
    sources,
  });
}
