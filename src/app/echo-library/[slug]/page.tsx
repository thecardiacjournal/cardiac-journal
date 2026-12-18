import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Badge } from "@/components/Badge";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { DataTable } from "@/components/DataTable";
import { EchoDiagramSvg } from "@/components/diagrams/EchoDiagramSvg";
import { ArrowLeftIcon, ArrowRightIcon } from "@/components/Icons";
import { ZoomableViewer } from "@/components/ZoomableViewer";
import { ECHO_CASES } from "@/content/echo";

export function generateStaticParams() {
  return ECHO_CASES.map((item) => ({ slug: item.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const item = ECHO_CASES.find((c) => c.slug === slug);
  if (!item) return { title: "Echo view not found" };
  return {
    title: `${item.title} — Echo Library`,
    description: item.summary,
  };
}

export default async function EchoDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const index = ECHO_CASES.findIndex((c) => c.slug === slug);
  if (index === -1) notFound();

  const echo = ECHO_CASES[index];
  const prev = index > 0 ? ECHO_CASES[index - 1] : null;
  const next = index < ECHO_CASES.length - 1 ? ECHO_CASES[index + 1] : null;

  return (
    <div className="page-container py-10 md:py-14">
      <Breadcrumbs
        items={[
          { label: "Echo Library", href: "/echo-library" },
          { label: echo.title },
        ]}
      />

      <header className="mb-8 max-w-[780px]">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="brand">{echo.viewType}</Badge>
          <Badge variant="neutral">{echo.pathology}</Badge>
          <span className="text-xs text-text-secondary">
            Last reviewed {echo.lastReviewed}
          </span>
        </div>
        <h1 className="mt-4">{echo.title}</h1>
        <p className="mt-3 text-[17px] leading-relaxed text-text-secondary">
          {echo.summary}
        </p>
      </header>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <ZoomableViewer
            label={echo.viewType}
            attribution={echo.attribution}
          >
            <EchoDiagramSvg diagramId={echo.diagramId} title={echo.title} />
          </ZoomableViewer>
        </div>

        <aside className="space-y-6 lg:col-span-5">
          <div className="border border-border bg-surface p-5">
            <h2 className="font-sans text-sm font-semibold uppercase tracking-[0.06em] text-text-secondary">
              Acquisition settings
            </h2>
            <dl className="mt-3 space-y-3 text-sm">
              <div>
                <dt className="font-semibold text-text-primary">
                  Acoustic window
                </dt>
                <dd className="mt-0.5 text-text-secondary">
                  {echo.acousticWindow}
                </dd>
              </div>
              <div>
                <dt className="font-semibold text-text-primary">
                  Transducer / mode
                </dt>
                <dd className="mt-0.5 text-text-secondary">
                  {echo.probeFrequency}
                </dd>
              </div>
            </dl>
          </div>

          <DataTable
            caption="Reference measurements"
            columns={[
              { key: "parameter", label: "Parameter" },
              { key: "value", label: "Example", align: "right" },
              { key: "reference", label: "Normal range", align: "right" },
            ]}
            rows={echo.measurements.map((m) => ({
              parameter: m.parameter,
              value: m.value,
              reference: m.reference,
            }))}
          />
        </aside>
      </div>

      <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-2">
        <section className="border border-border bg-surface p-6">
          <h2>Key findings</h2>
          <ul className="mt-4 list-disc space-y-2 pl-5 text-base leading-relaxed text-text-primary">
            {echo.keyFindings.map((finding) => (
              <li key={finding}>{finding}</li>
            ))}
          </ul>
        </section>

        <section className="border border-border bg-surface p-6">
          <h2>Acquisition and interpretation steps</h2>
          <ol className="mt-4 list-decimal space-y-3 pl-5 text-base leading-relaxed text-text-primary">
            {echo.interpretationSteps.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
        </section>
      </div>

      <nav
        aria-label="Echo view navigation"
        className="mt-12 grid grid-cols-1 gap-4 border-t border-border pt-6 sm:grid-cols-2"
      >
        {prev ? (
          <Link
            href={`/echo-library/${prev.slug}`}
            className="flex flex-col border border-border bg-surface p-4 no-underline transition-colors duration-150 ease-out hover:border-primary"
          >
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.06em] text-text-secondary">
              <ArrowLeftIcon width={14} height={14} />
              Previous view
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
            href={`/echo-library/${next.slug}`}
            className="flex flex-col items-end border border-border bg-surface p-4 text-right no-underline transition-colors duration-150 ease-out hover:border-primary"
          >
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.06em] text-text-secondary">
              Next view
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
