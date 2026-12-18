import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowRightIcon } from "./Icons";

export function SectionCard({
  href,
  overline,
  title,
  description,
  ctaLabel = "Open section",
  badge,
}: {
  href: string;
  overline: string;
  title: string;
  description: string;
  ctaLabel?: string;
  badge?: ReactNode;
}) {
  return (
    <Link
      href={href}
      className="group flex h-full flex-col justify-between border border-border bg-surface p-6 no-underline transition-colors duration-150 ease-out hover:border-primary"
    >
      <div>
        <div className="mb-4 flex items-center justify-between gap-2">
          <span className="overline-label text-primary">{overline}</span>
          {badge}
        </div>
        <h3 className="font-serif text-xl font-bold leading-snug text-text-primary underline-offset-4 group-hover:text-primary group-hover:underline">
          {title}
        </h3>
        <p className="mt-3 text-[15px] leading-relaxed text-text-secondary">
          {description}
        </p>
      </div>
      <div className="mt-6 flex items-center gap-2 text-sm font-semibold text-primary">
        <span className="group-hover:underline underline-offset-4">
          {ctaLabel}
        </span>
        <ArrowRightIcon
          width={16}
          height={16}
          className="transition-transform duration-150 ease-out group-hover:translate-x-0.5"
        />
      </div>
    </Link>
  );
}
