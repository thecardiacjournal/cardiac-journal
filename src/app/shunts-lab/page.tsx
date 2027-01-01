import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { LabQuickNav } from "@/components/LabQuickNav";
import { ShuntsLabClient } from "@/components/ShuntsLabClient";

export const metadata: Metadata = {
  title: "Congenital Shunts & Blood-Flow Simulator",
  description:
    "Animated 4-chamber blood flow simulator comparing Normal heart, ASD, VSD, PDA, and Tetralogy of Fallot (L→R vs R→L shunts).",
  alternates: { canonical: "/shunts-lab" },
};

export default function ShuntsLabPage() {
  return (
    <div className="page-container py-10 md:py-14">
      <Breadcrumbs items={[{ label: "Congenital Shunts Lab" }]} />
      <header className="mb-8 max-w-[760px]">
        <p className="overline-label text-primary">Congenital cardiology</p>
        <h1 className="mt-2">Congenital Shunts &amp; Blood-Flow Lab</h1>
        <p className="mt-4 text-[17px] leading-relaxed text-text-secondary">
          Animated particle streams illustrating deoxygenated (blue) vs.
          oxygenated (crimson) shunting across ASD, VSD, PDA, and Tetralogy of
          Fallot.
        </p>
      </header>
      <ShuntsLabClient />
      <LabQuickNav currentHref="/shunts-lab" />
    </div>
  );
}
