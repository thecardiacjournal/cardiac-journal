import Link from "next/link";
import {
  EXAM_PREP_LINKS,
  NOTES_HIERARCHY,
  SITE,
} from "@/lib/site";

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-border-strong bg-text-primary text-background">
      <div className="page-container py-12 lg:py-16">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-12">
          {/* Brand column */}
          <div className="lg:col-span-4">
            <Link
              href="/"
              className="font-serif text-xl font-bold text-background no-underline hover:text-primary-tint"
            >
              {SITE.name}
            </Link>
            <p className="mt-3 max-w-xs text-sm leading-relaxed text-[#D4D4D4]">
              {SITE.tagline}. Structured academic resources, diagnostic
              libraries, and examination practice for cardiac care technology
              students.
            </p>
            <p className="overline-label mt-5 text-[#D4D4D4]">
              Advancing cardiac learning
            </p>
          </div>

          {/* Notes column */}
          <div className="lg:col-span-3">
            <h2 className="overline-label mb-4 font-sans text-[#D4D4D4]">
              Notes
            </h2>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link
                  href="/cardiology-notes"
                  className="text-background underline-offset-4 hover:text-primary-tint hover:underline"
                >
                  Cardiology Notes
                </Link>
              </li>
              {NOTES_HIERARCHY.map((group) => (
                <li key={group.year}>
                  <Link
                    href={group.href}
                    className="text-background underline-offset-4 hover:text-primary-tint hover:underline"
                  >
                    {group.year}
                  </Link>
                </li>
              ))}
              {EXAM_PREP_LINKS.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-[#D4D4D4] underline-offset-4 hover:text-primary-tint hover:underline"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Libraries column */}
          <div className="lg:col-span-2">
            <h2 className="overline-label mb-4 font-sans text-[#D4D4D4]">
              Libraries
            </h2>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link
                  href="/ecg-library"
                  className="text-background underline-offset-4 hover:text-primary-tint hover:underline"
                >
                  ECG Library
                </Link>
              </li>
              <li>
                <Link
                  href="/echo-library"
                  className="text-background underline-offset-4 hover:text-primary-tint hover:underline"
                >
                  Echo Library
                </Link>
              </li>
              <li>
                <Link
                  href="/animation-lab"
                  className="text-background underline-offset-4 hover:text-primary-tint hover:underline"
                >
                  Animation Lab
                </Link>
              </li>
            </ul>
          </div>

          {/* Practice & About columns */}
          <div className="lg:col-span-3">
            <h2 className="overline-label mb-4 font-sans text-[#D4D4D4]">
              Practice &amp; About
            </h2>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link
                  href="/ai-mock-tests"
                  className="text-background underline-offset-4 hover:text-primary-tint hover:underline"
                >
                  AI Mock Tests
                </Link>
              </li>
              <li>
                <Link
                  href="/about"
                  className="text-background underline-offset-4 hover:text-primary-tint hover:underline"
                >
                  About
                </Link>
              </li>
              <li>
                <Link
                  href="/disclaimer"
                  className="text-[#D4D4D4] underline-offset-4 hover:text-primary-tint hover:underline"
                >
                  Medical &amp; educational disclaimer
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 border-t border-[#3A3A3A] pt-6 text-xs leading-relaxed text-[#D4D4D4]">
          <p className="max-w-3xl">
            <strong className="font-semibold text-background">
              Educational notice:
            </strong>{" "}
            {SITE.disclaimerShort}{" "}
            <Link
              href="/disclaimer"
              className="text-background underline underline-offset-4 hover:text-primary-tint"
            >
              Read full disclaimer
            </Link>
            .
          </p>
          <p className="mt-3 text-[#B8B8B8]">
            &copy; {SITE.copyrightYear} {SITE.name}. Last reviewed{" "}
            {SITE.lastSiteReview}.
          </p>
        </div>
      </div>
    </footer>
  );
}
