"use client";

import Link from "next/link";
import { useId, useState } from "react";
import { ECHO_CASES, ECHO_VIEW_TYPES } from "@/content/echo";
import { Badge } from "./Badge";
import { EchoDiagramSvg } from "./diagrams/EchoDiagramSvg";
import { ArrowRightIcon, SearchIcon } from "./Icons";

export function EchoLibraryClient() {
  const searchId = useId();
  const viewTypeId = useId();
  const pathologyId = useId();

  const [query, setQuery] = useState("");
  const [viewType, setViewType] = useState<string>("All");
  const [pathology, setPathology] = useState<string>("All");

  const filtered = ECHO_CASES.filter((item) => {
    const matchesView = viewType === "All" || item.viewType === viewType;
    const matchesPathology =
      pathology === "All" || item.pathology === pathology;
    const q = query.trim().toLowerCase();
    const matchesQuery =
      !q ||
      item.title.toLowerCase().includes(q) ||
      item.acousticWindow.toLowerCase().includes(q) ||
      item.summary.toLowerCase().includes(q);
    return matchesView && matchesPathology && matchesQuery;
  });

  return (
    <div>
      <div className="mb-8 grid grid-cols-1 gap-4 border border-border bg-surface p-5 md:grid-cols-12">
        <div className="md:col-span-6">
          <label
            htmlFor={searchId}
            className="mb-1.5 block text-sm font-semibold text-text-primary"
          >
            Search echo views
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
              placeholder="Search by view, window, or parameter"
              className="h-11 w-full border border-border bg-surface pl-10 pr-3 text-base text-text-primary transition-colors duration-150 ease-out placeholder:text-text-secondary/70 hover:border-text-secondary focus:border-border-strong"
            />
          </div>
        </div>

        <div className="md:col-span-3">
          <label
            htmlFor={viewTypeId}
            className="mb-1.5 block text-sm font-semibold text-text-primary"
          >
            View type
          </label>
          <select
            id={viewTypeId}
            value={viewType}
            onChange={(e) => setViewType(e.target.value)}
            className="h-11 w-full border border-border bg-surface px-3 text-base text-text-primary hover:border-text-secondary focus:border-border-strong"
          >
            {ECHO_VIEW_TYPES.map((vt) => (
              <option key={vt} value={vt}>
                {vt}
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-3">
          <label
            htmlFor={pathologyId}
            className="mb-1.5 block text-sm font-semibold text-text-primary"
          >
            Category
          </label>
          <select
            id={pathologyId}
            value={pathology}
            onChange={(e) => setPathology(e.target.value)}
            className="h-11 w-full border border-border bg-surface px-3 text-base text-text-primary hover:border-text-secondary focus:border-border-strong"
          >
            <option value="All">All categories</option>
            <option value="Normal reference">Normal reference</option>
            <option value="Chamber assessment">Chamber assessment</option>
            <option value="Valvular disease">Valvular disease</option>
            <option value="Hemodynamics">Hemodynamics</option>
          </select>
        </div>
      </div>

      <p className="mb-4 text-sm text-text-secondary" aria-live="polite">
        Showing {filtered.length} of {ECHO_CASES.length} reference echo views.
      </p>

      {filtered.length === 0 ? (
        <div className="border border-border bg-surface p-8 text-center">
          <p className="text-base text-text-primary">
            No echo views match your current filters.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setViewType("All");
              setPathology("All");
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
              href={`/echo-library/${item.slug}`}
              className="group flex h-full flex-col justify-between border border-border bg-surface p-5 no-underline transition-colors duration-150 ease-out hover:border-primary"
            >
              <div>
                <div className="mb-4">
                  <EchoDiagramSvg
                    diagramId={item.diagramId}
                    title={item.title}
                  />
                </div>
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <Badge variant="brand">{item.viewType}</Badge>
                  <Badge variant="neutral">{item.pathology}</Badge>
                </div>
                <h2 className="font-serif text-lg font-bold leading-snug text-text-primary underline-offset-4 group-hover:text-primary group-hover:underline">
                  {item.title}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-text-secondary">
                  {item.summary}
                </p>
              </div>
              <div className="mt-5 flex items-center gap-1.5 border-t border-border pt-3 text-sm font-semibold text-primary">
                <span>View measurements</span>
                <ArrowRightIcon width={15} height={15} />
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
