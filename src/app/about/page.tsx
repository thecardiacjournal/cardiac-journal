import type { Metadata } from "next";
import Link from "next/link";
import { Accordion, type AccordionItem } from "@/components/Accordion";
import { Badge } from "@/components/Badge";
import { BrandLogo } from "@/components/BrandLogo";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { ButtonLink } from "@/components/Button";
import { Callout } from "@/components/Callout";
import {
  ActivityIcon,
  ArrowRightIcon,
  BookIcon,
  ClipboardCheckIcon,
  HeartWaveIcon,
  PlayIcon,
} from "@/components/Icons";
import { FEATURED_FAQS } from "@/content/faqs";
import {
  buildBreadcrumbSchema,
  buildFaqSchema,
  buildOrganizationSchema,
  serializeJsonLd,
} from "@/lib/seo";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "About",
  description:
    "Learn about The Cardiac Journal — a free academic hub for cardiac care technology students featuring cardiology notes, PYQs, ECG Lab, Echo Library, AI mock tests, 3D animations, academic standards, and FAQs.",
  keywords: [
    "about The Cardiac Journal",
    "cardiac care technology study hub",
    "free cardiology notes",
    "cardiology exam preparation",
    "ECG and echo learning platform",
    "cardiac technology FAQs",
  ],
  alternates: {
    canonical: "/about",
  },
  openGraph: {
    type: "website",
    url: `${SITE.url}/about`,
    siteName: SITE.name,
    title: `About | ${SITE.name}`,
    description:
      "Mission, syllabus coverage, editorial standards, and frequently asked questions for The Cardiac Journal.",
  },
  twitter: {
    card: "summary_large_image",
    title: `About | ${SITE.name}`,
    description:
      "Mission, syllabus coverage, editorial standards, and FAQs for cardiac care technology students.",
  },
};

const QUICK_STATS = [
  {
    value: "2",
    label: "Study Years",
    detail: "Second & Third Year B.Sc. CCT",
  },
  {
    value: "7",
    label: "Core Subjects",
    detail: "Notes, slides & PYQ guides",
  },
  {
    value: "39",
    label: "ECG Lab Rhythms",
    detail: "Live synthesized waveforms",
  },
  {
    value: "Free",
    label: "Open Access",
    detail: "No login or account needed",
  },
] as const;

const PLATFORM_PILLARS = [
  {
    title: "Cardiology Notes & PYQs",
    href: "/cardiology-notes",
    overline: "Core syllabus",
    description:
      "Year-wise handwritten notes, typed guides, lecture presentations, and repeated exam questions organized across all seven subjects.",
    Icon: BookIcon,
  },
  {
    title: "ECG Lab & Library",
    href: "/ecg-lab",
    overline: "Electrophysiology",
    description:
      "A 60 fps oscilloscope with measurement calipers paired with anonymized teaching strips and on-demand answer reveal.",
    Icon: ActivityIcon,
  },
  {
    title: "Echo Library",
    href: "/echo-library",
    overline: "Imaging",
    description:
      "Structured echocardiography views and interactive quiz cases covering normal anatomy, Doppler principles, and valvular pathology.",
    Icon: HeartWaveIcon,
  },
  {
    title: "AI Mock Tests",
    href: "/ai-mock-tests",
    overline: "Self-assessment",
    description:
      "Timed multiple-choice practice filtered by year and subject with clear AI-generated labels, instant grading, and answer review.",
    Icon: ClipboardCheckIcon,
  },
  {
    title: "Animation Lab",
    href: "/animation-lab",
    overline: "Visual learning",
    description:
      "Interactive 3D cardiac cycle simulation with valve dynamics, synchronized Lead II ECG, Wiggers curves, and conduction pathways.",
    Icon: PlayIcon,
  },
] as const;

const EDITORIAL_STANDARDS = [
  {
    title: "Generic-first drug naming",
    body: "Medications are referenced using standard generic names first so terminology aligns with university exams and textbooks.",
  },
  {
    title: "Expanded abbreviations & dual units",
    body: "Clinical abbreviations are written out on first use, and key measurements pair International System (SI) with conventional units where practical.",
  },
  {
    title: "Transparent AI labeling",
    body: "Practice questions assisted by AI carry an explicit AI-generated badge so students always know to cross-check explanations with primary references.",
  },
  {
    title: "Zero patient identifiers",
    body: "Every diagnostic strip and schematic is anonymized teaching material or original synthetic vector artwork free of names, dates of birth, or hospital IDs.",
  },
] as const;

