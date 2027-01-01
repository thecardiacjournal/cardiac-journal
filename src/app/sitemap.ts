import type { MetadataRoute } from "next";
import { SUBJECT_NOTES } from "@/content/notes";
import { SITE } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const staticRoutes = [
    "",
    "/home",
    "/cardiology-notes",
    "/cardiology-notes/second-year",
    "/cardiology-notes/third-year",
    "/cardiology-notes/second-year-exam-preparation",
    "/cardiology-notes/third-year-exam-preparation",
    "/dashboard",
    "/ecg-lab",
    "/ecg-library",
    "/ecg-axis",
    "/lead-placement",
    "/pacemaker-lab",
    "/echo-library",
    "/echo-windows",
    "/echo-grading",
    "/heart-sounds",
    "/cath-lab",
    "/angiography",
    "/shunts-lab",
    "/iabp-lab",
    "/emergency-icu",
    "/risk-scores",
    "/abg-lab",
    "/osce",
    "/drugs",
    "/calculators",
    "/flashcards",
    "/ai-mock-tests",
    "/animation-lab",
    "/about",
    "/faqs",
    "/disclaimer",
  ];

  const entries: MetadataRoute.Sitemap = staticRoutes.map((route) => ({
    url: `${SITE.url}${route}`,
    changeFrequency: route === "" ? "weekly" : "monthly",
    priority: route === "" ? 1 : route.includes("notes") ? 0.9 : 0.8,
  }));

  SUBJECT_NOTES.forEach((note) => {
    entries.push({
      url: `${SITE.url}/cardiology-notes/${note.yearSlug}/${note.slug}`,
      changeFrequency: "monthly",
      priority: 0.85,
    });
  });

  return entries;
}
