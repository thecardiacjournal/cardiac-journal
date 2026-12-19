"use client";

import { useState } from "react";
import type { PublicEchoQuiz } from "@/lib/echo-quiz-types";
import { AlertTriangleIcon } from "@/components/Icons";

interface EchoMediaViewerProps {
  quiz: PublicEchoQuiz;
}

/**
 * Displays a single Echo media item (YouTube 16:9/9:16/Unlisted video or Google Drive image).
 * - Preserves exact aspect ratios on mobile and desktop (zero stretching/cropping on Shorts).
 * - Includes loading state, Drive CDN fallback, Brave-friendly referrerPolicy, and error UI.
 */
export function EchoMediaViewer({ quiz }: EchoMediaViewerProps) {
  const [imgSrc, setImgSrc] = useState<string | null>(quiz.imageUrl);
  const [triedFallback, setTriedFallback] = useState(false);
  const [mediaLoaded, setMediaLoaded] = useState(false);
  const [mediaError, setMediaError] = useState(false);
  const [manualPortrait, setManualPortrait] = useState<boolean | null>(null);

  const isPortrait =
    quiz.mediaType === "video" &&
    (manualPortrait !== null ? manualPortrait : quiz.aspectRatio === "9:16");

  // Missing or invalid Media_ID state
  if (
    (quiz.mediaType === "video" && !quiz.embedUrl) ||
    (quiz.mediaType === "image" && !quiz.imageUrl)
  ) {
    return (
      <div className="flex min-h-[260px] flex-col items-center justify-center gap-3 rounded-2xl border border-border bg-[#080808] p-6 text-center text-sm text-[#e2b9bf]">
        <AlertTriangleIcon width={26} height={26} className="text-primary" />
        <p className="font-semibold text-white">Media unavailable for {quiz.caseNumber}</p>
        <p className="max-w-sm text-xs text-[#b8b8b8]">
          This case does not have a valid media identifier yet. Please move to the next case or refresh.
        </p>
      </div>
    );
  }

  if (quiz.mediaType === "video" && quiz.embedUrl) {
    return (
      <div className="space-y-2.5">
        <div className="flex items-center justify-center rounded-2xl border border-border bg-[#080808] p-2 sm:p-4">
          <div
            className={`relative w-full overflow-hidden rounded-xl bg-black transition-all duration-300 ${
              isPortrait
                ? "mx-auto aspect-[9/16] max-w-[320px] sm:max-w-[340px]"
                : "aspect-video w-full"
            }`}
          >
            {!mediaLoaded && (
              <div
                aria-hidden="true"
                className="absolute inset-0 flex items-center justify-center bg-[#080808]"
              >
                <span className="h-7 w-7 animate-spin rounded-full border-2 border-primary border-t-transparent" />
              </div>
            )}
            <iframe
              key={quiz.embedUrl}
              src={quiz.embedUrl}
              title={`${quiz.caseNumber} Echo Video`}
              loading="lazy"
              referrerPolicy="strict-origin-when-cross-origin"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
              onLoad={() => setMediaLoaded(true)}
              className="relative z-10 h-full w-full border-0"
            />
          </div>
        </div>

        {/* Subtle format toggle for unlisted Shorts where automatic detection may be blocked */}
        <div className="flex items-center justify-end gap-1.5 text-[11px] text-text-secondary">
          <span>Player format:</span>
          <button
            type="button"
            onClick={() => setManualPortrait(false)}
            aria-pressed={!isPortrait}
            className={`rounded-md border px-2 py-0.5 font-semibold transition-colors ${
              !isPortrait
                ? "border-primary bg-primary-tint text-primary"
                : "border-border bg-surface text-text-secondary hover:text-text-primary"
            }`}
          >
            16:9
          </button>
          <button
            type="button"
            onClick={() => setManualPortrait(true)}
            aria-pressed={isPortrait}
            className={`rounded-md border px-2 py-0.5 font-semibold transition-colors ${
              isPortrait
                ? "border-primary bg-primary-tint text-primary"
                : "border-border bg-surface text-text-secondary hover:text-text-primary"
            }`}
          >
            9:16 Short
          </button>
        </div>
      </div>
    );
  }

  // Google Drive Image
  return (
    <div className="relative flex min-h-[260px] w-full items-center justify-center overflow-hidden rounded-2xl border border-border bg-[#080808] p-2 sm:min-h-[340px] sm:p-4">
      {!mediaLoaded && !mediaError && (
        <div
          aria-hidden="true"
          className="absolute inset-0 flex items-center justify-center bg-[#080808]"
        >
          <span className="h-7 w-7 animate-spin rounded-full border-2 border-primary border-t-transparent" />
        </div>
      )}

      {mediaError ? (
        <div className="flex flex-col items-center justify-center gap-3 p-6 text-center text-sm text-[#e2b9bf]">
          <AlertTriangleIcon width={26} height={26} className="text-primary" />
          <p className="font-semibold text-white">Unable to display Echo image</p>
          <p className="max-w-sm text-xs text-[#b8b8b8]">
            Please verify the image file is viewable or try again in a moment.
          </p>
        </div>
      ) : (
        /* eslint-disable-next-line @next/next/no-img-element */
        <img
          src={imgSrc ?? undefined}
          alt={`${quiz.caseNumber} echocardiography frame`}
          loading="eager"
          decoding="async"
          referrerPolicy="no-referrer"
          onLoad={() => setMediaLoaded(true)}
          onError={() => {
            if (!triedFallback && quiz.fallbackImageUrl) {
              setTriedFallback(true);
              setImgSrc(quiz.fallbackImageUrl);
            } else {
              setMediaError(true);
            }
          }}
          className={`max-h-[540px] w-auto max-w-full rounded-xl object-contain transition-opacity duration-300 ${
            mediaLoaded ? "opacity-100" : "opacity-0"
          }`}
        />
      )}
    </div>
  );
}
