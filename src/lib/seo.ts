import { SITE } from "@/lib/site";

export interface BreadcrumbSchemaItem {
  name: string;
  href?: string;
}

export interface FaqSchemaItem {
  question: string;
  answer: string;
}

/**
 * Serializes a JSON-LD object safely for inline <script type="application/ld+json">,
 * escaping `<` as `\u003c` per Next.js structured data security guidance.
 */
export function serializeJsonLd(data: Record<string, unknown>): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

/** Builds a schema.org EducationalOrganization entity for The Cardiac Journal. */
export function buildOrganizationSchema() {
  return {
    "@type": "EducationalOrganization",
    "@id": `${SITE.url}/#organization`,
    name: SITE.name,
    url: SITE.url,
    description: SITE.description,
    email: SITE.contactEmail,
    logo: {
      "@type": "ImageObject",
      url: `${SITE.url}/icon-512`,
    },
    audience: {
      "@type": "EducationalAudience",
      educationalRole: ["student", "teacher"],
      audienceType:
        "Cardiac care technology students, allied cardiac trainees, and educators",
    },
  };
}

/** Builds a schema.org BreadcrumbList entity starting from Home. */
export function buildBreadcrumbSchema(items: BreadcrumbSchemaItem[]) {
  const list = [{ name: "Home", href: "/" }, ...items];
  return {
    "@type": "BreadcrumbList",
    itemListElement: list.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      ...(item.href ? { item: `${SITE.url}${item.href}` } : {}),
    })),
  };
}

/** Builds a schema.org FAQPage entity from plain-text Q&A entries. */
export function buildFaqSchema(items: readonly FaqSchemaItem[]) {
  return {
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };
}
