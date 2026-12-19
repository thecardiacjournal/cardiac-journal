import { SITE } from "@/lib/site";

export function BrandLogo({
  sizeClass = "h-9 w-9",
  width = 36,
  height = 36,
  className = "",
  decorative = false,
}: {
  sizeClass?: string;
  width?: number;
  height?: number;
  className?: string;
  decorative?: boolean;
}) {
  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center overflow-hidden border border-border bg-[#070606] ${sizeClass} ${className}`}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/logo.svg"
        alt={decorative ? "" : `${SITE.name} logo`}
        width={width}
        height={height}
        aria-hidden={decorative || undefined}
        className="h-full w-full object-contain"
      />
    </span>
  );
}
