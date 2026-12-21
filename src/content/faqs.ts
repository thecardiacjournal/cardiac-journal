export type FaqCategory =
  | "Platform & Access"
  | "Notes & Exam Prep"
  | "ECG, Echo & Animations"
  | "AI Mock Tests & Inaya"
  | "Standards & Safety";

export interface FaqItem {
  id: string;
  category: FaqCategory;
  question: string;
  answer: string;
  /** Highlight the most essential questions on the /about preview section. */
  featured?: boolean;
  /** Optional internal link shown beneath the answer for discoverability. */
  link?: {
    label: string;
    href: string;
  };
}

export const FAQ_CATEGORIES: readonly FaqCategory[] = [
  "Platform & Access",
  "Notes & Exam Prep",
  "ECG, Echo & Animations",
  "AI Mock Tests & Inaya",
  "Standards & Safety",
] as const;

export const FAQS: readonly FaqItem[] = [
  {
    id: "what-is-tcj",
    category: "Platform & Access",
    featured: true,
    question: "What is The Cardiac Journal?",
    answer:
      "The Cardiac Journal is a structured, free academic learning hub designed for cardiac care technology students and aspiring cardiovascular professionals. It brings year-wise cardiology notes, previous year questions (PYQs), an interactive ECG Lab oscilloscope, ECG and Echo libraries, practice mock tests, and 3D cardiac cycle animations into one calm, organized platform.",
    link: { label: "Read more about our mission", href: "/about" },
  },
  {
    id: "is-it-free-no-login",
    category: "Platform & Access",
    featured: true,
    question: "Do I need an account or subscription to use The Cardiac Journal?",
    answer:
      "No. Every note, ECG rhythm, Echo quiz case, 3D animation, and mock test is completely free to access with no sign-up, login, or subscription required. Lightweight preferences such as your selected display theme (Light, Dark, or Dark Red ECG Grid) are stored only in your own browser.",
    link: { label: "Explore Cardiology Notes", href: "/cardiology-notes" },
  },
  {
    id: "who-is-it-for",
    category: "Platform & Access",
    question: "Who is The Cardiac Journal built for?",
    answer:
      "It is tailored primarily for Second Year and Third Year B.Sc. Cardiac Care Technology (CCT) students preparing for university theory, practical, and viva examinations. Allied health trainees, nursing students, and cardiology educators looking for concise, citation-friendly reference material can also use the resources freely.",
  },
  {
    id: "themes-and-mobile",
    category: "Platform & Access",
    question: "Does the website work on mobile phones and support dark mode?",
    answer:
      "Yes. Every page is mobile-responsive and designed for comfortable reading on phones, tablets, and desktops. You can switch between Light, Dark, and Dark Red ECG Grid themes anytime using the theme toggle in the site header.",
  },
  {
    id: "syllabus-coverage",
    category: "Notes & Exam Prep",
    featured: true,
    question: "Which years and subjects are covered in Cardiology Notes?",
    answer:
      "Cardiology Notes cover seven core subjects across two academic years. Second Year includes Applied Pathology & Applied Microbiology, Introduction to Cardiac Care Technology, Medicine Relevant to Cardiac Care Technology, and Pharmacology. Third Year covers Advance, Applied, and Clinical cardiology papers.",
    link: { label: "Browse all 7 subjects", href: "/cardiology-notes" },
  },
  {
    id: "pyqs-and-exam-prep",
    category: "Notes & Exam Prep",
    question: "Where can I find previous year questions (PYQs) and exam preparation material?",
    answer:
      "Dedicated Exam Preparation pages group PYQs and most repeated university exam topics separately for Second Year and Third Year students so you can prioritize high-yield chapters before finals and internal assessments.",
    link: {
      label: "Open Second Year Exam Prep",
      href: "/cardiology-notes/second-year-exam-preparation",
    },
  },
  {
    id: "notes-update-frequency",
    category: "Notes & Exam Prep",
    question: "How are new notes, slides, and question sets added?",
    answer:
      "Study documents, handwritten notes, slide presentations, and question banks are curated and updated directly through our structured content library. Whenever new material is added or corrected, it appears automatically inside the relevant subject and library sections.",
  },
  {
    id: "ecg-lab-vs-library",
    category: "ECG, Echo & Animations",
    featured: true,
    question: "What is the difference between the ECG Lab and the ECG Library?",
    answer:
      "The ECG Lab is an interactive, real-time 60 fps oscilloscope featuring 39 synthesized cardiac rhythms (including LVH, RVH, LAE, RAE, LBBB, RBBB, and arrhythmias) with measurement calipers for learning waveform morphology. The ECG Library focuses on anonymized teaching ECG case strips with on-demand answer reveal for self-testing and viva practice.",
    link: { label: "Launch ECG Lab", href: "/ecg-lab" },
  },
  {
    id: "echo-library-how-it-works",
    category: "ECG, Echo & Animations",
    question: "How does the Echo Library quiz work?",
    answer:
      "The Echo Library presents curated echocardiography cases with imaging views and structured prompts. You can inspect each case, think through the view, structure, and pathology, and reveal the detailed teaching answer only when you are ready.",
    link: { label: "Open Echo Library", href: "/echo-library" },
  },
  {
    id: "animation-lab",
    category: "ECG, Echo & Animations",
    question: "What can I learn in the Animation Lab?",
    answer:
      "The Animation Lab provides an interactive 3D cardiac cycle model with valve dynamics, cutaway view, phase scrubbing, synchronized Lead II ECG, Wiggers pressure curves, optional S1/S2 heart sounds, and an interactive cardiac conduction system module alongside curated video explanations.",
    link: { label: "Open Animation Lab", href: "/animation-lab" },
  },
  {
    id: "cath-lab-roadmap",
    category: "ECG, Echo & Animations",
    question: "Are Cath Lab case studies available yet?",
    answer:
      "Cath Lab Case Studies are currently in development. The planned section will cover catheterization laboratory workflows, intracardiac pressure waveforms, hemodynamic calculations, and angiographic anatomy for Third Year and clinical trainees.",
  },
  {
    id: "ai-mock-tests",
    category: "AI Mock Tests & Inaya",
    featured: true,
    question: "How do the AI Mock Tests work and are AI questions labeled?",
    answer:
      "AI Mock Tests let you filter practice multiple-choice questions by year, subject, and test length with a live timer, instant grading, and full answer review. Any AI-assisted practice content is explicitly marked with an AI-generated badge so you always know its origin and can cross-check explanations with standard textbooks.",
    link: { label: "Start a Mock Test", href: "/ai-mock-tests" },
  },
  {
    id: "inaya-assistant",
    category: "AI Mock Tests & Inaya",
    question: "What is Inaya, the study assistant inside The Cardiac Journal?",
    answer:
      "Inaya is a built-in cardiology study assistant designed to help you quickly revise core concepts, navigate topics, and run interactive viva-style recall practice directly from any page on the site without requiring an external login.",
  },
  {
    id: "medical-disclaimer",
    category: "Standards & Safety",
    featured: true,
    question: "Can content from The Cardiac Journal be used for clinical patient care?",
    answer:
      "No. All notes, ECG strips, Echo cases, animations, AI Mock Tests, and assistant responses on The Cardiac Journal are strictly for academic study and examination preparation—not for diagnosing, treating, or managing patients. Always verify clinical decisions against current peer-reviewed guidelines and supervising clinicians.",
    link: { label: "Read full disclaimer", href: "/disclaimer" },
  },
  {
    id: "patient-privacy",
    category: "Standards & Safety",
    question: "Does the site publish any patient-identifiable data?",
    answer:
      "No. We never publish patient names, dates of birth, medical record numbers, or hospital identifiers. Diagnostic visuals are strictly anonymized teaching material or original synthetic vector schematics created solely for education.",
  },
  {
    id: "how-to-report-error",
    category: "Standards & Safety",
    question: "How can I report a correction, broken link, or suggest a syllabus topic?",
    answer:
      "If you spot an error in a note, diagram, or answer key—or want to suggest an exam topic or reference update—please email contact@thecardiacjournal.edu with the page title and a short note so we can review and update the resource.",
    link: { label: "Contact via email", href: "mailto:contact@thecardiacjournal.edu" },
  },
] as const;

export const FEATURED_FAQS: readonly FaqItem[] = FAQS.filter(
  (faq) => faq.featured
);
