import Link from "next/link";
import { BrandLogo } from "@/components/BrandLogo";
import {
  EXAM_PREP_LINKS,
  NOTES_HIERARCHY,
  SITE,
} from "@/lib/site";

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-footer-border bg-footer-bg text-footer-text">
      <div className="page-container py-12 lg:py-16">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-12">
          {/* Brand column */}
          <div className="lg:col-span-4">
            <Link
              href="/"
              aria-label={SITE.name}
              className="inline-flex items-center no-underline transition-opacity duration-150 ease-out hover:opacity-90"
            >
              <BrandLogo onDark className="h-11 w-auto sm:h-12" />
            </Link>
            <p className="mt-3 max-w-xs text-sm leading-relaxed text-footer-muted">
              {SITE.tagline}. Structured academic resources, diagnostic
              libraries, and examination practice for cardiac care technology
              students.
            </p>
            <p className="overline-label mt-5 text-footer-muted">
              Advancing cardiac learning
            </p>
          </div>

          {/* Notes column */}
          <div className="lg:col-span-3">
            <h2 className="overline-label mb-4 font-sans text-footer-muted">
              Notes
            </h2>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link
                  href="/cardiology-notes"
                  className="text-footer-text underline-offset-4 hover:text-primary-tint hover:underline"
                >
                  Cardiology Notes
                </Link>
              </li>
              {NOTES_HIERARCHY.map((group) => (
                <li key={group.year}>
                  <Link
                    href={group.href}
                    className="text-footer-text underline-offset-4 hover:text-primary-tint hover:underline"
                  >
                    {group.year}
                  </Link>
                </li>
              ))}
              {EXAM_PREP_LINKS.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-footer-muted underline-offset-4 hover:text-primary-tint hover:underline"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Libraries column */}
          <div className="lg:col-span-2">
            <h2 className="overline-label mb-4 font-sans text-footer-muted">
              Libraries
            </h2>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link
                  href="/ecg-lab"
                  className="text-footer-text underline-offset-4 hover:text-primary-tint hover:underline"
                >
                  ECG Lab
                </Link>
              </li>
              <li>
                <Link
                  href="/ecg-library"
                  className="text-footer-text underline-offset-4 hover:text-primary-tint hover:underline"
                >
                  ECG Library
                </Link>
              </li>
              <li>
                <Link
                  href="/echo-library"
                  className="text-footer-text underline-offset-4 hover:text-primary-tint hover:underline"
                >
                  Echo Library
                </Link>
              </li>
              <li>
                <Link
                  href="/animation-lab"
                  className="text-footer-text underline-offset-4 hover:text-primary-tint hover:underline"
                >
                  Animation Lab
                </Link>
              </li>
              <li>
                <Link
                  href="/heart-sounds"
                  className="text-footer-text underline-offset-4 hover:text-primary-tint hover:underline"
                >
                  Heart Sounds Lab
                </Link>
              </li>
              <li>
                <Link
                  href="/cath-lab"
                  className="text-footer-text underline-offset-4 hover:text-primary-tint hover:underline"
                >
                  Cath Lab Trainer
                </Link>
              </li>
              <li>
                <Link
                  href="/ecg-axis"
                  className="text-footer-text underline-offset-4 hover:text-primary-tint hover:underline"
                >
                  ECG Axis &amp; Territory
                </Link>
              </li>
              <li>
                <Link
                  href="/echo-windows"
                  className="text-footer-text underline-offset-4 hover:text-primary-tint hover:underline"
                >
                  Echo Windows
                </Link>
              </li>
            </ul>
          </div>

          {/* Practice & About columns */}
          <div className="lg:col-span-3">
            <h2 className="overline-label mb-4 font-sans text-footer-muted">
              Practice &amp; About
            </h2>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link
                  href="/ai-mock-tests"
                  className="text-footer-text underline-offset-4 hover:text-primary-tint hover:underline"
                >
                  AI Mock Tests
                </Link>
              </li>
              <li>
                <Link
                  href="/flashcards"
                  className="text-footer-text underline-offset-4 hover:text-primary-tint hover:underline"
                >
                  Flashcards (SM-2)
                </Link>
              </li>
              <li>
                <Link
                  href="/calculators"
                  className="text-footer-text underline-offset-4 hover:text-primary-tint hover:underline"
                >
                  Calculators Suite
                </Link>
              </li>
              <li>
                <Link
                  href="/emergency-icu"
                  className="text-footer-text underline-offset-4 hover:text-primary-tint hover:underline"
                >
                  Emergency &amp; ICU Guide
                </Link>
              </li>
              <li>
                <Link
                  href="/dashboard"
                  className="text-footer-text underline-offset-4 hover:text-primary-tint hover:underline"
                >
                  All 18 Labs &amp; Dashboard
                </Link>
              </li>
              <li>
                <Link
                  href="/about"
                  className="text-footer-text underline-offset-4 hover:text-primary-tint hover:underline"
                >
                  About
                </Link>
              </li>
              <li>
                <Link
                  href="/faqs"
                  className="text-footer-text underline-offset-4 hover:text-primary-tint hover:underline"
                >
                  FAQs
                </Link>
              </li>
              <li>
                <Link
                  href="/disclaimer"
                  className="text-footer-muted underline-offset-4 hover:text-primary-tint hover:underline"
                >
                  Medical &amp; educational disclaimer
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 border-t border-footer-border pt-6 text-xs leading-relaxed text-footer-muted">
          <p className="max-w-3xl">
            <strong className="font-semibold text-footer-text">
              Educational notice:
            </strong>{" "}
            {SITE.disclaimerShort}{" "}
            <Link
              href="/disclaimer"
              className="text-footer-text underline underline-offset-4 hover:text-primary-tint"
            >
              Read full disclaimer
            </Link>
            .
          </p>
          <p className="mt-3 text-footer-subtle">
            &copy; {SITE.copyrightYear} {SITE.name}. Last reviewed{" "}
            {SITE.lastSiteReview}.
          </p>
        </div>
      </div>
    </footer>
  );
}
