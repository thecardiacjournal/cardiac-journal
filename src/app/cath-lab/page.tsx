import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { CathLabClient } from "@/components/CathLabClient";
import { LabQuickNav } from "@/components/LabQuickNav";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Cath Lab Hemodynamics Trainer",
  description:
    "Interactive cardiac catheterization pullback pressure waveform simulator covering Normal, Tamponade, Constrictive Pericarditis, Aortic Stenosis, Mitral Stenosis, and Pulmonary Hypertension.",
  keywords: [
    "cath lab hemodynamics",
    "cardiac catheterization waveforms",
    "pullback pressure tracing",
    "square root sign constrictive pericarditis",
    "tamponade pressure equalization",
    "PCWP normal value",
  ],
  alternates: { canonical: "/cath-lab" },
  openGraph: {
    type: "website",
    url: `${SITE.url}/cath-lab`,
    siteName: SITE.name,
    title: `Cath Lab Hemodynamics Trainer | ${SITE.name}`,
    description:
      "Interactive RA → RV → PA → PCWP → LV → Aorta pullback waveforms and valve gradients.",
  },
};

export default function CathLabPage() {
  return (
    <div className="page-container py-10 md:py-14">
      <Breadcrumbs items={[{ label: "Cath Lab Hemodynamics" }]} />

      <header className="mb-8 max-w-[760px]">
        <p className="overline-label text-primary">Interventional &amp; hemodynamics</p>
        <h1 className="mt-2">Cath Lab Hemodynamics Trainer</h1>
        <p className="mt-4 text-[17px] leading-relaxed text-text-secondary">
          Explore right-to-left heart catheterization pullback waveforms across
          all six compartments. Click any chamber to inspect normal vs.
          pathologic pressure ranges and compare classic exam syndromes.
        </p>
      </header>

      <CathLabClient />
      <LabQuickNav currentHref="/cath-lab" />
    </div>
  );
}
