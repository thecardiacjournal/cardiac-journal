import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { EchoGradingClient } from "@/components/EchoGradingClient";
import { LabQuickNav } from "@/components/LabQuickNav";

export const metadata: Metadata = {
  title: "Valve Severity & Diastolic Grading Wizard",
  description:
    "Interactive echocardiography grading matrix for AS, AR, MS, MR severity plus simplified ASE diastolic dysfunction Grade I/II/III wizard.",
  alternates: { canonical: "/echo-grading" },
};

export default function EchoGradingPage() {
  return (
    <div className="page-container py-10 md:py-14">
      <Breadcrumbs items={[{ label: "Valve & Diastolic Grading" }]} />
      <header className="mb-8 max-w-[760px]">
        <p className="overline-label text-primary">Echocardiography</p>
        <h1 className="mt-2">Valve Severity &amp; Diastolic Grading</h1>
        <p className="mt-4 text-[17px] leading-relaxed text-text-secondary">
          Quick ASE-style severity cutoffs for AS, AR, MS, and MR alongside an
          interactive diastolic dysfunction grade estimator (Grade I–III).
        </p>
      </header>
      <EchoGradingClient />
      <LabQuickNav currentHref="/echo-grading" />
    </div>
  );
}
