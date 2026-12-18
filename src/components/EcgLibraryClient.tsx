"use client";

import Link from "next/link";
import { useId, useState } from "react";
import { ECG_CASES, ECG_CATEGORIES } from "@/content/ecg";
import { Badge } from "./Badge";
import { EcgWaveformSvg } from "./diagrams/EcgWaveformSvg";
import { ArrowRightIcon, SearchIcon } from "./Icons";

export function EcgLibraryClient() {
  const searchId = useId();
  const categoryId = useId();
  const rhythmId = useId();

  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<string>("All");
  const [difficulty, setDifficulty] = useState<string>("All");

  const filtered = ECG_CASES.filter((item) => {
    const matchesCategory = category === "All" || item.category === category;
    const matchesDifficulty =
      difficulty === "All" || item.difficulty === difficulty;
    const q = query.trim().toLowerCase();
    const matchesQuery =
      !q ||
      item.title.toLowerCase().includes(q) ||
      item.rhythmType.toLowerCase().includes(q) ||
      item.summary.toLowerCase().includes(q);
    return matchesCategory && matchesDifficulty && matchesQuery;
  });

  return (
    <div>
      {/* Filter bar */}
      <div className="mb-8 grid grid-cols-1 gap-4 border border-border bg-surface p-5 md:grid-cols-12">
        <div className="md:col-span-6">
          <label
            htmlFor={searchId}
            className="mb-1.5 block text-sm font-semibold text-text-primary"
          >
            Search ECG strips
          </label>
          <div className="relative">
            <SearchIcon
              width={18}
              height={18}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary"
            />
            <input
              id={searchId}
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by rhythm, finding, or name"
              className="h-11 w-full border border-border bg-surface pl-10 pr-3 text-base text-text-primary transition-colors duration-150 ease-out placeholder:text-text-secondary/70 hover:border-text-secondary focus:border-border-strong"
            />
          </div>
        </div>

        <div className="md:col-span-3">
          <label
            htmlFor={categoryId}
            className="mb-1.5 block text-sm font-semibold text-text-primary"
          >
            Category
          </label>
          <select
            id={categoryId}
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="h-11 w-full border border-border bg-surface px-3 text-base text-text-primary hover:border-text-secondary focus:border-border-strong"
          >
            {ECG_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-3">
          <label
            htmlFor={rhythmId}
            className="mb-1.5 block text-sm font-semibold text-text-primary"
          >
            Difficulty
          </label>
          <select
            id={rhythmId}
            value={difficulty}
            onChange={(e) => setDifficulty(e.target.value)}
            className="h-11 w-full border border-border bg-surface px-3 text-base text-text-primary hover:border-text-secondary focus:border-border-strong"
          >
            <option value="All">All levels</option>
            <option value="Foundational">Foundational</option>
            <option value="Intermediate">Intermediate</option>
            <option value="Advanced">Advanced</option>
          </select>
        </div>
      </div>

      <p className="mb-4 text-sm text-text-secondary" aria-live="polite">
        Showing {filtered.length} of {ECG_CASES.length} reference ECG strips.
      </p>

      {filtered.length === 0 ? (
        <div className="border border-border bg-surface p-8 text-center">
          <p className="text-base text-text-primary">
            No ECG strips match your current filters.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setCategory("All");
              setDifficulty("All");
            }}
            className="prose-link mt-3 min-h-[44px] px-3 text-sm font-semibold"
          >
            Clear all filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((item) => (
            <Link
              key={item.slug}
              href={`/ecg-library/${item.slug}`}
              className="group flex h-full flex-col justify-between border border-border bg-surface p-5 no-underline transition-colors duration-150 ease-out hover:border-primary"
            >
              <div>
                <div className="mb-4 bg-background">
                  <EcgWaveformSvg
                    waveformId={item.waveformId}
                    title={item.title}
                    compact
                  />
                </div>
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <Badge variant="brand">{item.category}</Badge>
                  <span className="text-xs font-medium text-text-secondary">
                    {item.rate.split(" ")[0]} bpm
                  </span>
                </div>
                <h2 className="font-serif text-lg font-bold leading-snug text-text-primary underline-offset-4 group-hover:text-primary group-hover:underline">
                  {item.title}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-text-secondary">
                  {item.summary}
                </p>
              </div>
              <div className="mt-5 flex items-center gap-1.5 border-t border-border pt-3 text-sm font-semibold text-primary">
                <span>View interpretation</span>
                <ArrowRightIcon width={15} height={15} />
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
