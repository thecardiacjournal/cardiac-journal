export interface SubjectNote {
  slug: string;
  year: "Second Year" | "Third Year";
  yearSlug: "second-year" | "third-year";
  title: string;
  shortTitle: string;
  summary: string;
  examPrepAnchor: string;
}

/**
 * Subject catalog metadata only — all actual notes, PDFs, PPTX slides,
 * handwritten notes, typed notes, PYQs, and repeated questions are loaded
 * dynamically from the connected cloud library (see src/lib/drive-config.ts).
 */
export const SUBJECT_NOTES: SubjectNote[] = [
  // ================= SECOND YEAR =================
  {
    slug: "applied-pathology-and-microbiology",
    year: "Second Year",
    yearSlug: "second-year",
    title: "Applied Pathology & Applied Microbiology",
    shortTitle: "Pathology & Microbiology",
    summary:
      "Lecture presentations, handwritten notes, and typed notes organized for exam revision.",
    examPrepAnchor: "/cardiology-notes/second-year-exam-preparation",
  },
  {
    slug: "introduction-to-cardiac-care-technology",
    year: "Second Year",
    yearSlug: "second-year",
    title: "Introduction to Cardiac Care Technology",
    shortTitle: "Intro to Cardiac Care Technology",
    summary:
      "Lecture presentations, handwritten notes, and typed notes organized for exam revision.",
    examPrepAnchor: "/cardiology-notes/second-year-exam-preparation",
  },
  {
    slug: "medicine-relevant-to-cardiac-care-technology",
    year: "Second Year",
    yearSlug: "second-year",
    title: "Medicine Relevant to Cardiac Care Technology",
    shortTitle: "Medicine Relevant to CCT",
    summary:
      "Lecture presentations, handwritten notes, and typed notes organized for exam revision.",
    examPrepAnchor: "/cardiology-notes/second-year-exam-preparation",
  },
  {
    slug: "pharmacology",
    year: "Second Year",
    yearSlug: "second-year",
    title: "Pharmacology",
    shortTitle: "Pharmacology",
    summary:
      "Lecture presentations, handwritten notes, and typed notes organized for exam revision.",
    examPrepAnchor: "/cardiology-notes/second-year-exam-preparation",
  },

  // ================= THIRD YEAR =================
  {
    slug: "advance",
    year: "Third Year",
    yearSlug: "third-year",
    title: "Advance",
    shortTitle: "Advance",
    summary:
      "Lecture presentations, handwritten notes, and typed notes organized for exam revision.",
    examPrepAnchor: "/cardiology-notes/third-year-exam-preparation",
  },
  {
    slug: "applied",
    year: "Third Year",
    yearSlug: "third-year",
    title: "Applied",
    shortTitle: "Applied",
    summary:
      "Lecture presentations, handwritten notes, and typed notes organized for exam revision.",
    examPrepAnchor: "/cardiology-notes/third-year-exam-preparation",
  },
  {
    slug: "clinical",
    year: "Third Year",
    yearSlug: "third-year",
    title: "Clinical",
    shortTitle: "Clinical",
    summary:
      "Lecture presentations, handwritten notes, and typed notes organized for exam revision.",
    examPrepAnchor: "/cardiology-notes/third-year-exam-preparation",
  },
];
