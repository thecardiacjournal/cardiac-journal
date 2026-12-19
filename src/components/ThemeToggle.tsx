"use client";

import { GridIcon, MoonIcon, SunIcon } from "./Icons";

const THEME_ORDER = ["light", "dark", "crimson"] as const;
type ThemeMode = (typeof THEME_ORDER)[number];

export function ThemeToggle() {
  const cycleTheme = () => {
    const root = document.documentElement;
    const current = (root.dataset.theme as ThemeMode) || "light";
    const idx = THEME_ORDER.indexOf(current);
    const next = THEME_ORDER[(idx + 1) % THEME_ORDER.length];
    root.dataset.theme = next;
    try {
      window.localStorage.setItem("tcj-theme", next);
    } catch {
      // Ignore storage errors (private browsing, restricted environments).
    }
  };

  return (
    <button
      type="button"
      onClick={cycleTheme}
      title="Switch theme: Light, Dark, or Dark Red Grid"
      aria-label="Switch theme between Light, Dark, and Dark Red Grid"
      className="inline-flex h-10 min-w-[40px] shrink-0 items-center justify-center gap-1.5 border border-border bg-surface px-2 text-xs font-semibold text-text-primary transition-colors duration-150 ease-out hover:border-primary hover:text-primary sm:h-11 sm:min-w-[44px] sm:px-2.5"
    >
      <SunIcon width={17} height={17} className="theme-icon-sun" />
      <MoonIcon width={17} height={17} className="theme-icon-moon" />
      <GridIcon width={17} height={17} className="theme-icon-grid text-primary" />
      <span className="hidden whitespace-nowrap sm:inline lg:hidden xl:inline">
        <span className="theme-label-light">Light</span>
        <span className="theme-label-dark">Dark</span>
        <span className="theme-label-crimson">Red Grid</span>
      </span>
    </button>
  );
}
