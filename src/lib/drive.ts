import { cacheLife, cacheTag } from "next/cache";
import {
  NOTE_TYPE_LABELS,
  type DriveFileItem,
  type DriveFileKind,
  type DriveFolderResult,
  type NoteType,
} from "./drive-types";

export type {
  DriveFileItem,
  DriveFileKind,
  DriveFolderResult,
  NoteType,
} from "./drive-types";
export { NOTE_TYPE_LABELS } from "./drive-types";

const DRIVE_API_BASE = "https://www.googleapis.com/drive/v3/files";
const FOLDER_MIME = "application/vnd.google-apps.folder";

interface RawDriveFile {
  id: string;
  name: string;
  mimeType: string;
  modifiedTime?: string;
  size?: string;
  webViewLink?: string;
}

export function getDriveApiKey(): string | null {
  const key =
    process.env.GOOGLE_DRIVE_API_KEY?.trim() ||
    process.env.drivelink?.trim();
  return key ? key : null;
}

function classifyMime(mimeType: string, name: string): {
  kind: DriveFileKind;
  label: string;
} {
  const lower = name.toLowerCase();
  if (mimeType === "application/pdf" || lower.endsWith(".pdf")) {
    return { kind: "pdf", label: "PDF" };
  }
  if (
    mimeType.includes("presentation") ||
    mimeType.includes("powerpoint") ||
    lower.endsWith(".ppt") ||
    lower.endsWith(".pptx")
  ) {
    return { kind: "slides", label: "PPT" };
  }
  if (
    mimeType.includes("document") ||
    mimeType.includes("msword") ||
    mimeType.includes("wordprocessingml") ||
    lower.endsWith(".doc") ||
    lower.endsWith(".docx")
  ) {
    return { kind: "doc", label: "DOC" };
  }
  if (
    mimeType.includes("spreadsheet") ||
    mimeType.includes("excel") ||
    lower.endsWith(".xls") ||
    lower.endsWith(".xlsx")
  ) {
    return { kind: "sheet", label: "SHEET" };
  }
  if (
    mimeType.startsWith("image/") ||
    /\.(jpe?g|png|webp|gif|svg)$/.test(lower)
  ) {
    return { kind: "image", label: "IMAGE" };
  }
  if (
    mimeType.startsWith("video/") ||
    /\.(mp4|mov|webm|m4v)$/.test(lower)
  ) {
    return { kind: "video", label: "VIDEO" };
  }
  return { kind: "other", label: "FILE" };
}

function classifyNoteType(
  folderPath: string,
  name: string,
  kind: DriveFileKind
): NoteType {
  const combined = `${folderPath} ${name}`.toLowerCase();

  // Exam preparation keywords first (most specific)
  if (
    combined.includes("most repeated") ||
    combined.includes("repeated important") ||
    combined.includes("repeated question") ||
    combined.includes("important question") ||
    combined.includes("imp question")
  ) {
    return "most-repeated";
  }
  if (
    combined.includes("pyq") ||
    combined.includes("previous year") ||
    combined.includes("old question") ||
    combined.includes("question paper") ||
    combined.includes("past paper") ||
    combined.includes("model paper")
  ) {
    return "pyqs";
  }

  // Subject notes formats
  if (
    combined.includes("handwritten") ||
    combined.includes("hand written") ||
    combined.includes("hand-written")
  ) {
    return "handwritten-notes";
  }
  if (combined.includes("typed")) {
    return "typed-notes";
  }
  if (
    kind === "slides" ||
    combined.includes("ppt") ||
    combined.includes("lecture") ||
    combined.includes("slide") ||
    combined.includes("presentation")
  ) {
    return "lecture-presentations";
  }

  // Clinical media libraries
  if (combined.includes("echo") && (kind === "image" || kind === "video")) {
    return "echo-media";
  }
  if (combined.includes("ecg") && kind === "image") {
    return "ecg-media";
  }

  return "other-notes";
}

function formatBytes(bytes: number | null): string {
  if (bytes === null || Number.isNaN(bytes) || bytes <= 0) return "—";
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(0)} KB`;
  const mb = kb / 1024;
  return `${mb.toFixed(1)} MB`;
}

function cleanDisplayName(name: string): string {
  return name.trim().replace(/\.(pdf|pptx?|docx?|xlsx?|jpe?g|png|webp|mp4|mov|webm)$/i, "");
}

function buildUrls(file: RawDriveFile) {
  const id = encodeURIComponent(file.id);
  const isGoogleNative = file.mimeType.startsWith("application/vnd.google-apps.");
  const downloadUrl = isGoogleNative
    ? file.webViewLink ?? `https://drive.google.com/file/d/${id}/view`
    : `https://drive.google.com/uc?export=download&id=${id}`;

  return {
    previewUrl: `https://drive.google.com/file/d/${id}/preview`,
    viewUrl: file.webViewLink ?? `https://drive.google.com/file/d/${id}/view`,
    downloadUrl,
    thumbnailUrl: `https://drive.google.com/thumbnail?id=${id}&sz=w640`,
  };
}

function naturalCompare(a: string, b: string): number {
  return a.localeCompare(b, undefined, { numeric: true, sensitivity: "base" });
}

