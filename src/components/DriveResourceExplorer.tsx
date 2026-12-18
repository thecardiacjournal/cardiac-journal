"use client";

import { useEffect, useId, useLayoutEffect, useState } from "react";
import {
  NOTE_TYPE_LABELS,
  type DriveFileItem,
  type DriveFolderResult,
  type NoteType,
} from "@/lib/drive-types";
import { Badge } from "./Badge";
import { Callout } from "./Callout";
import { ArrowUpRightIcon, CloseIcon, SearchIcon } from "./Icons";

function kindBadgeVariant(kind: DriveFileItem["kind"]) {
  switch (kind) {
    case "pdf":
      return "brand" as const;
    case "slides":
      return "info" as const;
    case "video":
      return "warning" as const;
    case "image":
      return "success" as const;
    default:
      return "neutral" as const;
  }
}

function noteTypeBadgeVariant(noteType: NoteType) {
  switch (noteType) {
    case "lecture-presentations":
      return "info" as const;
    case "handwritten-notes":
      return "brand" as const;
    case "typed-notes":
      return "success" as const;
    case "pyqs":
      return "warning" as const;
    case "most-repeated":
      return "error" as const;
    default:
      return "neutral" as const;
  }
}

const ORDERED_NOTE_TYPES: NoteType[] = [
  "lecture-presentations",
  "handwritten-notes",
  "typed-notes",
  "pyqs",
  "most-repeated",
  "ecg-media",
  "echo-media",
  "other-notes",
];

