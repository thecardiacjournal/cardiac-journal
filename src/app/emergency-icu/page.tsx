import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { EmergencyIcuClient } from "@/components/EmergencyIcuClient";
import { LabQuickNav } from "@/components/LabQuickNav";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Cardiac Emergency & ICU Pocket Guide",
  description:
    "Educational cardiac emergency & CCU/ICU reference: interactive ACLS Code Blue timer, 5 H's & 5 T's checklist, tachy/brady algorithms, STEMI time targets, weight-based vasopressor infusion calculator, electrolyte reversals, and shock hemodynamics.",
  keywords: [
    "cardiac emergency guide",
    "ICU vasopressor calculator",
    "norepinephrine dose calculator",
    "ACLS code blue timer",
    "STEMI checklist door to wire",
    "hyperkalemia reversal protocol",
    "shock hemodynamics table",
  ],
  alternates: { canonical: "/emergency-icu" },
  openGraph: {
    type: "website",
    url: `${SITE.url}/emergency-icu`,
    siteName: SITE.name,
    title: `Cardiac Emergency & ICU Pocket Guide | ${SITE.name}`,
    description:
      "ACLS timer, tachy/brady flows, STEMI targets, ICU infusion rate calculator, reversals, and shock guide — educational reference.",
  },
};

export default function EmergencyIcuPage() {
  return (
    <div className="page-container py-10 md:py-14">
      <Breadcrumbs items={[{ label: "Emergency & ICU Guide" }]} />

      <header className="mb-8 max-w-[780px]">
        <p className="overline-label text-primary">Acute care · CCU / ICU</p>
        <h1 className="mt-2">Cardiac Emergency &amp; ICU Guide</h1>
        <p className="mt-4 text-[17px] leading-relaxed text-text-secondary">
          Fast, offline-ready bedside revision for junior cardiology doctors,
          residents, CCU nurses, and cardiac care trainees: mock Code Blue timer,
          arrhythmia pathways, STEMI golden-hour targets, weight-based
          vasopressor calculator, and emergency reversals.
        </p>
      </header>

      <EmergencyIcuClient />
      <LabQuickNav currentHref="/emergency-icu" />
    </div>
  );
}