async function fetchFolderChildren(
  folderId: string,
  apiKey: string
): Promise<RawDriveFile[]> {
  const all: RawDriveFile[] = [];
  let pageToken: string | undefined;

  const MAX_PAGES = 10;
  let pages = 0;
  do {
    pages += 1;
    const q = `'${folderId.replace(/'/g, "\\'")}' in parents and trashed = false`;
    const params = new URLSearchParams({
      q,
      pageSize: "100",
      fields: "nextPageToken,files(id,name,mimeType,modifiedTime,size,webViewLink)",
      key: apiKey,
      supportsAllDrives: "true",
      includeItemsFromAllDrives: "true",
    });
    if (pageToken) params.set("pageToken", pageToken);

    const res = await fetch(`${DRIVE_API_BASE}?${params.toString()}`, {
      signal: AbortSignal.timeout(8_000),
    });
    if (!res.ok) {
      throw new Error(`Google Drive API returned HTTP ${res.status}`);
    }

    const data = (await res.json()) as {
      files?: RawDriveFile[];
      nextPageToken?: string;
    };
    if (data.files) all.push(...data.files);
    pageToken = pages < MAX_PAGES ? data.nextPageToken : undefined;
  } while (pageToken);

  return all;
}

async function collectFilesRecursively(
  folderId: string,
  apiKey: string,
  folderLabel: string,
  depth: number,
  maxDepth: number
): Promise<DriveFileItem[]> {
  const children = await fetchFolderChildren(folderId, apiKey);
  const files: DriveFileItem[] = [];
  const subfolders: RawDriveFile[] = [];

  for (const child of children) {
    if (child.mimeType === FOLDER_MIME) {
      subfolders.push(child);
    } else {
      const { kind, label } = classifyMime(child.mimeType, child.name);
      const resolvedFolder = folderLabel || "General";
      const noteType = classifyNoteType(resolvedFolder, child.name, kind);
      const sizeBytes = child.size ? Number(child.size) : null;
      const urls = buildUrls(child);
      files.push({
        id: child.id,
        name: child.name.trim(),
        displayName: cleanDisplayName(child.name),
        mimeType: child.mimeType,
        kind,
        kindLabel: label,
        noteType,
        noteTypeLabel: NOTE_TYPE_LABELS[noteType],
        folderPath: resolvedFolder,
        sizeBytes,
        sizeLabel: formatBytes(sizeBytes),
        modifiedTime: child.modifiedTime ?? "",
        ...urls,
      });
    }
  }

  if (depth < maxDepth && subfolders.length > 0) {
    const nestedResults = await Promise.all(
      subfolders.map((sub) => {
        const subName = sub.name.trim();
        const nextLabel = folderLabel ? `${folderLabel} / ${subName}` : subName;
        return collectFilesRecursively(
          sub.id,
          apiKey,
          nextLabel,
          depth + 1,
          maxDepth
        );
      })
    );
    for (const group of nestedResults) {
      files.push(...group);
    }
  }

  return files;
}

/**
 * Fetches all files inside a Google Drive folder (and optional subfolders).
 * Cached with Next.js 16 `use cache` (`minutes` profile) so new uploads
 * appear automatically without manual rebuilds, and tagged for instant
 * invalidation via `/api/drive/sync`.
 */
export async function getDriveFolderContents(
  folderId: string,
  options?: { recursive?: boolean; maxDepth?: number }
): Promise<DriveFolderResult> {
  "use cache";
  cacheLife("hours");
  cacheTag("drive-content", `drive-folder-${folderId}`);

  const apiKey = getDriveApiKey();
  const fetchedAt = new Date().toISOString();

  if (!apiKey) {
    return {
      configured: false,
      folderId,
      items: [],
      categories: [],
      noteTypeCounts: {},
      error: null,
      fetchedAt,
    };
  }

  try {
    const recursive = options?.recursive ?? true;
    const maxDepth = recursive ? (options?.maxDepth ?? 2) : 0;
    const rawItems = await collectFilesRecursively(
      folderId,
      apiKey,
      "",
      0,
      maxDepth
    );

    const items = rawItems.sort((a, b) => {
      const typeCmp = naturalCompare(a.noteTypeLabel, b.noteTypeLabel);
      if (typeCmp !== 0) return typeCmp;
      return naturalCompare(a.name, b.name);
    });

    const categories = Array.from(
      new Set(items.map((item) => item.folderPath))
    ).sort(naturalCompare);

    const noteTypeCounts: Partial<Record<NoteType, number>> = {};
    for (const item of items) {
      noteTypeCounts[item.noteType] =
        (noteTypeCounts[item.noteType] ?? 0) + 1;
    }

    return {
      configured: true,
      folderId,
      items,
      categories,
      noteTypeCounts,
      error: null,
      fetchedAt,
    };
  } catch (err) {
    return {
      configured: true,
      folderId,
      items: [],
      categories: [],
      noteTypeCounts: {},
      error:
        err instanceof Error
          ? err.message
          : "Unable to read Google Drive folder.",
      fetchedAt,
    };
  }
}
