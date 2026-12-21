"use client";

import Link from "next/link";
import { useEffect } from "react";
import { Button } from "@/components/Button";

export default function RouteError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Log minimal diagnostic metadata without leaking sensitive payloads.
    if (error.digest) {
      console.error("Page error digest:", error.digest);
    }
  }, [error.digest]);

  return (
    <div className="page-container py-16 md:py-24">
      <div className="mx-auto max-w-[600px] border border-border border-t-4 border-t-primary bg-surface p-8 md:p-10">
        <p className="overline-label text-primary">Temporary interruption</p>
        <h1 className="mt-2 text-2xl md:text-3xl">Something went wrong</h1>
        <p className="mt-4 text-base leading-relaxed text-text-secondary">
          We hit a temporary issue while loading this page. Your browser is
          safe, and retrying usually resolves the problem right away.
        </p>
        {error.digest && (
          <p className="mt-3 font-mono text-xs text-text-secondary">
            Reference ID: {error.digest}
          </p>
        )}
        <div className="mt-6 flex flex-wrap gap-3">
          <Button variant="primary" onClick={reset}>
            Try again
          </Button>
          <Link
            href="/"
            className="inline-flex min-h-[44px] items-center justify-center border-2 border-primary px-6 py-3 text-base font-semibold text-primary no-underline hover:bg-primary-tint"
          >
            Return Home
          </Link>
        </div>
      </div>
    </div>
  );
}
