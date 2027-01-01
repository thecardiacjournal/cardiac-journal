import Link from "next/link";
import { LABS_NAV_GROUPS } from "@/lib/site";
import { ArrowLeftIcon, ArrowRightIcon } from "./Icons";

/**
 * Reusable cross-navigation footer strip shown on every interactive lab page so
 * students can jump smoothly to sibling tools in the same group or open the
 * full Study Dashboard directory without hunting through the header.
 */
export function LabQuickNav({ currentHref }: { currentHref: string }) {
  const currentGroup =
    LABS_NAV_GROUPS.find((g) =>
      g.items.some((item) => item.href === currentHref)
    ) ?? LABS_NAV_GROUPS[0];

  const siblings = currentGroup.items.filter(
    (item) => item.href !== currentHref
  );

  return (
    <nav
      aria-label="Related interactive labs"
      className="no-print mt-12 border border-border border-t-4 border-t-primary bg-surface p-5 md:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
        <div>
          <p className="overline-label text-primary">
            Continue exploring · {currentGroup.heading}
          </p>
          <p className="mt-1 text-sm text-text-secondary">
            Jump directly to related bedside labs, trainers, or your Study
            Dashboard.
          </p>
        </div>
        <Link
          href="/dashboard"
          className="inline-flex min-h-[38px] items-center gap-1.5 border border-primary bg-primary-tint px-3.5 text-xs font-semibold text-primary no-underline hover:bg-primary-bg hover:text-text-on-primary"
        >
          <ArrowLeftIcon width={13} height={13} />
          <span>All 18 Labs &amp; Dashboard</span>
        </Link>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
        {siblings.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="interactive-card group flex items-center justify-between gap-2 border border-border bg-background px-4 py-3 text-sm font-semibold text-text-primary no-underline hover:text-primary"
          >
            <div className="min-w-0">
              <span className="overline-label block text-[10px] text-primary">
                {item.tag}
              </span>
              <span className="block truncate">{item.label}</span>
            </div>
            <ArrowRightIcon
              width={14}
              height={14}
              className="shrink-0 text-primary transition-transform duration-150 group-hover:translate-x-0.5"
            />
          </Link>
        ))}
      </div>
    </nav>
  );
}
