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
      "Four subject-wise Google Drive libraries organized for lecture presentations, handwritten notes, and typed notes.",
    status: "Available",
    href: "/cardiology-notes/second-year",
    date: "December 2026",
  },
  {
    id: "third-year-library",
    category: "Academic library",
    title: "Third Year Notes Library",
    description:
      "Advance, Applied, and Clinical Cardiac Care Technology folders connected directly to Google Drive.",
    status: "Available",
    href: "/cardiology-notes/third-year",
    date: "December 2026",
  },
  {
    id: "exam-preparation",
    category: "Exam preparation",
    title: "PYQs & Most Repeated Questions",
    description:
      "Separate Second Year and Third Year examination preparation archives synced live with Google Drive.",
    status: "Available",
    href: "/cardiology-notes/second-year-exam-preparation",
    date: "December 2026",
  },
];
