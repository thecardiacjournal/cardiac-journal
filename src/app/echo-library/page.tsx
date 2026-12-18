import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { Callout } from "@/components/Callout";
import { EchoLibraryClient } from "@/components/EchoLibraryClient";

export const metadata: Metadata = {
  title: "Echo Library",
  description:
    "Explore standard transthoracic echocardiography (echo) views, M-mode tracings, Doppler schematics, and normal reference ranges.",
};

export default function EchoLibraryPage() {
  return (
    <div className="page-container py-10 md:py-14">
      <Breadcrumbs items={[{ label: "Echo Library" }]} />

      <header className="mb-10 max-w-[720px]">
        <p className="overline-label text-primary">Cardiac imaging</p>
        <h1 className="mt-3">Echo Library</h1>
        <p className="mt-4 text-[17px] leading-relaxed text-text-secondary">
          Directly labeled transthoracic echocardiography (echo) schematics
          covering acoustic windows, anatomical landmarks, tabular reference
          measurements, and Doppler interpretation steps.
        </p>
      </header>

      <EchoLibraryClient />

      <Callout type="clinical-note" title="Anonymized educational diagrams" className="mt-12 max-w-[720px]">
        All visuals in the Echo Library are original vector schematics containing
        zero patient identifiers. Reference ranges summarize standard adult
        echocardiography guidelines and should be indexed to body surface area
        where indicated.
      </Callout>
    </div>
  );
}
