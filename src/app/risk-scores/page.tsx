import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { LabQuickNav } from "@/components/LabQuickNav";
import { RiskScoresClient } from "@/components/RiskScoresClient";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Clinical Risk Score Suite",
  description:
    "Interactive cardiology risk scores: CHA2DS2-VASc, HAS-BLED, TIMI (UA/NSTEMI), Wells PE, Killip classification, NYHA class, and SCAI cardiogenic shock stages.",
  alternates: { canonical: "/risk-scores" },
  openGraph: {
    type: "website",
    url: `${SITE.url}/risk-scores`,
    siteName: SITE.name,
    title: `Clinical Risk Score Suite | ${SITE.name}`,
    description:
      "CHA2DS2-VASc, HAS-BLED, TIMI, Wells PE, Killip, NYHA, and SCAI shock calculators.",
  },
};

export default function RiskScoresPage() {
  return (
    <div className="page-container py-10 md:py-14">
      <Breadcrumbs items={[{ label: "Clinical Risk Scores" }]} />
      <header className="mb-8 max-w-[760px]">
        <p className="overline-label text-primary">Bedside stratification</p>
        <h1 className="mt-2">Clinical Risk Score Suite</h1>
        <p className="mt-4 text-[17px] leading-relaxed text-text-secondary">
          Instant offline-ready calculators for AFib stroke/bleed risk, ACS,
          pulmonary embolism, heart failure, and cardiogenic shock grading.
        </p>
      </header>
      <RiskScoresClient />
      <LabQuickNav currentHref="/risk-scores" />
    </div>
  );
}
