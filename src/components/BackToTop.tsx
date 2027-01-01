"use client";

import { useEffect, useState } from "react";
import { ChevronDownIcon } from "./Icons";

/**
 * Floating Back-to-Top button positioned bottom-left so it never overlaps
 * the Inaya Study Assistant button (bottom-right).
 */
export function BackToTop() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setVisible(window.scrollY > 480);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  if (!visible) return null;

  return (
    <button
      type="button"
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      aria-label="Back to top"
      className="no-print fixed bottom-3 left-3 z-40 inline-flex h-11 items-center gap-1.5 border border-border bg-surface px-3 text-xs font-semibold text-text-primary transition-colors duration-150 ease-out hover:border-primary hover:text-primary sm:bottom-5 sm:left-5"
    >
      <ChevronDownIcon width={16} height={16} className="rotate-180" />
      <span className="hidden sm:inline">Top</span>
    </button>
  );
}
