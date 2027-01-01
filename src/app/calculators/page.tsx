import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { CalculatorsClient } from "@/components/CalculatorsClient";
import { LabQuickNav } from "@/components/LabQuickNav";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Cardiology Calculators Suite",
  description:
    "Free instant cardiology calculators for Heart Rate, QTc (Bazett & Fridericia), MAP, Cardiac Output, Fick CO, SVR, PVR, Qp:Qs, Ejection Fraction, AVA (Continuity Equation), BSA, and LAVI.",
  keywords: [
    "cardiology calculators",
    "AVA continuity equation calculator",
    "QTc Bazett Fridericia calculator",
    "Fick cardiac output calculator",
    "SVR PVR calculator",
    "Qp Qs shunt ratio calculator",
  ],
  alternates: { canonical: "/calculators" },
  openGraph: {
    type: "website",
    url: `${SITE.url}/calculators`,
    siteName: SITE.name,
    title: `Cardiology Calculators Suite | ${SITE.name}`,
    description:
      "ECG, Cath Lab hemodynamics, and Echocardiography formulas with live clinical interpretation.",
  },
};

export default function CalculatorsPage() {
  return (
    <div className="page-container py-10 md:py-14">
      <Breadcrumbs items={[{ label: "Cardiology Calculators" }]} />

      <header className="mb-8 max-w-[760px]">
        <p className="overline-label text-primary">Formula lab</p>
        <h1 className="mt-2">Cardiology Calculators Suite</h1>
        <p className="mt-4 text-[17px] leading-relaxed text-text-secondary">
          Instant client-side calculators for ECG intervals, cath lab
          hemodynamics, and echocardiography grading — complete with formulas
          and reference cutoffs for exams and viva prep.
        </p>
      </header>

      <CalculatorsClient />
      <LabQuickNav currentHref="/calculators" />
    </div>
  );
}
