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

export interface LabNavItem {
  label: string;
  href: string;
  tag: string;
}

export interface LabNavGroup {
  heading: string;
  items: LabNavItem[];
}

export const LABS_NAV_GROUPS: readonly LabNavGroup[] = [
  {
    heading: "Emergency & ICU",
    items: [
      { label: "Emergency & ICU Guide", href: "/emergency-icu", tag: "ACLS" },
      { label: "Clinical Risk Scores", href: "/risk-scores", tag: "Scores" },
      { label: "ABG & Acid–Base Lab", href: "/abg-lab", tag: "ICU" },
      { label: "IABP Timing Lab", href: "/iabp-lab", tag: "MCS" },
      { label: "OSCE Case Trainer", href: "/osce", tag: "Cases" },
    ],
  },
  {
    heading: "ECG & Electrophysiology",
    items: [
      { label: "ECG Lab (39 Rhythms)", href: "/ecg-lab", tag: "Live" },
      { label: "ECG Axis & Territory", href: "/ecg-axis", tag: "Wheel" },
      { label: "ECG Lead Placement", href: "/lead-placement", tag: "Leads" },
      { label: "Pacemaker & ICD Lab", href: "/pacemaker-lab", tag: "EP" },
    ],
  },
  {
    heading: "Echo, Audio & Cath Lab",
    items: [
      { label: "Heart Sounds & Murmurs", href: "/heart-sounds", tag: "Audio" },
      { label: "Echo Windows Trainer", href: "/echo-windows", tag: "TTE" },
      { label: "Valve & Diastolic Grading", href: "/echo-grading", tag: "ASE" },
      { label: "Cath Lab Hemodynamics", href: "/cath-lab", tag: "Cath" },
      { label: "Coronary Angio Views", href: "/angiography", tag: "Views" },
      { label: "Congenital Shunts Lab", href: "/shunts-lab", tag: "Flow" },
    ],
  },
  {
    heading: "Tools & Active Recall",
    items: [
      { label: "Calculators Suite", href: "/calculators", tag: "Math" },
      { label: "Cardiology Drugs", href: "/drugs", tag: "Pharm" },
      { label: "Flashcards (SM-2)", href: "/flashcards", tag: "Recall" },
      { label: "Study Dashboard", href: "/dashboard", tag: "Hub" },
    ],
  },
] as const;

export const ALL_LAB_PATHS: readonly string[] = LABS_NAV_GROUPS.flatMap((g) =>
  g.items.map((item) => item.href)
);
