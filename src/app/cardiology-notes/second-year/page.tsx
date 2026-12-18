import type { Metadata } from "next";
import { YearLibraryView } from "@/components/YearLibraryView";

export const metadata: Metadata = {
  title: "Second Year — Cardiology Notes",
  description:
    "Second Year Cardiac Care Technology notes covering Pathology & Microbiology, Introduction to CCT, Medicine, and Pharmacology.",
};

export default function SecondYearNotesPage() {
  return (
    <YearLibraryView
      year="Second Year"
      yearSlug="second-year"
      description="Core Second Year subjects covering cardiovascular pathology, microbiology, 12-lead ECG foundations, clinical cardiology, and cardiovascular pharmacology."
      examPrepHref="/cardiology-notes/second-year-exam-preparation"
      examPrepLabel="Second Year Exam Preparation"
    />
  );
}
