import type { ReactNode } from "react";

type BadgeVariant = "brand" | "neutral" | "success" | "warning" | "error" | "info";

const variantStyles: Record<BadgeVariant, string> = {
  brand: "bg-primary-tint text-primary border border-primary/20",
  neutral: "bg-background text-text-secondary border border-border",
  success: "bg-success-tint text-success border border-success/25",
  warning: "bg-warning-tint text-warning border border-warning/25",
  error: "bg-error-tint text-error border border-error/25",
  info: "bg-info-tint text-info border border-info/25",
};

export function Badge({
  children,
  variant = "brand",
  uppercase = false,
  className = "",
}: {
  children: ReactNode;
  variant?: BadgeVariant;
  uppercase?: boolean;
  className?: string;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2 py-1 text-xs font-semibold leading-none ${
        uppercase ? "uppercase tracking-[0.06em]" : ""
      } ${variantStyles[variant]} ${className}`}
    >
      {children}
    </span>
  );
}
