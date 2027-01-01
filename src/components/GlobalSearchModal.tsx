"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { QUICK_SEARCH_LINKS, searchStudyLibrary } from "@/lib/study-search";
import { ArrowRightIcon, CloseIcon, SearchIcon } from "./Icons";

export function GlobalSearchModal() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const results = useMemo(() => {
    const trimmed = query.trim();
    if (!trimmed) return QUICK_SEARCH_LINKS;
    return searchStudyLibrary(trimmed, 8);
  }, [query]);

  // Global Ctrl+K / Cmd+K shortcut + Escape to close
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((prev) => !prev);
      } else if (e.key === "Escape") {
        setOpen(false);
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, []);

  // Auto-focus search input and lock background scroll while open
  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const id = window.requestAnimationFrame(() => inputRef.current?.focus());
    return () => {
      window.cancelAnimationFrame(id);
      document.body.style.overflow = prevOverflow;
    };
  }, [open]);

  const closeModal = () => {
    setOpen(false);
    setQuery("");
    setActiveIndex(0);
  };

  const navigateTo = (href: string) => {
    closeModal();
    router.push(href);
  };

  const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (results.length === 0) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1) % results.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((prev) => (prev - 1 + results.length) % results.length);
    } else if (e.key === "Enter") {
      e.preventDefault();
      const target = results[Math.min(activeIndex, results.length - 1)];
      if (target) navigateTo(target.href);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Search site (Ctrl+K)"
        className="inline-flex h-11 min-w-[44px] items-center justify-center gap-2 border border-border bg-surface px-2.5 text-text-primary transition-colors duration-150 ease-out hover:border-primary hover:text-primary xl:px-3"
      >
        <SearchIcon width={18} height={18} />
        <span className="hidden text-xs font-semibold text-text-secondary xl:inline">
          Search
        </span>
        <kbd className="hidden border border-border bg-background px-1.5 py-0.5 font-mono text-[10px] font-semibold text-text-secondary xl:inline">
          Ctrl K
        </kbd>
      </button>

      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Quick search across The Cardiac Journal"
          className="fixed inset-0 z-[60] flex items-start justify-center bg-black/60 px-3 pt-16 sm:px-6 sm:pt-24"
          onClick={closeModal}
        >
          <div
            className="modal-pop flex max-h-[80vh] w-full max-w-[620px] flex-col border border-border border-t-4 border-t-primary bg-surface"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Search Input Header */}
            <div className="flex items-center gap-2 border-b border-border px-4 py-3">
              <SearchIcon
                width={18}
                height={18}
                className="shrink-0 text-primary"
              />
              <input
                ref={inputRef}
                type="search"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setActiveIndex(0);
                }}
                onKeyDown={handleInputKeyDown}
                placeholder="Search notes, LVH, PV loop, drug classes, PYQs, FAQs…"
                className="w-full bg-transparent text-base text-text-primary placeholder:text-text-secondary/80 focus:outline-none"
              />
              <button
                type="button"
                onClick={closeModal}
                aria-label="Close search"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center border border-border text-text-secondary hover:border-primary hover:text-primary"
              >
                <CloseIcon width={16} height={16} />
              </button>
            </div>

            {/* Result List */}
            <div className="overflow-y-auto p-2">
              <p className="overline-label px-3 py-1.5 text-[10px] text-text-secondary">
                {query.trim() ? "Matching resources" : "Quick jumps"}
              </p>

              {results.length === 0 ? (
                <div className="px-4 py-8 text-center text-sm text-text-secondary">
                  No direct matches for{" "}
                  <strong className="text-text-primary">
                    “{query.trim()}”
                  </strong>
                  . Try keywords like <em>ECG</em>, <em>Pharmacology</em>,{" "}
                  <em>Action Potential</em>, or <em>PYQs</em>.
                </div>
              ) : (
                <ul role="listbox" className="space-y-1">
                  {results.map((item, idx) => {
                    const selected = idx === activeIndex;
                    return (
                      <li key={item.href} role="option" aria-selected={selected}>
                        <button
                          type="button"
                          onMouseEnter={() => setActiveIndex(idx)}
                          onClick={() => navigateTo(item.href)}
                          className={`flex w-full items-start justify-between gap-3 border px-3 py-2.5 text-left transition-colors ${
                            selected
                              ? "border-primary bg-primary-tint"
                              : "border-transparent hover:border-border hover:bg-background"
                          }`}
                        >
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-text-primary">
                              {item.title}
                            </p>
                            <p className="mt-0.5 line-clamp-2 text-xs text-text-secondary">
                              {item.snippet}
                            </p>
                          </div>
                          <div className="flex shrink-0 items-center gap-1.5 pt-0.5">
                            <span className="hidden border border-border bg-surface px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-text-secondary sm:inline">
                              {item.category}
                            </span>
                            <ArrowRightIcon
                              width={14}
                              height={14}
                              className="text-primary"
                            />
                          </div>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            {/* Footer Hints */}
            <div className="hidden items-center justify-between border-t border-border bg-background px-4 py-2 text-[11px] text-text-secondary sm:flex">
              <span>Use ↑ ↓ to navigate · Enter to open · Esc to close</span>
              <span>Instant local search · 0 server load</span>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
