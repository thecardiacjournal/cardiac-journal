"use client";

import { useState, type ReactNode } from "react";
import { RotateCcwIcon, ZoomInIcon, ZoomOutIcon } from "./Icons";

export function ZoomableViewer({
  label,
  attribution,
  children,
}: {
  label: string;
  attribution: string;
  children: ReactNode;
}) {
  const [zoom, setZoom] = useState(1);

  const zoomIn = () => setZoom((z) => Math.min(2, Number((z + 0.25).toFixed(2))));
  const zoomOut = () => setZoom((z) => Math.max(1, Number((z - 0.25).toFixed(2))));
  const reset = () => setZoom(1);

  return (
    <figure className="border border-border bg-surface">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-background px-4 py-2.5">
        <span className="text-xs font-semibold uppercase tracking-[0.06em] text-text-secondary">
          {label}
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={zoomOut}
            disabled={zoom <= 1}
            aria-label="Zoom out"
            className="inline-flex h-11 w-11 items-center justify-center border border-border bg-surface text-text-primary transition-colors duration-150 ease-out hover:border-primary hover:text-primary disabled:bg-background disabled:text-text-secondary/50 disabled:cursor-not-allowed"
          >
            <ZoomOutIcon width={18} height={18} />
          </button>
          <span
            aria-live="polite"
            className="min-w-[48px] text-center text-xs font-semibold tabular-nums text-text-primary"
          >
            {Math.round(zoom * 100)}%
          </span>
          <button
            type="button"
            onClick={zoomIn}
            disabled={zoom >= 2}
            aria-label="Zoom in"
            className="inline-flex h-11 w-11 items-center justify-center border border-border bg-surface text-text-primary transition-colors duration-150 ease-out hover:border-primary hover:text-primary disabled:bg-background disabled:text-text-secondary/50 disabled:cursor-not-allowed"
          >
            <ZoomInIcon width={18} height={18} />
          </button>
          <button
            type="button"
            onClick={reset}
            disabled={zoom === 1}
            aria-label="Reset zoom"
            className="inline-flex h-11 items-center gap-1.5 border border-border bg-surface px-3 text-xs font-semibold text-text-primary transition-colors duration-150 ease-out hover:border-primary hover:text-primary disabled:bg-background disabled:text-text-secondary/50 disabled:cursor-not-allowed"
          >
            <RotateCcwIcon width={15} height={15} />
            <span className="hidden sm:inline">Reset</span>
          </button>
        </div>
      </div>

      <div className="overflow-auto bg-surface p-4 md:p-6">
        <div
          style={{ width: `${zoom * 100}%` }}
          className="min-w-full transition-[width] duration-150 ease-out"
        >
          {children}
        </div>
      </div>

      <figcaption className="border-t border-border bg-background px-4 py-3 text-xs text-text-secondary">
        {attribution}
      </figcaption>
    </figure>
  );
}
