import type { Metadata } from "next";
import Link from "next/link";
import { Badge } from "@/components/Badge";
import { BrandLogo } from "@/components/BrandLogo";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { Callout } from "@/components/Callout";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "About",
  description:
    "Learn about The Cardiac Journal, its mission for cardiac care technology students, academic standards, and educational disclaimer.",
};

export default function AboutPage() {
  return (
    <div className="page-container py-10 md:py-14">
      <Breadcrumbs items={[{ label: "About" }]} />

      <article className="max-w-[720px] border border-border bg-surface p-6 md:p-10">
        <div className="flex flex-wrap items-center gap-4">
          <BrandLogo sizeClass="h-16 w-16 md:h-20 md:w-20" width={80} height={80} />
          <div>
            <p className="overline-label text-primary">About the journal</p>
            <h1 className="mt-1">About {SITE.name}</h1>
          </div>
        </div>
        <p className="mt-4 text-[17px] leading-relaxed text-text-secondary">
          {SITE.name} is a structured, calm educational hub built for cardiac
          care technology students and aspiring cardiovascular professionals.
        </p>

        <section className="mt-10 space-y-4">
          <h2 className="border-b border-border pb-2">Purpose of the site</h2>
          <p className="text-base leading-[1.65] text-text-primary">
            Cardiology study materials are frequently scattered across slide
            decks, handwritten notebooks, and dense reference manuals. This
            journal brings together year-wise study notes, previous year
            questions (PYQs), anonymized electrocardiogram (ECG) cases,
            echocardiography (echo) images and quiz cases, practice mock tests,
            and upcoming visual learning modules under one consistent academic
            structure.
          </p>
        </section>

        <section className="mt-10 space-y-4">
          <h2 className="border-b border-border pb-2">Who it is for</h2>
          <ul className="list-disc space-y-2 pl-5 text-base leading-[1.65] text-text-primary">
            <li>
              <strong>Second Year students:</strong> building foundations in
              applied pathology, microbiology, 12-lead ECG acquisition,
              clinical medicine, and cardiovascular pharmacology.
            </li>
            <li>
              <strong>Third Year students:</strong> mastering cardiac
              catheterization hemodynamics, Doppler ultrasound physics, stress
              testing, and valvular severity grading.
            </li>
            <li>
              <strong>Allied cardiac educators &amp; trainees:</strong> seeking
              concise, citation-friendly reference material and anonymized
              teaching cases free of patient identifiers.
            </li>
          </ul>
        </section>

        <section className="mt-10 border border-border border-l-4 border-l-primary bg-background p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg">Coming to the Journal: Cath Lab Case Studies</h2>
            <Badge variant="neutral" uppercase>
              In development
            </Badge>
          </div>
          <p className="mt-2 text-[15px] leading-relaxed text-text-secondary">
            An upcoming clinical space focused on catheterization laboratory
            cases, procedural workflows, pressure waveforms, and angiographic
            anatomy.
          </p>
        </section>

        <section className="mt-10 space-y-3">
          <h2 className="border-b border-border pb-2">Contact</h2>
          <p className="text-base leading-[1.65] text-text-primary">
            For syllabus suggestions, corrections, or reference updates, reach
            out to{" "}
            <a href={`mailto:${SITE.contactEmail}`} className="prose-link">
              {SITE.contactEmail}
            </a>
            .
          </p>
        </section>

        <Callout type="caution" title="Medical and educational disclaimer" className="mt-10">
          <p>{SITE.disclaimerShort}</p>
          <p className="mt-2">
            <Link href="/disclaimer" className="prose-link font-semibold">
              Read the full medical and educational disclaimer
            </Link>
            .
          </p>
        </Callout>

        <p className="mt-8 border-t border-border pt-4 text-xs text-text-secondary">
          Last reviewed {SITE.lastSiteReview}.
        </p>
      </article>
    </div>
  );
}
