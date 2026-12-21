"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Accordion, type AccordionItem } from "@/components/Accordion";
import { ArrowRightIcon, CloseIcon, SearchIcon } from "@/components/Icons";
import {
  FAQ_CATEGORIES,
  FAQS,
  type FaqCategory,
  type FaqItem,
} from "@/content/faqs";

const ALL_CATEGORY = "All" as const;
type CategoryFilter = typeof ALL_CATEGORY | FaqCategory;

function toAccordionItem(faq: FaqItem): AccordionItem {
  return {
    id: faq.id,
    title: faq.question,
    meta: faq.category,
    content: (
      <div className="space-y-2.5 text-text-secondary">
        <p>{faq.answer}</p>
        {faq.link &&
          (faq.link.href.startsWith("mailto:") ? (
            <a
              href={faq.link.href}
              className="prose-link inline-flex items-center gap-1.5 text-sm font-semibold"
            >
              <span>{faq.link.label}</span>
              <ArrowRightIcon width={14} height={14} />
            </a>
          ) : (
            <Link
              href={faq.link.href}
              className="prose-link inline-flex items-center gap-1.5 text-sm font-semibold"
            >
              <span>{faq.link.label}</span>
              <ArrowRightIcon width={14} height={14} />
            </Link>
          ))}
      </div>
    ),
  };
}

export function FaqExplorer() {
  const [query, setQuery] = useState("");
  const [activeCategory, setActiveCategory] =
    useState<CategoryFilter>(ALL_CATEGORY);

  const normalizedQuery = query.trim().toLowerCase();

  const filteredFaqs = useMemo(() => {
    return FAQS.filter((faq) => {
      const matchesCategory =
        activeCategory === ALL_CATEGORY || faq.category === activeCategory;
      if (!matchesCategory) return false;
      if (!normalizedQuery) return true;
      return (
        faq.question.toLowerCase().includes(normalizedQuery) ||
        faq.answer.toLowerCase().includes(normalizedQuery) ||
        faq.category.toLowerCase().includes(normalizedQuery)
      );
    });
  }, [activeCategory, normalizedQuery]);

  const groupedSections = useMemo(() => {
    const categoriesToShow =
      activeCategory === ALL_CATEGORY ? FAQ_CATEGORIES : [activeCategory];
    return categoriesToShow
      .map((category) => ({
        category,
        items: filteredFaqs.filter((faq) => faq.category === category),
      }))
      .filter((section) => section.items.length > 0);
  }, [activeCategory, filteredFaqs]);

  const filterOptions: readonly CategoryFilter[] = [
    ALL_CATEGORY,
    ...FAQ_CATEGORIES,
  ];

  const resetFilters = () => {
    setQuery("");
    setActiveCategory(ALL_CATEGORY);
  };

  return (
    <div className="space-y-8">
      {/* Search + Category Filter Bar */}
      <div className="border border-border bg-surface p-5 md:p-6">
        <label
          htmlFor="faq-search"
          className="overline-label block text-text-secondary"
        >
          Search questions
        </label>
        <div className="relative mt-2 flex items-center">
          <SearchIcon
            width={18}
            height={18}
            className="pointer-events-none absolute left-3.5 text-text-secondary"
          />
          <input
            id="faq-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search ECG Lab, mock tests, PYQs, syllabus, disclaimer…"
            className="min-h-[44px] w-full border border-border bg-background pl-11 pr-10 text-base text-text-primary placeholder:text-text-secondary/80 focus:border-primary"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Clear search"
              className="absolute right-2 inline-flex h-8 w-8 items-center justify-center text-text-secondary hover:text-primary"
            >
              <CloseIcon width={16} height={16} />
            </button>
          )}
        </div>

        <div
          role="group"
          aria-label="Filter FAQs by category"
          className="mt-4 flex flex-wrap gap-2"
        >
          {filterOptions.map((category) => {
            const isActive = activeCategory === category;
            const count =
              category === ALL_CATEGORY
                ? FAQS.length
                : FAQS.filter((f) => f.category === category).length;

            return (
              <button
                key={category}
                type="button"
                aria-pressed={isActive}
                onClick={() => setActiveCategory(category)}
                className={`inline-flex min-h-[38px] items-center gap-2 border px-3 py-1.5 text-sm font-medium transition-colors duration-150 ease-out ${
                  isActive
                    ? "border-primary-bg bg-primary-bg text-text-on-primary"
                    : "border-border bg-background text-text-primary hover:border-primary hover:text-primary"
                }`}
              >
                <span>{category}</span>
                <span
                  className={`text-xs ${
                    isActive ? "text-text-on-primary/85" : "text-text-secondary"
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        <p
          className="mt-4 text-xs text-text-secondary"
          aria-live="polite"
        >
          Showing {filteredFaqs.length} of {FAQS.length} questions
          {activeCategory !== ALL_CATEGORY ? ` in ${activeCategory}` : ""}
          {normalizedQuery ? ` matching “${query.trim()}”` : ""}.
        </p>
      </div>

      {/* Categorized FAQ Accordions */}
      {groupedSections.length === 0 ? (
        <div className="border border-border bg-surface p-8 text-center">
          <h2 className="font-serif text-xl">No matching questions found</h2>
          <p className="mt-2 text-sm text-text-secondary">
            Try a shorter keyword or reset your category filter to browse all{" "}
            {FAQS.length} FAQs.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-4 inline-flex min-h-[40px] items-center justify-center border-2 border-primary px-5 py-2 text-sm font-semibold text-primary hover:bg-primary-tint"
          >
            Reset filters
          </button>
        </div>
      ) : (
        groupedSections.map((section, idx) => (
          <section
            key={section.category}
            className="border border-border bg-surface p-6 md:p-8"
          >
            <div className="flex flex-wrap items-baseline justify-between gap-2 pb-3">
              <h2 className="font-serif text-xl md:text-2xl">
                {section.category}
              </h2>
              <span className="overline-label text-text-secondary">
                {section.items.length}{" "}
                {section.items.length === 1 ? "question" : "questions"}
              </span>
            </div>
            <Accordion
              items={section.items.map(toAccordionItem)}
              defaultOpenId={
                idx === 0 && !normalizedQuery
                  ? section.items[0]?.id
                  : undefined
              }
            />
          </section>
        ))
      )}
    </div>
  );
}
