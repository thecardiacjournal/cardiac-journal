import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { Callout } from "@/components/Callout";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Medical & Educational Disclaimer",
  description:
    "Educational purpose, clinical disclaimer, AI-generated content policy, and patient privacy notice for The Cardiac Journal.",
  alternates: {
    canonical: "/disclaimer",
  },
};

export default function DisclaimerPage() {
  return (
    <div className="page-container py-10 md:py-14">
      <Breadcrumbs items={[{ label: "Medical & Educational Disclaimer" }]} />

      <article className="max-w-[720px] border border-border bg-surface p-6 md:p-10">
        <p className="overline-label text-primary">Policy &amp; standards</p>
        <h1 className="mt-3">Medical &amp; educational disclaimer</h1>

        <Callout type="caution" title="Not for clinical care" className="mt-6">
          {SITE.disclaimerShort} Always verify clinical decisions against
          current peer-reviewed guidelines, supervising clinicians, and
          institutional protocols.
        </Callout>

        <div className="mt-8 space-y-8 text-base leading-[1.65] text-text-primary">
          <section>
            <h2 className="border-b border-border pb-2">Educational purpose</h2>
            <p className="mt-3">
              All notes, tables, diagrams, electrocardiogram (ECG) strips,
              echocardiography (echo) schematics, animations, and examination
              questions published on {SITE.name} are created solely for academic
              study and university examination preparation.
            </p>
          </section>

          <section>
            <h2 className="border-b border-border pb-2">AI-generated practice questions</h2>
            <p className="mt-3">
              Questions inside the{" "}
              <Link href="/ai-mock-tests" className="prose-link">
                AI Mock Tests
              </Link>{" "}
              section are explicitly marked with an &ldquo;AI-generated&rdquo;
              badge so students always know their origin. Although written to
              align with standard textbooks, AI-assisted content can contain
              omissions or errors; please cross-check explanations with primary
              sources.
            </p>
          </section>

          <section>
            <h2 className="border-b border-border pb-2">Patient privacy</h2>
            <p className="mt-3">
              No patient-identifiable data is published anywhere on this site.
              All ECG strips and echo diagrams are original synthetic vector
              schematics containing zero names, dates of birth, or hospital
              identifiers.
            </p>
          </section>

          <section>
            <h2 className="border-b border-border pb-2">Units, drug names, and sources</h2>
            <p className="mt-3">
              Where practical, drug names are written generically first, clinical
              abbreviations are spelled out on first use, and measurements
              present International System of Units (SI) alongside conventional
              clinical units. Each study page displays its textbook or guideline
              sources and a &ldquo;Last reviewed&rdquo; date.
            </p>
          </section>
        </div>

        <p className="mt-8 border-t border-border pt-4 text-xs text-text-secondary">
          Last reviewed {SITE.lastSiteReview}.
        </p>
      </article>
    </div>
  );
}
