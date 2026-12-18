"use client";

import { useEffect, useId, useLayoutEffect, useState } from "react";
import type { VideoLibraryResult, YouTubeVideoItem } from "@/lib/youtube";
import { Badge } from "./Badge";
import { Callout } from "./Callout";
import { CloseIcon, PlayIcon, SearchIcon } from "./Icons";

export function YouTubeVideoGrid({
  result,
  title,
  description,
  emptyMessage = "No videos uploaded to the Videos sheet yet.",
  standalone = false,
}: {
  result: VideoLibraryResult;
  title: string;
  description: string;
  emptyMessage?: string;
  standalone?: boolean;
}) {
  const searchId = useId();
  const [query, setQuery] = useState("");
  const [activeSection, setActiveSection] = useState("all");
  const [activeVideo, setActiveVideo] = useState<YouTubeVideoItem | null>(null);

  useLayoutEffect(() => {
    return () => setActiveVideo(null);
  }, []);

  useEffect(() => {
    if (!activeVideo) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActiveVideo(null);
    };
    document.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [activeVideo]);

  const wrapperClass = standalone
    ? ""
    : "mt-14 border-t border-border pt-10";

  if (!result.configured) {
    return (
      <section className={wrapperClass}>
        <div className="mb-4 max-w-[700px]">
          <p className="overline-label text-primary">YouTube video library</p>
          <h2 className="mt-2">{title}</h2>
          <p className="mt-2 text-[15px] leading-relaxed text-text-secondary">
            {description}
          </p>
        </div>

        <Callout type="clinical-note" title="Connect your Videos sheet">
          <p>
            Videos stay hosted on your main YouTube channel and play embedded
            directly on this page. To connect them, add a{" "}
            <code className="border border-border bg-background px-1 py-0.5">
              Videos
            </code>{" "}
            tab in your Google Sheet with columns:
          </p>
          <p className="mt-2 font-mono text-xs text-text-primary">
            Title | YouTube URL | Section | Subject | Year | Duration | Description
          </p>
          <p className="mt-2 text-xs text-text-secondary">
            Set{" "}
            <code className="border border-border bg-background px-1 py-0.5">
              GOOGLE_SHEET_QUIZ_URL
            </code>{" "}
            (or{" "}
            <code className="border border-border bg-background px-1 py-0.5">
              GOOGLE_SHEET_VIDEOS_URL
            </code>
            ) and{" "}
            <code className="border border-border bg-background px-1 py-0.5">
              GOOGLE_SHEETS_API_KEY
            </code>{" "}
            in Vercel, then redeploy.
          </p>
        </Callout>
      </section>
    );
  }

  if (result.error) {
    return (
      <section className={wrapperClass}>
        <div className="mb-4 max-w-[700px]">
          <p className="overline-label text-primary">YouTube video library</p>
          <h2 className="mt-2">{title}</h2>
        </div>
        <Callout type="caution" title="Unable to load videos">
          <p>{result.error}</p>
        </Callout>
      </section>
    );
  }

  const q = query.trim().toLowerCase();
  const filtered = result.items.filter((item) => {
    const matchesSection =
      activeSection === "all" || item.section === activeSection;
    const matchesQuery =
      !q ||
      item.title.toLowerCase().includes(q) ||
      item.subject.toLowerCase().includes(q) ||
      item.section.toLowerCase().includes(q) ||
      item.description.toLowerCase().includes(q);
    return matchesSection && matchesQuery;
  });

  return (
    <section className={wrapperClass}>
      <div className="mb-6 max-w-[700px]">
        <p className="overline-label text-primary">YouTube video library</p>
        <h2 className="mt-2">{title}</h2>
        <p className="mt-2 text-[15px] leading-relaxed text-text-secondary">
          {description}
        </p>
      </div>

      {result.items.length > 0 && (
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border border-border bg-surface p-4">
          <div className="relative w-full max-w-sm">
            <label htmlFor={searchId} className="sr-only">
              Search videos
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
              placeholder="Search videos by title or subject"
              className="h-11 w-full border border-border bg-surface pl-9 pr-3 text-sm text-text-primary placeholder:text-text-secondary/70 hover:border-text-secondary focus:border-border-strong"
            />
          </div>

          {result.sections.length > 1 && (
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                aria-pressed={activeSection === "all"}
                onClick={() => setActiveSection("all")}
                className={`min-h-[40px] border px-3.5 text-xs font-semibold transition-colors duration-150 ease-out ${
                  activeSection === "all"
                    ? "border-primary-bg bg-primary-bg text-text-on-primary"
                    : "border-border bg-surface text-text-primary hover:border-primary hover:text-primary"
                }`}
              >
                All ({result.items.length})
              </button>
              {result.sections.map((section) => (
                <button
                  key={section}
                  type="button"
                  aria-pressed={activeSection === section}
                  onClick={() => setActiveSection(section)}
                  className={`min-h-[40px] border px-3.5 text-xs font-semibold transition-colors duration-150 ease-out ${
                    activeSection === section
                      ? "border-primary-bg bg-primary-bg text-text-on-primary"
                      : "border-border bg-surface text-text-primary hover:border-primary hover:text-primary"
                  }`}
                >
                  {section}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {filtered.length === 0 ? (
        <div className="border border-border bg-surface p-6 text-sm text-text-secondary">
          {result.items.length === 0
            ? emptyMessage
            : "No videos match your current search or filter."}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((video) => (
            <button
              key={video.id}
              type="button"
              onClick={() => setActiveVideo(video)}
              className="group flex flex-col border border-border bg-surface p-4 text-left transition-colors duration-150 ease-out hover:border-primary"
            >
              <div className="relative mb-3 aspect-video w-full overflow-hidden border border-border bg-background">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={video.thumbnailUrl}
                  alt={video.title}
                  loading="lazy"
                  className="h-full w-full object-cover"
                />
                <span className="absolute inset-0 flex items-center justify-center bg-black/25 transition-colors group-hover:bg-black/40">
                  <span className="inline-flex h-12 w-12 items-center justify-center border border-white/60 bg-primary-bg text-text-on-primary">
                    <PlayIcon width={20} height={20} />
                  </span>
                </span>
                {video.duration && (
                  <span className="absolute bottom-2 right-2 bg-black/80 px-2 py-0.5 text-[11px] font-semibold tabular-nums text-white">
                    {video.duration}
                  </span>
                )}
              </div>

              <div className="mb-2 flex flex-wrap items-center gap-2">
                <Badge variant="brand" uppercase>
                  {video.section}
                </Badge>
                {video.subject && (
                  <Badge variant="neutral">{video.subject}</Badge>
                )}
                {video.year && (
                  <span className="text-xs text-text-secondary">
                    {video.year}
                  </span>
                )}
              </div>

              <h3 className="font-serif text-base font-bold leading-snug text-text-primary group-hover:text-primary group-hover:underline underline-offset-4">
                {video.title}
              </h3>

              {video.description && (
                <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-text-secondary">
                  {video.description}
                </p>
              )}

              <span className="mt-auto pt-4 text-xs font-semibold text-primary">
                Play video on site
              </span>
            </button>
          ))}
        </div>
      )}

      {/* On-site embedded YouTube player modal */}
      {activeVideo && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Play ${activeVideo.title}`}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 sm:p-6"
          onClick={() => setActiveVideo(null)}
        >
          <div
            className="flex w-full max-w-4xl flex-col border border-border bg-surface"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-4 border-b border-border bg-background px-4 py-3">
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-text-primary">
                  {activeVideo.title}
                </p>
                <p className="text-xs text-text-secondary">
                  {activeVideo.section}
                  {activeVideo.subject ? ` · ${activeVideo.subject}` : ""}
                  {activeVideo.duration ? ` · ${activeVideo.duration}` : ""}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveVideo(null)}
                aria-label="Close video player"
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center border border-border bg-surface text-text-primary hover:border-primary hover:text-primary"
              >
                <CloseIcon width={18} height={18} />
              </button>
            </div>

            <div className="aspect-video w-full bg-black">
              <iframe
                src={`${activeVideo.embedUrl}&autoplay=1`}
                title={activeVideo.title}
                className="h-full w-full border-0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
                referrerPolicy="strict-origin-when-cross-origin"
                allowFullScreen
              />
            </div>

            {activeVideo.description && (
              <div className="border-t border-border bg-surface px-4 py-3 text-sm text-text-secondary">
                {activeVideo.description}
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