const SECTION_LINKS = [
  { label: "Purpose & mission", href: "#mission" },
  { label: "What’s inside", href: "#whats-inside" },
  { label: "Who it is for", href: "#who-its-for" },
  { label: "Academic standards", href: "#standards" },
  { label: "Upcoming roadmap", href: "#roadmap" },
  { label: "FAQs", href: "#faq" },
  { label: "Contact", href: "#contact" },
] as const;

export default function AboutPage() {
  const faqAccordionItems: AccordionItem[] = FEATURED_FAQS.map((faq) => ({
    id: faq.id,
    title: faq.question,
    meta: faq.category,
    content: (
      <div className="space-y-2.5 text-text-secondary">
        <p>{faq.answer}</p>
        {faq.link &&
          (faq.link.href.startsWith("mailto:") ? (
            <a
              href={faq.link.href}
              className="prose-link inline-flex items-center gap-1.5 text-sm font-semibold"
            >
              <span>{faq.link.label}</span>
              <ArrowRightIcon width={14} height={14} />
            </a>
          ) : (
            <Link
              href={faq.link.href}
              className="prose-link inline-flex items-center gap-1.5 text-sm font-semibold"
            >
              <span>{faq.link.label}</span>
              <ArrowRightIcon width={14} height={14} />
            </Link>
          ))}
      </div>
    ),
  }));

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      buildOrganizationSchema(),
      {
        "@type": "AboutPage",
        "@id": `${SITE.url}/about#webpage`,
        url: `${SITE.url}/about`,
        name: `About ${SITE.name}`,
        description: metadata.description,
        isPartOf: { "@id": `${SITE.url}/#website` },
        about: { "@id": `${SITE.url}/#organization` },
      },
      buildBreadcrumbSchema([{ name: "About", href: "/about" }]),
      buildFaqSchema(FEATURED_FAQS),
    ],
  };

  return (
    <div className="page-container py-10 md:py-14">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }}
      />

      <Breadcrumbs items={[{ label: "About" }]} />

      {/* Editorial Hero Header */}
      <header className="border border-border border-t-4 border-t-primary bg-surface p-6 md:p-10 lg:p-12">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-[720px]">
            <BrandLogo className="h-12 w-auto md:h-14" />
            <p className="overline-label mt-6 text-primary">
              About the journal
            </p>
            <h1 className="mt-2">About {SITE.name}</h1>
            <p className="mt-4 text-[17px] leading-relaxed text-text-secondary">
              {SITE.name} is a calm, open-access educational hub built for
              cardiac care technology students and aspiring cardiovascular
              professionals—bringing structured notes, diagnostic libraries,
              interactive labs, and exam practice under one roof.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <ButtonLink href="/cardiology-notes" variant="primary">
              Explore Notes
            </ButtonLink>
            <ButtonLink href="#faq" variant="secondary">
              Read FAQs
            </ButtonLink>
          </div>
        </div>

        {/* At-a-glance Academic Stats Strip */}
        <dl className="mt-10 grid grid-cols-2 gap-4 border-t border-border pt-8 lg:grid-cols-4 lg:gap-6">
          {QUICK_STATS.map((stat) => (
            <div key={stat.label} className="border-l-2 border-l-primary pl-4">
              <dt className="overline-label text-text-secondary">
                {stat.label}
              </dt>
              <dd className="mt-1 font-serif text-3xl font-bold leading-none text-text-primary">
                {stat.value}
              </dd>
              <p className="mt-1.5 text-xs text-text-secondary">
                {stat.detail}
              </p>
            </div>
          ))}
        </dl>
      </header>

      {/* Main Content + Sticky Editorial Sidebar */}
      <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
        <div className="space-y-10 lg:col-span-8">
          {/* Mission */}
          <section
            id="mission"
            className="scroll-mt-24 border border-border bg-surface p-6 md:p-8"
          >
            <p className="overline-label text-primary">01 · Mission</p>
            <h2 className="mt-2 border-b border-border pb-3">
              Why we built {SITE.name}
            </h2>
            <div className="mt-4 space-y-4 text-base leading-[1.7] text-text-primary">
              <p>
                Cardiology study materials are frequently scattered across slide
                decks, handwritten notebooks, messaging groups, and dense
                reference manuals. Searching for the right rhythm strip or
                previous year paper wastes valuable revision time—especially
                right before university theory and viva exams.
              </p>
              <p className="text-text-secondary">
                This journal organizes year-wise study notes, previous year
                questions (PYQs), interactive electrocardiogram (ECG)
                waveforms, echocardiography (echo) quiz cases, timed practice
                mock tests, and 3D visual modules into a consistent, fast,
                distraction-free academic workspace. No paywalls, no accounts,
                and no clutter.
              </p>
            </div>
          </section>

          {/* What's Inside */}
          <section
            id="whats-inside"
            className="scroll-mt-24 border border-border bg-surface p-6 md:p-8"
          >
            <p className="overline-label text-primary">02 · Inside the hub</p>
            <h2 className="mt-2 border-b border-border pb-3">
              Core learning libraries &amp; tools
            </h2>
            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
              {PLATFORM_PILLARS.map(
                ({ title, href, overline, description, Icon }) => (
                  <Link
                    key={href}
                    href={href}
                    className="interactive-card group flex h-full flex-col justify-between border border-border bg-background p-5 no-underline"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="overline-label text-primary">
                          {overline}
                        </span>
                        <Icon
                          width={18}
                          height={18}
                          className="text-primary"
                        />
                      </div>
                      <h3 className="mt-3 font-serif text-lg font-bold text-text-primary underline-offset-4 group-hover:text-primary group-hover:underline">
                        {title}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-text-secondary">
                        {description}
                      </p>
                    </div>
                    <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-primary">
                      <span className="underline-offset-4 group-hover:underline">
                        Open section
                      </span>
                      <ArrowRightIcon
                        width={14}
                        height={14}
                        className="transition-transform duration-150 ease-out group-hover:translate-x-0.5"
                      />
                    </span>
                  </Link>
                )
              )}
              <div className="flex h-full flex-col justify-between border border-dashed border-border bg-background p-5">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="overline-label text-text-secondary">
                      Built-in assistant
                    </span>
                    <Badge variant="info" uppercase>
                      Always on
                    </Badge>
                  </div>
                  <h3 className="mt-3 font-serif text-lg font-bold text-text-primary">
                    Inaya Study Assistant
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-text-secondary">
                    Available from the corner button on every page for quick
                    concept revision, guided study prompts, and viva-style
                    recall practice.
                  </p>
                </div>
                <p className="mt-4 text-xs text-text-secondary">
                  Runs directly inside the journal with zero login.
                </p>
              </div>
            </div>
          </section>

          {/* Who It Is For */}
          <section
            id="who-its-for"
            className="scroll-mt-24 border border-border bg-surface p-6 md:p-8"
          >
            <p className="overline-label text-primary">03 · Audience</p>
            <h2 className="mt-2 border-b border-border pb-3">Who it is for</h2>
            <div className="mt-5 divide-y divide-border">
              <div className="py-4 first:pt-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-serif text-lg">
                    Second Year CCT students
                  </h3>
                  <Link
                    href="/cardiology-notes/second-year"
                    className="prose-link text-sm font-semibold"
                  >
                    4 subjects
                  </Link>
                </div>
                <p className="mt-2 text-[15px] leading-relaxed text-text-secondary">
                  Building foundations in applied pathology, microbiology,
                  12-lead ECG acquisition, clinical medicine, and cardiovascular
                  pharmacology.
                </p>
              </div>

              <div className="py-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-serif text-lg">
                    Third Year CCT students
                  </h3>
                  <Link
                    href="/cardiology-notes/third-year"
                    className="prose-link text-sm font-semibold"
                  >
                    3 papers
                  </Link>
                </div>
                <p className="mt-2 text-[15px] leading-relaxed text-text-secondary">
                  Mastering cardiac catheterization hemodynamics, Doppler
                  ultrasound physics, stress testing, and valvular severity
                  grading across Advance, Applied, and Clinical modules.
                </p>
              </div>

              <div className="py-4 last:pb-1">
                <h3 className="font-serif text-lg">
                  Allied cardiac educators &amp; trainees
                </h3>
                <p className="mt-2 text-[15px] leading-relaxed text-text-secondary">
                  Seeking concise, citation-friendly reference material,
                  synthesized rhythm demonstrations, and anonymized teaching
                  cases free of patient identifiers.
                </p>
              </div>
            </div>
          </section>

          {/* Editorial & Academic Standards */}
          <section
            id="standards"
            className="scroll-mt-24 border border-border bg-surface p-6 md:p-8"
          >
            <p className="overline-label text-primary">
              04 · Editorial standards
            </p>
            <h2 className="mt-2 border-b border-border pb-3">
              Academic accuracy &amp; privacy principles
            </h2>
            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
              {EDITORIAL_STANDARDS.map((item) => (
                <div
                  key={item.title}
                  className="border border-border border-l-4 border-l-primary bg-background p-4"
                >
                  <h3 className="font-sans text-[15px] font-semibold text-text-primary">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-text-secondary">
                    {item.body}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* Roadmap */}
          <section
            id="roadmap"
            className="scroll-mt-24 border border-border border-l-4 border-l-primary bg-surface p-6 md:p-8"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="overline-label text-primary">05 · New labs</p>
              <Badge variant="success" uppercase>
                Now live
              </Badge>
            </div>
            <h2 className="mt-2">
              Cath Lab Hemodynamics &amp; Clinical Trainers
            </h2>
            <p className="mt-3 text-[15px] leading-relaxed text-text-secondary">
              Explore our newest interactive modules: RA→Ao catheter pullback
              waveforms, synthesized heart sounds &amp; murmurs, 12-lead ECG
              axis &amp; STEMI territory mapping, echo acoustic windows, a full
              formula calculator suite, and offline SM-2 flashcards.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              {[
                { label: "Emergency & ICU", href: "/emergency-icu" },
                { label: "Cath Lab Trainer", href: "/cath-lab" },
                { label: "Heart Sounds Lab", href: "/heart-sounds" },
                { label: "Calculators", href: "/calculators" },
                { label: "Axis & Territory", href: "/ecg-axis" },
                { label: "Echo Windows", href: "/echo-windows" },
                { label: "Flashcards", href: "/flashcards" },
              ].map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="inline-flex min-h-[36px] items-center border border-border bg-background px-3 text-xs font-semibold text-text-primary no-underline hover:border-primary hover:text-primary"
                >
                  {item.label}
                </Link>
              ))}
            </div>
          </section>

          {/* Featured FAQs Preview */}
          <section
            id="faq"
            className="scroll-mt-24 border border-border bg-surface p-6 md:p-8"
          >
            <div className="flex flex-wrap items-end justify-between gap-4 border-b border-border pb-4">
              <div>
                <p className="overline-label text-primary">
                  06 · Frequently asked
                </p>
                <h2 className="mt-1.5">Common questions</h2>
              </div>
              <Link
                href="/faqs"
                className="prose-link inline-flex items-center gap-1.5 text-sm font-semibold"
              >
                <span>View all FAQs</span>
                <ArrowRightIcon width={14} height={14} />
              </Link>
            </div>

            <Accordion
              items={faqAccordionItems}
              defaultOpenId={FEATURED_FAQS[0]?.id}
              className="mt-2 border-t-0"
            />
          </section>
        </div>

        {/* Sticky Editorial Sidebar */}
        <aside className="space-y-6 lg:sticky lg:top-24 lg:col-span-4">
          <nav
            aria-label="On this page"
            className="border border-border bg-surface p-5"
          >
            <h2 className="overline-label font-sans text-text-secondary">
              On this page
            </h2>
            <ul className="mt-3 space-y-2 text-sm">
              {SECTION_LINKS.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    className="inline-flex items-center gap-2 text-text-primary underline-offset-4 hover:text-primary hover:underline"
                  >
                    <span
                      aria-hidden="true"
                      className="h-1 w-1 bg-primary"
                    />
                    <span>{link.label}</span>
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <section
            id="contact"
            className="scroll-mt-24 border border-border bg-surface p-5"
          >
            <p className="overline-label text-primary">Contact &amp; feedback</p>
            <h2 className="mt-2 text-lg">Suggest a topic or correction</h2>
            <p className="mt-2 text-sm leading-relaxed text-text-secondary">
              For syllabus suggestions, diagram corrections, answer-key reviews,
              or reference updates, email the editorial desk directly.
            </p>
            <a
              href={`mailto:${SITE.contactEmail}`}
              className="prose-link mt-3 inline-block break-all text-sm font-semibold"
            >
              {SITE.contactEmail}
            </a>
            <div className="mt-4 border-t border-border pt-4 text-xs text-text-secondary">
              <Link href="/faqs" className="prose-link font-semibold">
                Browse full FAQ directory
              </Link>
              <span className="mx-2 text-border">|</span>
              <Link href="/disclaimer" className="prose-link font-semibold">
                Disclaimer
              </Link>
            </div>
          </section>

          <Callout type="caution" title="Medical & educational disclaimer">
            <p className="text-sm">{SITE.disclaimerShort}</p>
            <p className="mt-2 text-sm">
              <Link href="/disclaimer" className="prose-link font-semibold">
                Read the full disclaimer
              </Link>
              .
            </p>
          </Callout>

          <div className="border border-border bg-surface px-5 py-4 text-xs text-text-secondary">
            <p>
              <strong className="font-semibold text-text-primary">
                Edition:
              </strong>{" "}
              {SITE.copyrightYear}
            </p>
            <p className="mt-1">
              <strong className="font-semibold text-text-primary">
                Last reviewed:
              </strong>{" "}
              {SITE.lastSiteReview}
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