function formatDate(iso: string): string {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export function DriveResourceExplorer({
  result,
  heading = "Live Drive resources",
  emptyMessage = "No files found in this folder yet. Upload PDFs, slides, or notes to Google Drive and they will appear here automatically.",
}: {
  result: DriveFolderResult;
  heading?: string;
  emptyMessage?: string;
}) {
  const searchId = useId();
  const [activeNoteType, setActiveNoteType] = useState<"all" | NoteType>("all");
  const [query, setQuery] = useState("");
  const [previewItem, setPreviewItem] = useState<DriveFileItem | null>(null);

  useLayoutEffect(() => {
    return () => setPreviewItem(null);
  }, []);

  useEffect(() => {
    if (!previewItem) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setPreviewItem(null);
    };
    document.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [previewItem]);

  if (!result.configured) {
    const folderUrl = `https://drive.google.com/drive/folders/${encodeURIComponent(result.folderId)}`;
    const embedUrl = `https://drive.google.com/embeddedfolderview?id=${encodeURIComponent(result.folderId)}#list`;

    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-serif text-lg font-bold text-text-primary">
              {heading}
            </h3>
            <p className="mt-0.5 text-xs text-text-secondary">
              Live Google Drive view · Any new file uploaded appears here
              automatically (no API key needed)
            </p>
          </div>
          <a
            href={folderUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="prose-link inline-flex min-h-[44px] items-center gap-1.5 text-sm font-semibold"
          >
            <span>Open in Google Drive</span>
            <ArrowUpRightIcon width={14} height={14} />
          </a>
        </div>

        <div className="border border-border bg-white">
          <iframe
            src={embedUrl}
            title={heading}
            loading="lazy"
            className="h-[460px] w-full border-0"
          />
        </div>

        <p className="text-xs text-text-secondary">
          Want automatic note-type filter tabs (Lecture Presentations,
          Handwritten Notes, Typed Notes, PYQs) and built-in preview modals? Add
          a free read-only{" "}
          <code className="border border-border bg-surface px-1 py-0.5">
            GOOGLE_DRIVE_API_KEY
          </code>{" "}
          in Vercel or{" "}
          <code className="border border-border bg-surface px-1 py-0.5">
            .env.local
          </code>
          .
        </p>
      </div>
    );
  }

  if (result.error) {
    return (
      <Callout type="caution" title="Could not load Google Drive folder">
        <p>{result.error}</p>
        <a
          href={`https://drive.google.com/drive/folders/${encodeURIComponent(result.folderId)}`}
          target="_blank"
          rel="noopener noreferrer"
          className="prose-link mt-3 inline-flex items-center gap-1.5 text-sm font-semibold"
        >
          <span>Open folder directly in Google Drive</span>
          <ArrowUpRightIcon width={14} height={14} />
        </a>
      </Callout>
    );
  }

  const presentNoteTypes = ORDERED_NOTE_TYPES.filter(
    (type) => (result.noteTypeCounts[type] ?? 0) > 0
  );

  const filtered = result.items.filter((item) => {
    const matchesType =
      activeNoteType === "all" || item.noteType === activeNoteType;
    const q = query.trim().toLowerCase();
    const matchesQuery =
      !q ||
      item.name.toLowerCase().includes(q) ||
      item.noteTypeLabel.toLowerCase().includes(q) ||
      item.folderPath.toLowerCase().includes(q) ||
      item.kindLabel.toLowerCase().includes(q);
    return matchesType && matchesQuery;
  });

  // Group filtered files by automatically detected note type
  const grouped = ORDERED_NOTE_TYPES.map((type) => ({
    type,
    label: NOTE_TYPE_LABELS[type],
    items: filtered.filter((item) => item.noteType === type),
  })).filter((group) => group.items.length > 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-serif text-lg font-bold text-text-primary">
            {heading}
          </h3>
          <p className="mt-0.5 text-xs text-text-secondary">
            Auto-sorted from Google Drive · {result.items.length}{" "}
            {result.items.length === 1 ? "file" : "files"} across{" "}
            {presentNoteTypes.length}{" "}
            {presentNoteTypes.length === 1 ? "type" : "types"}
          </p>
        </div>
        <a
          href={`https://drive.google.com/drive/folders/${encodeURIComponent(result.folderId)}`}
          target="_blank"
          rel="noopener noreferrer"
          className="prose-link inline-flex min-h-[44px] items-center gap-1.5 text-sm font-semibold"
        >
          <span>Open Drive folder</span>
          <ArrowUpRightIcon width={14} height={14} />
        </a>
      </div>

      {/* Auto-detected Note Type filter bar */}
      {presentNoteTypes.length > 0 && (
        <div
          className="flex flex-wrap gap-2"
          role="group"
          aria-label="Filter by detected note type"
        >
          <button
            type="button"
            aria-pressed={activeNoteType === "all"}
            onClick={() => setActiveNoteType("all")}
            className={`min-h-[40px] border px-3 py-1.5 text-xs font-semibold transition-colors duration-150 ease-out ${
              activeNoteType === "all"
                ? "border-primary-bg bg-primary-bg text-text-on-primary"
                : "border-border bg-surface text-text-primary hover:border-primary hover:text-primary"
            }`}
          >
            All ({result.items.length})
          </button>
          {presentNoteTypes.map((type) => (
            <button
              key={type}
              type="button"
              aria-pressed={activeNoteType === type}
              onClick={() => setActiveNoteType(type)}
              className={`min-h-[40px] border px-3 py-1.5 text-xs font-semibold transition-colors duration-150 ease-out ${
                activeNoteType === type
                  ? "border-primary-bg bg-primary-bg text-text-on-primary"
                  : "border-border bg-surface text-text-primary hover:border-primary hover:text-primary"
              }`}
            >
              {NOTE_TYPE_LABELS[type]} ({result.noteTypeCounts[type]})
            </button>
          ))}
        </div>
      )}

      {/* Search */}
      {result.items.length > 3 && (
        <div className="relative max-w-md">
          <label htmlFor={searchId} className="sr-only">
            Search Drive files
          </label>
          <SearchIcon
            width={16}
            height={16}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary"
          />
          <input
            id={searchId}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by topic, file name, or note type"
            className="h-11 w-full border border-border bg-surface pl-9 pr-3 text-sm text-text-primary placeholder:text-text-secondary/70 hover:border-text-secondary focus:border-border-strong"
          />
        </div>
      )}

      {grouped.length === 0 ? (
        <div className="border border-border bg-background p-6 text-sm text-text-secondary">
          {result.items.length === 0
            ? emptyMessage
            : "No Drive files match your current search or note type filter."}
        </div>
      ) : (
        <div className="space-y-6">
          {grouped.map((group) => (
            <section key={group.type} className="border border-border bg-surface">
              <div className="flex items-center justify-between gap-2 border-b border-border bg-background px-4 py-2.5">
                <div className="flex items-center gap-2">
                  <Badge variant={noteTypeBadgeVariant(group.type)} uppercase>
                    {group.label}
                  </Badge>
                </div>
                <span className="text-xs font-medium tabular-nums text-text-secondary">
                  {group.items.length}{" "}
                  {group.items.length === 1 ? "file" : "files"}
                </span>
              </div>

              <div className="divide-y divide-border">
                {group.items.map((item) => (
                  <div
                    key={item.id}
                    className="flex flex-col justify-between gap-4 p-4 sm:flex-row sm:items-center"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="mb-1.5 flex flex-wrap items-center gap-2">
                        <Badge variant={kindBadgeVariant(item.kind)} uppercase>
                          {item.kindLabel}
                        </Badge>
                        {item.folderPath !== "General" && (
                          <span className="text-xs text-text-secondary">
                            Folder: {item.folderPath}
                          </span>
                        )}
                      </div>
                      <p className="break-words text-sm font-semibold text-text-primary">
                        {item.displayName}
                      </p>
                      <p className="mt-0.5 text-xs tabular-nums text-text-secondary">
                        {item.sizeLabel}
                        {item.modifiedTime
                          ? ` · Updated ${formatDate(item.modifiedTime)}`
                          : ""}
                      </p>
                    </div>

                    <div className="flex shrink-0 flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setPreviewItem(item)}
                        className="inline-flex min-h-[40px] items-center border-2 border-primary px-3.5 text-xs font-semibold text-primary transition-colors duration-150 ease-out hover:bg-primary-tint"
                      >
                        Preview
                      </button>
                      <a
                        href={item.downloadUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[40px] items-center border border-border bg-background px-3 text-xs font-semibold text-text-primary no-underline transition-colors duration-150 ease-out hover:border-primary hover:text-primary"
                      >
                        Download
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          ))}
        </div>
      )}

      {/* Preview Modal */}
      {previewItem && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Preview ${previewItem.displayName}`}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-3 sm:p-6"
          onClick={() => setPreviewItem(null)}
        >
          <div
            className="flex h-[90vh] w-full max-w-5xl flex-col border border-border bg-surface"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-4 border-b border-border bg-background px-4 py-3">
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-text-primary">
                  {previewItem.displayName}
                </p>
                <p className="text-xs text-text-secondary">
                  {previewItem.noteTypeLabel} · {previewItem.kindLabel} ·{" "}
                  {previewItem.sizeLabel}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <a
                  href={previewItem.viewUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hidden min-h-[40px] items-center gap-1 border border-border bg-surface px-3 text-xs font-semibold text-text-primary no-underline hover:border-primary hover:text-primary sm:inline-flex"
                >
                  <span>Open in Drive</span>
                  <ArrowUpRightIcon width={14} height={14} />
                </a>
                <button
                  type="button"
                  onClick={() => setPreviewItem(null)}
                  aria-label="Close preview"
                  className="inline-flex h-10 w-10 items-center justify-center border border-border bg-surface text-text-primary hover:border-primary hover:text-primary"
                >
                  <CloseIcon width={18} height={18} />
                </button>
              </div>
            </div>

            <iframe
              src={previewItem.previewUrl}
              title={previewItem.displayName}
              className="h-full w-full flex-1 border-0 bg-background"
              allow="autoplay; fullscreen"
            />
          </div>
        </div>
      )}
    </div>
  );
}
