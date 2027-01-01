import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { EchoWindowsClient } from "@/components/EchoWindowsClient";
import { LabQuickNav } from "@/components/LabQuickNav";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Echo Probe & Acoustic Window Trainer",
  description:
    "Interactive transthoracic echocardiography (TTE) probe guide covering PLAX, PSAX, A4C, A2C, Subcostal, and Suprasternal acoustic windows, marker orientation, measurements, and Doppler tips.",
  keywords: [
    "echo probe positions",
    "PLAX PSAX A4C A2C views",
    "transthoracic echocardiography windows",
    "echo marker dot orientation",
    "echocardiography viva guide",
  ],
  alternates: { canonical: "/echo-windows" },
  openGraph: {
    type: "website",
    url: `${SITE.url}/echo-windows`,
    siteName: SITE.name,
    title: `Echo Probe & Acoustic Window Trainer | ${SITE.name}`,
    description:
      "Interactive chest map for PLAX, PSAX, A4C, A2C, Subcostal, and Suprasternal echo views.",
  },
};

export default function EchoWindowsPage() {
  return (
    <div className="page-container py-10 md:py-14">
      <Breadcrumbs items={[{ label: "Echo Windows Trainer" }]} />

      <header className="mb-8 max-w-[760px]">
        <p className="overline-label text-primary">Cardiac imaging</p>
        <h1 className="mt-2">Echo Probe &amp; Acoustic Window Trainer</h1>
        <p className="mt-4 text-[17px] leading-relaxed text-text-secondary">
          Select any of the six standard transthoracic echocardiography (TTE)
          windows on the chest schematic to review probe placement, marker dot
          orientation, key measurements, and Doppler alignment pearls.
        </p>
      </header>

      <EchoWindowsClient />
      <LabQuickNav currentHref="/echo-windows" />
    </div>
  );
}
