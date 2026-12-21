import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { ButtonLink } from "@/components/Button";
import { Callout } from "@/components/Callout";
import { FaqExplorer } from "@/components/FaqExplorer";
import { FAQS } from "@/content/faqs";
import {
  buildBreadcrumbSchema,
  buildFaqSchema,
  buildOrganizationSchema,
  serializeJsonLd,
} from "@/lib/seo";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Frequently Asked Questions (FAQs)",
  description:
    "Answers to common questions about The Cardiac Journal: free cardiology notes, Second & Third Year CCT syllabus, PYQs, ECG Lab, Echo Library, AI Mock Tests, Inaya assistant, privacy, and medical disclaimer.",
  keywords: [
    "The Cardiac Journal FAQ",
    "cardiac care technology FAQ",
    "free cardiology notes questions",
    "ECG Lab oscilloscope help",
    "Echo Library quiz FAQ",
    "AI Mock Tests cardiology",
  ],
  alternates: {
    canonical: "/faqs",
  },
  openGraph: {
    type: "website",
    url: `${SITE.url}/faqs`,
    siteName: SITE.name,
    title: `Frequently Asked Questions (FAQs) | ${SITE.name}`,
    description:
      "Search and browse answers about notes, exam prep, ECG & Echo libraries, AI mock tests, 3D animations, and academic standards.",
  },
  twitter: {
    card: "summary_large_image",
    title: `FAQs | ${SITE.name}`,
    description:
      "Answers about The Cardiac Journal's free cardiology study notes, ECG Lab, Echo Library, and mock tests.",
  },
};

export default function FaqsPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      buildOrganizationSchema(),
      {
        "@type": "WebPage",
        "@id": `${SITE.url}/faqs#webpage`,
        url: `${SITE.url}/faqs`,
        name: `Frequently Asked Questions | ${SITE.name}`,
        description: metadata.description,
        isPartOf: { "@id": `${SITE.url}/#website` },
      },
      buildBreadcrumbSchema([{ name: "FAQs", href: "/faqs" }]),
      buildFaqSchema(FAQS),
    ],
  };

  return (
    <div className="page-container py-10 md:py-14">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }}
      />

      <Breadcrumbs items={[{ label: "FAQs" }]} />

      <header className="mb-8 border border-border border-t-4 border-t-primary bg-surface p-6 md:p-10">
        <p className="overline-label text-primary">Help &amp; overview</p>
        <h1 className="mt-2">Frequently Asked Questions</h1>
        <p className="mt-4 max-w-[720px] text-[17px] leading-relaxed text-text-secondary">
          Clear answers about using {SITE.name}, syllabus coverage for Second
          and Third Year cardiac care technology students, diagnostic libraries,
          AI-generated practice questions, and our educational standards.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <ButtonLink href="/cardiology-notes" variant="primary">
            Browse Cardiology Notes
          </ButtonLink>
          <ButtonLink href="/about" variant="secondary">
            About the Journal
          </ButtonLink>
        </div>
      </header>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
        <div className="lg:col-span-8">
          <FaqExplorer />
        </div>

        <aside className="space-y-6 lg:sticky lg:top-24 lg:col-span-4">
          <section className="border border-border bg-surface p-5">
            <p className="overline-label text-primary">Still have a question?</p>
            <h2 className="mt-2 text-lg">Contact the editorial desk</h2>
            <p className="mt-2 text-sm leading-relaxed text-text-secondary">
              Spotted an error in a note or answer key, or want to suggest a
              cardiology topic? Send a brief email with the page title.
            </p>
            <a
              href={`mailto:${SITE.contactEmail}`}
              className="prose-link mt-3 inline-block break-all text-sm font-semibold"
            >
              {SITE.contactEmail}
            </a>
          </section>

          <section className="border border-border bg-surface p-5">
            <h2 className="overline-label font-sans text-text-secondary">
              Popular sections
            </h2>
            <ul className="mt-3 space-y-2.5 text-sm">
              <li>
                <Link
                  href="/cardiology-notes"
                  className="prose-link font-medium"
                >
                  Cardiology Notes (7 subjects)
                </Link>
              </li>
              <li>
                <Link href="/ecg-lab" className="prose-link font-medium">
                  ECG Lab (39 live rhythms)
                </Link>
              </li>
              <li>
                <Link href="/echo-library" className="prose-link font-medium">
                  Echo Library &amp; Quiz
                </Link>
              </li>
              <li>
                <Link href="/ai-mock-tests" className="prose-link font-medium">
                  AI Mock Tests
                </Link>
              </li>
              <li>
                <Link href="/animation-lab" className="prose-link font-medium">
                  3D Animation Lab
                </Link>
              </li>
            </ul>
          </section>

          <Callout type="caution" title="Educational notice">
            <p className="text-sm">{SITE.disclaimerShort}</p>
            <p className="mt-2 text-sm">
              <Link href="/disclaimer" className="prose-link font-semibold">
                Read the full disclaimer
              </Link>
              .
            </p>
          </Callout>
        </aside>
      </div>
    </div>
  );
}
