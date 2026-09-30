// Per-route <head>: title, description, canonical, Open Graph, Twitter card
// and JSON-LD. Every absolute URL is built from site.siteUrl, so switching to
// the real domain is a one-line change in src/data/site.ts (plus the three
// static files listed in docs/SEO.md).

import { nonAffiliation } from "@/content/shared";
import { site } from "@/data/site";

export const OG_IMAGE = {
  path: "/og.png",
  width: 1200,
  height: 630,
  alt: "Westminster Civic Participation Index: the WCPI mark on a navy background",
};

export function absoluteUrl(path: string): string {
  return `${site.siteUrl.replace(/\/$/, "")}${path.startsWith("/") ? path : `/${path}`}`;
}

/** "[Page] — Westminster Civic Participation Index" */
export function pageTitle(page: string): string {
  return `${page} — ${site.siteName}`;
}

type JsonLd = Record<string, unknown>;

const ORG_ID = absoluteUrl("/#project");

/** The project itself. ResearchProject is a schema.org Organization subtype. */
export function researchProjectLd(): JsonLd {
  return {
    "@type": "ResearchProject",
    "@id": ORG_ID,
    name: site.siteName,
    alternateName: site.shortName,
    url: absoluteUrl("/"),
    logo: absoluteUrl("/brand/wcpi-mark-512.png"),
    email: site.contactEmail,
    areaServed: "City of Westminster, London",
    description: `Independent research measuring how 16-18 year olds across Westminster's 18 wards engage with local democracy. ${nonAffiliation}`,
  };
}

export function webSiteLd(): JsonLd {
  return {
    "@type": "WebSite",
    "@id": absoluteUrl("/#website"),
    name: site.siteName,
    alternateName: site.shortName,
    url: absoluteUrl("/"),
    inLanguage: "en-GB",
    publisher: { "@id": ORG_ID },
  };
}

export function personLd(name: string, role: string): JsonLd {
  return { "@type": "Person", name, jobTitle: role };
}

export function breadcrumbLd(name: string, path: string): JsonLd {
  return {
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: absoluteUrl("/") },
      { "@type": "ListItem", position: 2, name, item: absoluteUrl(path) },
    ],
  };
}

export function pageHead({
  title,
  description,
  path,
  ogDescription,
  jsonLd = [],
  noindex = false,
}: {
  /** Full <title> text. */
  title: string;
  description: string;
  path: string;
  /** Social-card description, if it should differ from the meta description. */
  ogDescription?: string;
  jsonLd?: JsonLd[];
  noindex?: boolean;
}) {
  const url = absoluteUrl(path);
  const image = absoluteUrl(OG_IMAGE.path);
  const social = ogDescription ?? description;
  const meta = [
    { title },
    { name: "description", content: description },
    ...(noindex ? [{ name: "robots", content: "noindex, nofollow" }] : []),
    { property: "og:type", content: "website" },
    { property: "og:site_name", content: site.siteName },
    { property: "og:locale", content: "en_GB" },
    { property: "og:title", content: title },
    { property: "og:description", content: social },
    { property: "og:url", content: url },
    { property: "og:image", content: image },
    { property: "og:image:width", content: String(OG_IMAGE.width) },
    { property: "og:image:height", content: String(OG_IMAGE.height) },
    { property: "og:image:alt", content: OG_IMAGE.alt },
    { name: "twitter:card", content: "summary_large_image" },
    { name: "twitter:title", content: title },
    { name: "twitter:description", content: social },
    { name: "twitter:image", content: image },
    { name: "twitter:image:alt", content: OG_IMAGE.alt },
  ];
  const scripts =
    jsonLd.length > 0
      ? [
          {
            type: "application/ld+json",
            children: JSON.stringify({ "@context": "https://schema.org", "@graph": jsonLd }),
          },
        ]
      : [];
  return { meta, links: [{ rel: "canonical", href: url }], scripts };
}

/** Standard head for an inner page: title pattern, canonical and breadcrumb. */
export function innerPageHead(
  page: string,
  description: string,
  path: string,
  extra: JsonLd[] = [],
) {
  return pageHead({
    title: pageTitle(page),
    description,
    path,
    jsonLd: [breadcrumbLd(page, path), ...extra],
  });
}
