// Per-route <head>: title, description, canonical, Open Graph, Twitter card
// and JSON-LD. Every absolute URL is built from site.siteUrl.
//
// Structured data describes only facts already on the site. Every page gets a
// WebPage node linked to the WebSite and the project, so search engines and
// AI assistants can connect each page to who publishes it. Do not add
// Dataset markup until findings are published, or FAQPage markup until real
// questions and answers exist.

import { dimensions } from "@/data/dimensions";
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

/**
 * "[Page] — WCPI, independent youth research in Westminster". Every title
 * says "independent"; the full name is carried by og:site_name and the
 * structured data.
 */
export function pageTitle(page: string): string {
  return `${page} — ${site.shortName}, independent youth research in Westminster`;
}

type JsonLd = Record<string, unknown>;
type PageType = "WebPage" | "AboutPage" | "ContactPage";

const PROJECT_ID = absoluteUrl("/#project");
const WEBSITE_ID = absoluteUrl("/#website");

/** The project itself. ResearchProject is a schema.org Organization subtype. */
export function researchProjectLd(): JsonLd {
  return {
    "@type": "ResearchProject",
    "@id": PROJECT_ID,
    name: site.siteName,
    alternateName: site.shortName,
    url: absoluteUrl("/"),
    logo: {
      "@type": "ImageObject",
      url: absoluteUrl("/brand/wcpi-mark-512.png"),
      width: 512,
      height: 512,
    },
    image: absoluteUrl(OG_IMAGE.path),
    email: site.contactEmail,
    contactPoint: {
      "@type": "ContactPoint",
      email: site.contactEmail,
      contactType: "general enquiries",
      availableLanguage: "en-GB",
    },
    areaServed: {
      "@type": "AdministrativeArea",
      name: "City of Westminster, London",
    },
    knowsAbout: ["Youth civic engagement", ...dimensions.map((d) => d.name)],
    description: `Independent research measuring how 16-18 year olds across Westminster's 18 wards engage with local democracy. ${nonAffiliation}`,
  };
}

export function webSiteLd(): JsonLd {
  return {
    "@type": "WebSite",
    "@id": WEBSITE_ID,
    name: site.siteName,
    alternateName: site.shortName,
    url: absoluteUrl("/"),
    inLanguage: "en-GB",
    publisher: { "@id": PROJECT_ID },
  };
}

export function personLd(name: string, role: string): JsonLd {
  return { "@type": "Person", name, jobTitle: role };
}

export function breadcrumbLd(name: string, path: string): JsonLd {
  return {
    "@type": "BreadcrumbList",
    "@id": `${absoluteUrl(path)}#breadcrumb`,
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: absoluteUrl("/") },
      { "@type": "ListItem", position: 2, name, item: absoluteUrl(path) },
    ],
  };
}

function webPageLd({
  type,
  title,
  description,
  path,
  hasBreadcrumb,
}: {
  type: PageType;
  title: string;
  description: string;
  path: string;
  hasBreadcrumb: boolean;
}): JsonLd {
  const url = absoluteUrl(path);
  return {
    "@type": type,
    "@id": `${url}#webpage`,
    url,
    name: title,
    description,
    inLanguage: "en-GB",
    isPartOf: { "@id": WEBSITE_ID },
    about: { "@id": PROJECT_ID },
    publisher: { "@id": PROJECT_ID },
    dateModified: site.lastUpdated,
    primaryImageOfPage: { "@type": "ImageObject", url: absoluteUrl(OG_IMAGE.path) },
    ...(hasBreadcrumb ? { breadcrumb: { "@id": `${url}#breadcrumb` } } : {}),
  };
}

export function pageHead({
  title,
  description,
  path,
  ogDescription,
  pageType = "WebPage",
  jsonLd = [],
  noindex = false,
}: {
  /** Full <title> text. */
  title: string;
  description: string;
  path: string;
  /** Social-card description, if it should differ from the meta description. */
  ogDescription?: string;
  pageType?: PageType;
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
    { property: "og:image:type", content: "image/png" },
    { property: "og:image:width", content: String(OG_IMAGE.width) },
    { property: "og:image:height", content: String(OG_IMAGE.height) },
    { property: "og:image:alt", content: OG_IMAGE.alt },
    { name: "twitter:card", content: "summary_large_image" },
    { name: "twitter:title", content: title },
    { name: "twitter:description", content: social },
    { name: "twitter:image", content: image },
    { name: "twitter:image:alt", content: OG_IMAGE.alt },
  ];
  const hasBreadcrumb = jsonLd.some((node) => node["@type"] === "BreadcrumbList");
  const graph = noindex
    ? []
    : [webPageLd({ type: pageType, title, description, path, hasBreadcrumb }), ...jsonLd];
  const scripts =
    graph.length > 0
      ? [
          {
            type: "application/ld+json",
            children: JSON.stringify({ "@context": "https://schema.org", "@graph": graph }),
          },
        ]
      : [];
  return { meta, links: [{ rel: "canonical", href: url }], scripts };
}

/** Standard head for an inner page: title pattern, canonical, WebPage and breadcrumb. */
export function innerPageHead(
  page: string,
  description: string,
  path: string,
  { extra = [], pageType = "WebPage" }: { extra?: JsonLd[]; pageType?: PageType } = {},
) {
  return pageHead({
    title: pageTitle(page),
    description,
    path,
    pageType,
    jsonLd: [breadcrumbLd(page, path), ...extra],
  });
}
