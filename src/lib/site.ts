export const SITE = {
  name: "The Cardiac Journal",
  tagline: "Your Learning Hub For Cardiology",
  description:
    "Welcome to The Cardiac Journal. An academic learning hub for cardiac care technology students covering cardiology notes, exam preparation, ECG and echo libraries, AI mock tests, and animations.",
  url: "https://thecardiacjournal.edu",
  disclaimerShort:
    "All content is strictly for education and examination preparation, not for diagnosing, treating, or managing patients.",
  contactEmail: "contact@thecardiacjournal.edu",
  copyrightYear: 2026,
  lastSiteReview: "December 2026",
} as const;

export interface NavSubjectLink {
  label: string;
  href: string;
  shortLabel?: string;
}

export interface NavYearGroup {
  year: "Second Year" | "Third Year";
  href: string;
  subjects: NavSubjectLink[];
}

export const NOTES_HIERARCHY: NavYearGroup[] = [
  {
    year: "Second Year",
    href: "/cardiology-notes/second-year",
    subjects: [
      {
        label: "Applied Pathology & Applied Microbiology",
        shortLabel: "Pathology & Microbiology",
        href: "/cardiology-notes/second-year/applied-pathology-and-microbiology",
      },
      {
        label: "Introduction to Cardiac Care Technology",
        shortLabel: "Intro to Cardiac Care Technology",
        href: "/cardiology-notes/second-year/introduction-to-cardiac-care-technology",
      },
      {
        label: "Medicine Relevant to Cardiac Care Technology",
        shortLabel: "Medicine Relevant to CCT",
        href: "/cardiology-notes/second-year/medicine-relevant-to-cardiac-care-technology",
      },
      {
        label: "Pharmacology",
        href: "/cardiology-notes/second-year/pharmacology",
      },
    ],
  },
  {
    year: "Third Year",
    href: "/cardiology-notes/third-year",
    subjects: [
      {
        label: "Advance",
        href: "/cardiology-notes/third-year/advance",
      },
      {
        label: "Applied",
        href: "/cardiology-notes/third-year/applied",
      },
      {
        label: "Clinical",
        href: "/cardiology-notes/third-year/clinical",
      },
    ],
  },
];

export const EXAM_PREP_LINKS = [
  {
    label: "Second Year Exam Preparation",
    href: "/cardiology-notes/second-year-exam-preparation",
    description:
      "Previous year questions (PYQs) and most repeated questions organized across all four Second Year subjects.",
  },
  {
    label: "Third Year Exam Preparation",
    href: "/cardiology-notes/third-year-exam-preparation",
    description:
      "Targeted examination preparation covering Advance, Applied, and Clinical cardiology papers.",
  },
] as const;

export const ECG_NAV_LINKS = [
  {
    label: "ECG Lab",
    href: "/ecg-lab",
    description:
      "Live 60 fps oscilloscope with 39 synthesized rhythms (LVH, RVH, LAE, RAE, LBBB, RBBB & more) and calipers.",
  },
  {
    label: "ECG Library",
    href: "/ecg-library",
    description:
      "Real anonymized ECG case strips with on-demand answer reveal for exam practice.",
  },
] as const;

export const PRIMARY_NAV = [
  { label: "Echo Library", href: "/echo-library" },
  { label: "AI Mock Tests", href: "/ai-mock-tests" },
  { label: "Animation Lab", href: "/animation-lab" },
  { label: "About", href: "/about" },
] as const;
