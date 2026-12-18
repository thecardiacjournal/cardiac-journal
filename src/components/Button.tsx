import Link from "next/link";
import type { ButtonHTMLAttributes, ReactNode } from "react";

type Variant = "primary" | "secondary" | "tertiary";

interface BaseProps {
  variant?: Variant;
  children: ReactNode;
  className?: string;
}

const variantClasses: Record<Variant, string> = {
  primary:
    "bg-primary-bg text-text-on-primary border-2 border-primary-bg hover:bg-primary-bg-hover hover:border-primary-bg-hover active:bg-primary-pressed disabled:bg-border disabled:border-border disabled:text-text-secondary disabled:cursor-not-allowed",
  secondary:
    "bg-transparent text-primary border-2 border-primary hover:bg-primary-tint active:bg-primary-tint disabled:border-border disabled:text-text-secondary disabled:cursor-not-allowed",
  tertiary:
    "bg-transparent text-primary border-2 border-transparent px-0 hover:text-primary-hover hover:underline underline-offset-4 disabled:text-text-secondary disabled:cursor-not-allowed",
};

const sharedClasses =
  "inline-flex min-h-[44px] items-center justify-center gap-2 text-base font-semibold leading-none transition-colors duration-150 ease-out no-underline whitespace-nowrap";

export function Button({
  variant = "primary",
  className = "",
  children,
  ...props
}: BaseProps & ButtonHTMLAttributes<HTMLButtonElement>) {
  const padding = variant === "tertiary" ? "px-1 py-3" : "px-6 py-3";
  return (
    <button
      {...props}
      className={`${sharedClasses} ${padding} ${variantClasses[variant]} ${className}`}
    >
      {children}
    </button>
  );
}

export function ButtonLink({
  href,
  variant = "primary",
  className = "",
  children,
}: BaseProps & { href: string }) {
  const padding = variant === "tertiary" ? "px-1 py-3" : "px-6 py-3";
  return (
    <Link
      href={href}
      className={`${sharedClasses} ${padding} ${variantClasses[variant]} ${className}`}
    >
      {children}
    </Link>
  );
}
