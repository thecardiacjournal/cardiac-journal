import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { LabQuickNav } from "@/components/LabQuickNav";
import { MurmurLabClient } from "@/components/MurmurLabClient";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Heart Sounds & Murmur Lab",
  description:
    "Interactive Web Audio heart sound and murmur synthesizer with live phonocardiogram for normal S1/S2, S3, S4, AS, MR, MS, AR, and PDA.",
  keywords: [
    "heart sounds simulator",
    "murmur audio lab",
    "phonocardiogram interactive",
    "aortic stenosis murmur",
    "mitral regurgitation audio",
    "S3 S4 gallop sounds",
  ],
  alternates: { canonical: "/heart-sounds" },
  openGraph: {
    type: "website",
    url: `${SITE.url}/heart-sounds`,
    siteName: SITE.name,
    title: `Heart Sounds & Murmur Lab | ${SITE.name}`,
    description:
      "Listen to synthesized S1/S2, S3/S4 gallops, AS, MR, MS, AR, and PDA synced to a live phonocardiogram.",
  },
};

export default function HeartSoundsPage() {
  return (
    <div className="page-container py-10 md:py-14">
      <Breadcrumbs items={[{ label: "Heart Sounds & Murmur Lab" }]} />

      <header className="mb-8 max-w-[760px]">
        <p className="overline-label text-primary">Auscultation lab</p>
        <h1 className="mt-2">Heart Sounds &amp; Murmur Lab</h1>
        <p className="mt-4 text-[17px] leading-relaxed text-text-secondary">
          Real-time Web Audio synthesis of classic cardiac auscultation findings
          paired with a synchronized phonocardiogram envelope, radiation map,
          and bedside maneuvers — zero audio files required.
        </p>
      </header>

      <MurmurLabClient />
      <LabQuickNav currentHref="/heart-sounds" />
    </div>
  );
}
