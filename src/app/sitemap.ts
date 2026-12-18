import type { MetadataRoute } from "next";
import { ECG_CASES } from "@/content/ecg";
import { ECHO_CASES } from "@/content/echo";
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
    "/ecg-library",
    "/echo-library",
    "/ai-mock-tests",
    "/animation-lab",
    "/about",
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

  ECG_CASES.forEach((item) => {
    entries.push({
      url: `${SITE.url}/ecg-library/${item.slug}`,
      changeFrequency: "monthly",
      priority: 0.75,
    });
  });

  ECHO_CASES.forEach((item) => {
    entries.push({
      url: `${SITE.url}/echo-library/${item.slug}`,
      changeFrequency: "monthly",
      priority: 0.75,
    });
  });

  return entries;
}
