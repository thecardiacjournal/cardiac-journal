import type { Metadata } from "next";
import { AxisTerritoryClient } from "@/components/AxisTerritoryClient";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { LabQuickNav } from "@/components/LabQuickNav";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "12-Lead ECG Axis & Coronary Territory Wheel",
  description:
    "Interactive hexaxial QRS axis wheel (Normal, LAD, RAD, Extreme) and 12-lead STEMI coronary artery territory localizer (LAD, LCx, RCA, Posterior).",
  keywords: [
    "ECG axis calculator wheel",
    "hexaxial reference system interactive",
    "LAD RAD extreme axis",
    "STEMI territory ECG leads",
    "LAD LCx RCA localization",
  ],
  alternates: { canonical: "/ecg-axis" },
  openGraph: {
    type: "website",
    url: `${SITE.url}/ecg-axis`,
    siteName: SITE.name,
    title: `12-Lead ECG Axis & Territory Wheel | ${SITE.name}`,
    description:
      "Interactive hexaxial axis wheel and 12-lead STEMI culprit artery map.",
  },
};

export default function EcgAxisPage() {
  return (
    <div className="page-container py-10 md:py-14">
      <Breadcrumbs items={[{ label: "ECG Axis & Territory Wheel" }]} />

      <header className="mb-8 max-w-[760px]">
        <p className="overline-label text-primary">Electrophysiology</p>
        <h1 className="mt-2">12-Lead Axis &amp; Territory Wheel</h1>
        <p className="mt-4 text-[17px] leading-relaxed text-text-secondary">
          Drag the hexaxial needle to master Lead I, II, and aVF axis polarity,
          then explore contiguous ST-elevation and reciprocal depression
          patterns across all major coronary artery territories.
        </p>
      </header>

      <AxisTerritoryClient />
      <LabQuickNav currentHref="/ecg-axis" />
    </div>
  );
}
