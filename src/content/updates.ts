export interface JournalUpdate {
  id: string;
  category: string;
  title: string;
  description: string;
  status: "Available" | "Updated" | "In development";
  href: string;
  date: string;
}

/**
 * Latest updates shown on the Home page.
 * Adapted from the original site update data (olddesign/code.md) into the
 * light editorial-academic system defined in DESIGN-v2.md.
 */
export const LATEST_UPDATES: JournalUpdate[] = [
  {
    id: "second-year-library",
    category: "Academic library",
    title: "Second Year Notes Library",
    description:
      "Four subject-wise resource libraries structured with study guides, lecture presentation outlines, handwritten note summaries, and typed notes.",
    status: "Available",
    href: "/cardiology-notes/second-year",
    date: "December 2026",
  },
  {
    id: "third-year-library",
    category: "Academic library",
    title: "Third Year Notes Library",
    description:
      "Advance, Applied, and Clinical Cardiac Care Technology notes organized into dedicated, citation-backed subject libraries.",
    status: "Available",
    href: "/cardiology-notes/third-year",
    date: "December 2026",
  },
  {
    id: "exam-preparation",
    category: "Exam preparation",
    title: "PYQs & Most Repeated Questions",
    description:
      "Separate Second Year and Third Year examination preparation libraries featuring previous year questions (PYQs) and high-yield topics grouped by subject.",
    status: "Available",
    href: "/cardiology-notes/second-year-exam-preparation",
    date: "December 2026",
  },
];
