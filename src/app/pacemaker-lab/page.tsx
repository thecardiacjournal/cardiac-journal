import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { LabQuickNav } from "@/components/LabQuickNav";
import { PacemakerLabClient } from "@/components/PacemakerLabClient";

export const metadata: Metadata = {
  title: "Pacemaker & ICD Troubleshooting Lab",
  description:
    "Interactive NBG 5-letter pacemaker code decoder, magnet mode guide, and animated failure tracings (Capture failure, Undersensing, Oversensing, DDD).",
  alternates: { canonical: "/pacemaker-lab" },
};

export default function PacemakerLabPage() {
  return (
    <div className="page-container py-10 md:py-14">
      <Breadcrumbs items={[{ label: "Pacemaker & ICD Lab" }]} />
      <header className="mb-8 max-w-[760px]">
        <p className="overline-label text-primary">Electrophysiology &amp; ICU</p>
        <h1 className="mt-2">Pacemaker &amp; ICD Troubleshooting Lab</h1>
        <p className="mt-4 text-[17px] leading-relaxed text-text-secondary">
          Master normal DDD pacing, failure to capture, undersensing,
          oversensing, the NBG 5-letter code, and magnet behavior in seconds.
        </p>
      </header>
      <PacemakerLabClient />
      <LabQuickNav currentHref="/pacemaker-lab" />
    </div>
  );
}
