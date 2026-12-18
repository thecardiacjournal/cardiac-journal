import Link from "next/link";
import { ButtonLink } from "@/components/Button";

export default function NotFound() {
  return (
    <div className="page-container py-20 md:py-28">
      <div className="max-w-[600px] border border-border bg-surface p-8 md:p-10">
        <p className="overline-label text-primary">404 — Page not found</p>
        <h1 className="mt-3">This page could not be found</h1>
        <p className="mt-4 text-base leading-relaxed text-text-secondary">
          The link may have moved or the URL may be incomplete. You can return
          to the home page or browse the Cardiology Notes library directly.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <ButtonLink href="/" variant="primary">
            Go to Home
          </ButtonLink>
          <ButtonLink href="/cardiology-notes" variant="secondary">
            Browse Cardiology Notes
          </ButtonLink>
        </div>
        <p className="mt-6 text-sm text-text-secondary">
          Looking for ECG strips? Visit the{" "}
          <Link href="/ecg-library" className="prose-link">
            ECG Library
          </Link>
          .
        </p>
      </div>
    </div>
  );
}
