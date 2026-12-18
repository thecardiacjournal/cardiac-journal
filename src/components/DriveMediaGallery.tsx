"use client";

import { useEffect, useId, useLayoutEffect, useState } from "react";
import type { DriveFileItem, DriveFolderResult } from "@/lib/drive-types";
import { Badge } from "./Badge";
import { Callout } from "./Callout";
import { ArrowUpRightIcon, CloseIcon, PlayIcon, SearchIcon } from "./Icons";

export function DriveMediaGallery({
  result,
  title,
  description,
  emptyMessage = "No media files found in this Drive folder yet.",
  standalone = false,
}: {
  result: DriveFolderResult;
  title: string;
  description: string;
  emptyMessage?: string;
  standalone?: boolean;
}) {
  const searchId = useId();
  const [query, setQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState<"all" | "image" | "video">("all");
  const [activeItem, setActiveItem] = useState<DriveFileItem | null>(null);

  useLayoutEffect(() => {
    return () => setActiveItem(null);
  }, []);

  useEffect(() => {
    if (!activeItem) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActiveItem(null);
    };
    document.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [activeItem]);

  return (
    <section className={standalone ? "" : "mt-14 border-t border-border pt-10"}>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-[700px]">
          <p className="overline-label text-primary">Google Drive media</p>
          <h2 className="mt-2">{title}</h2>
          <p className="mt-2 text-[15px] leading-relaxed text-text-secondary">
            {description}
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

      {!result.configured ? (
        <div className="space-y-4">
          <div className="border border-border bg-white">
            <iframe
              src={`https://drive.google.com/embeddedfolderview?id=${encodeURIComponent(result.folderId)}#grid`}
              title={title}
              loading="lazy"
              className="h-[520px] w-full border-0"
            />
          </div>
          <p className="text-xs text-text-secondary">
            Showing live Google Drive folder directly — any new image or video
            you upload appears automatically (no seed data, no API key needed).
            Add a free read-only{" "}
            <code className="border border-border bg-surface px-1 py-0.5">
              GOOGLE_DRIVE_API_KEY
            </code>{" "}
            in{" "}
            <code className="border border-border bg-surface px-1 py-0.5">
              .env.local
            </code>{" "}
            or Vercel to enable the custom thumbnail grid, search, and built-in
            modal player.
          </p>
        </div>
      ) : result.error ? (
        <Callout type="caution" title="Unable to load Drive media">
          <p>{result.error}</p>
        </Callout>
      ) : (
        <>
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border border-border bg-surface p-4">
            <div className="relative w-full max-w-sm">
              <label htmlFor={searchId} className="sr-only">
                Search media files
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
                placeholder="Search by file name"
                className="h-11 w-full border border-border bg-surface pl-9 pr-3 text-sm text-text-primary placeholder:text-text-secondary/70 hover:border-text-secondary focus:border-border-strong"
              />
            </div>

            <div className="flex flex-wrap gap-2">
              {(["all", "image", "video"] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  aria-pressed={typeFilter === t}
                  onClick={() => setTypeFilter(t)}
                  className={`min-h-[40px] border px-3.5 text-xs font-semibold capitalize transition-colors duration-150 ease-out ${
                    typeFilter === t
                      ? "border-primary-bg bg-primary-bg text-text-on-primary"
                      : "border-border bg-surface text-text-primary hover:border-primary hover:text-primary"
                  }`}
                >
                  {t === "all" ? `All (${result.items.length})` : `${t}s`}
                </button>
              ))}
            </div>
          </div>

          {(() => {
            const q = query.trim().toLowerCase();
            const filtered = result.items.filter((item) => {
              const matchesType =
                typeFilter === "all" || item.kind === typeFilter;
              const matchesQuery =
                !q || item.name.toLowerCase().includes(q);
              return matchesType && matchesQuery;
            });

            if (filtered.length === 0) {
              return (
                <div className="border border-border bg-surface p-6 text-sm text-text-secondary">
                  {result.items.length === 0
                    ? emptyMessage
                    : "No uploaded media matches your current filter."}
                </div>
              );
            }

            return (
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {filtered.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveItem(item)}
                    className="group flex flex-col border border-border bg-surface p-3 text-left transition-colors duration-150 ease-out hover:border-primary"
                  >
                    <div className="relative mb-3 aspect-[4/3] w-full overflow-hidden border border-border bg-background">
                      {/* Drive thumbnails serve dynamic external URLs */}
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={item.thumbnailUrl}
                        alt={item.displayName}
                        loading="lazy"
                        className="h-full w-full object-cover"
                      />
                      {item.kind === "video" && (
                        <span className="absolute bottom-2 right-2 inline-flex items-center gap-1 border border-border bg-surface/95 px-2 py-1 text-xs font-semibold text-primary">
                          <PlayIcon width={12} height={12} />
                          Video
                        </span>
                      )}
                    </div>
                    <div className="mb-1.5 flex items-center justify-between gap-2">
                      <Badge
                        variant={item.kind === "video" ? "warning" : "brand"}
                        uppercase
                      >
                        {item.kindLabel}
                      </Badge>
                      <span className="text-xs tabular-nums text-text-secondary">
                        {item.sizeLabel}
                      </span>
                    </div>
                    <span className="truncate text-sm font-semibold text-text-primary group-hover:text-primary group-hover:underline underline-offset-4">
                      {item.displayName}
                    </span>
                  </button>
                ))}
              </div>
            );
          })()}
        </>
      )}

      {activeItem && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`View ${activeItem.displayName}`}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-3 sm:p-6"
          onClick={() => setActiveItem(null)}
        >
          <div
            className="flex h-[88vh] w-full max-w-5xl flex-col border border-border bg-surface"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-4 border-b border-border bg-background px-4 py-3">
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-text-primary">
                  {activeItem.displayName}
                </p>
                <p className="text-xs text-text-secondary">
                  {activeItem.kindLabel} · {activeItem.sizeLabel}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <a
                  href={activeItem.viewUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hidden min-h-[40px] items-center gap-1 border border-border bg-surface px-3 text-xs font-semibold text-text-primary no-underline hover:border-primary hover:text-primary sm:inline-flex"
                >
                  <span>Open in Drive</span>
                  <ArrowUpRightIcon width={14} height={14} />
                </a>
                <button
                  type="button"
                  onClick={() => setActiveItem(null)}
                  aria-label="Close viewer"
                  className="inline-flex h-10 w-10 items-center justify-center border border-border bg-surface text-text-primary hover:border-primary hover:text-primary"
                >
                  <CloseIcon width={18} height={18} />
                </button>
              </div>
            </div>

            <iframe
              src={activeItem.previewUrl}
              title={activeItem.displayName}
              className="h-full w-full flex-1 border-0 bg-background"
              allow="autoplay; fullscreen"
            />
          </div>
        </div>
      )}
    </section>
  );
}
