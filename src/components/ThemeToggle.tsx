"use client";

import { MoonIcon, SunIcon } from "./Icons";

export function ThemeToggle() {
  const toggleTheme = () => {
    const root = document.documentElement;
    const next = root.dataset.theme === "dark" ? "light" : "dark";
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
      onClick={toggleTheme}
      title="Toggle light or dark mode"
      className="inline-flex h-11 min-w-[44px] shrink-0 items-center justify-center gap-2 border border-border bg-surface px-2.5 text-xs font-semibold text-text-primary transition-colors duration-150 ease-out hover:border-primary hover:text-primary"
    >
      <MoonIcon width={18} height={18} className="theme-icon-moon" />
      <SunIcon width={18} height={18} className="theme-icon-sun" />
      <span className="sr-only">Switch to </span>
      <span className="hidden sm:inline lg:hidden xl:inline">
        <span className="theme-label-dark">Dark</span>
        <span className="theme-label-light">Light</span>
      </span>
      <span className="sr-only"> mode</span>
    </button>
  );
}
