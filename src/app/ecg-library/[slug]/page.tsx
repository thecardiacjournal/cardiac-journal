import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Badge } from "@/components/Badge";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { Callout } from "@/components/Callout";
import { DataTable } from "@/components/DataTable";
import { EcgWaveformSvg } from "@/components/diagrams/EcgWaveformSvg";
import { ArrowLeftIcon, ArrowRightIcon } from "@/components/Icons";
import { ZoomableViewer } from "@/components/ZoomableViewer";
import { ECG_CASES } from "@/content/ecg";

export function generateStaticParams() {
  return ECG_CASES.map((item) => ({ slug: item.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const item = ECG_CASES.find((c) => c.slug === slug);
  if (!item) return { title: "ECG case not found" };
  return {
    title: `${item.title} — ECG Library`,
    description: item.summary,
  };
}

export default async function EcgDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const index = ECG_CASES.findIndex((c) => c.slug === slug);
  if (index === -1) notFound();

  const ecg = ECG_CASES[index];
  const prev = index > 0 ? ECG_CASES[index - 1] : null;
  const next = index < ECG_CASES.length - 1 ? ECG_CASES[index + 1] : null;

  return (
    <div className="page-container py-10 md:py-14">
      <Breadcrumbs
        items={[
          { label: "ECG Library", href: "/ecg-library" },
          { label: ecg.title },
        ]}
      />

      <header className="mb-8 max-w-[780px]">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="brand">{ecg.category}</Badge>
          <Badge variant="neutral">{ecg.difficulty}</Badge>
          <span className="text-xs text-text-secondary">
            Last reviewed {ecg.lastReviewed}
          </span>
        </div>
        <h1 className="mt-4">{ecg.title}</h1>
        <p className="mt-3 text-[17px] leading-relaxed text-text-secondary">
          {ecg.summary}
        </p>
      </header>

      <ZoomableViewer label={ecg.leadShown} attribution={ecg.attribution}>
        <EcgWaveformSvg waveformId={ecg.waveformId} title={ecg.title} />
      </ZoomableViewer>

      <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="space-y-8 lg:col-span-7">
          <section className="border border-border bg-surface p-6">
            <h2>Key findings</h2>
            <ul className="mt-4 list-disc space-y-2 pl-5 text-base leading-relaxed text-text-primary">
              {ecg.keyFindings.map((finding) => (
                <li key={finding}>{finding}</li>
              ))}
            </ul>
          </section>

          <section className="border border-border bg-surface p-6">
            <h2>Systematic interpretation steps</h2>
            <ol className="mt-4 list-decimal space-y-3 pl-5 text-base leading-relaxed text-text-primary">
              {ecg.interpretationSteps.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
          </section>

          <Callout type="clinical-note" title="Clinical context">
            {ecg.clinicalContext}
          </Callout>
        </div>

        <aside className="lg:col-span-5">
          <DataTable
            caption="Measured parameters"
            columns={[
              { key: "parameter", label: "Parameter" },
              { key: "value", label: "Finding" },
            ]}
            rows={[
              { parameter: "Heart rate", value: ecg.rate },
              { parameter: "Regularity", value: ecg.regularity },
              { parameter: "P wave", value: ecg.pWave },
              { parameter: "PR interval", value: ecg.prInterval },
              { parameter: "QRS duration", value: ecg.qrsDuration },
              { parameter: "QTc interval", value: ecg.qtcInterval },
            ]}
          />
        </aside>
      </div>

      {/* Previous / Next navigation */}
      <nav
        aria-label="ECG strip navigation"
        className="mt-12 grid grid-cols-1 gap-4 border-t border-border pt-6 sm:grid-cols-2"
      >
        {prev ? (
          <Link
            href={`/ecg-library/${prev.slug}`}
            className="flex flex-col border border-border bg-surface p-4 no-underline transition-colors duration-150 ease-out hover:border-primary"
          >
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.06em] text-text-secondary">
              <ArrowLeftIcon width={14} height={14} />
              Previous strip
            </span>
            <span className="mt-1 font-serif text-base font-bold text-primary">
              {prev.title}
            </span>
          </Link>
        ) : (
          <div />
        )}

        {next ? (
          <Link
            href={`/ecg-library/${next.slug}`}
            className="flex flex-col items-end border border-border bg-surface p-4 text-right no-underline transition-colors duration-150 ease-out hover:border-primary"
          >
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.06em] text-text-secondary">
              Next strip
              <ArrowRightIcon width={14} height={14} />
            </span>
            <span className="mt-1 font-serif text-base font-bold text-primary">
              {next.title}
            </span>
          </Link>
        ) : (
          <div />
        )}
      </nav>
    </div>
  );
}
