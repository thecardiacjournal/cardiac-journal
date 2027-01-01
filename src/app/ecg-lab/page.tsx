import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { Callout } from "@/components/Callout";
import { EcgLabClient } from "@/components/EcgLabClient";
import { LabQuickNav } from "@/components/LabQuickNav";

export const metadata: Metadata = {
  title: "ECG Lab",
  description:
    "Live interactive dual-channel ECG Lab covering 39 rhythms and morphologies including LVH, RVH, LAE, RAE, LBBB, RBBB, LAFB, LPFB, AV blocks, arrhythmias, ischemia, and electrolyte patterns with interactive measurement calipers.",
};

export default function EcgLabPage() {
  return (
    <div className="page-container py-10 md:py-14">
      <Breadcrumbs items={[{ label: "ECG Lab" }]} />

      <header className="mb-8 max-w-[760px]">
        <p className="overline-label text-primary">Interactive simulator</p>
        <h1 className="mt-3">ECG Lab</h1>
        <p className="mt-4 text-[17px] leading-relaxed text-text-secondary">
          Live dual-channel oscilloscope covering 39 essential rhythms, atrial
          enlargements (LAE, RAE), ventricular hypertrophies (LVH, RVH), bundle
          branch and fascicular blocks (LBBB, RBBB, LAFB, LPFB), AV blocks,
          arrhythmias, ischemia, and electrolyte changes. Switch sweep speed,
          gain, interactive calipers, or Quiz mode to sharpen bedside
          recognition.
        </p>
      </header>

      <EcgLabClient />

      <Callout
        type="clinical-note"
        title="Educational simulation"
        className="mt-12 max-w-[760px]"
      >
        All waveforms in ECG Lab are mathematically synthesized for study,
        interval measurement practice, and exam revision — not real patient
        recordings or clinical diagnosis guidance.
      </Callout>

      <LabQuickNav currentHref="/ecg-lab" />
    </div>
  );
}
