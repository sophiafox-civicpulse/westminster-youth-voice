// Site-wide settings. Edit the values here; every page reads from this file.
//
// Empty strings are deliberate: an empty surveyUrl or briefUrl renders a
// disabled "Coming soon" button, never a dead link. An empty socialLinks
// object hides the social block entirely.

export type SocialLinks = Partial<Record<"instagram" | "linkedin" | "x" | "tiktok", string>>;

export const site = {
  siteName: "Westminster Civic Pulse",
  shortName: "WCP",
  // The one public address of the site. Canonical URLs, social previews and
  // structured data all follow this value. It is on www.: the host sends
  // civicpulse.org.uk to www.civicpulse.org.uk. Keep www as the primary
  // address wherever the domain is connected. If siteUrl were the bare
  // domain, src/server.ts would send www back to it and the two redirects
  // would loop. If it ever changes, also update public/robots.txt,
  // public/sitemap.xml, public/llms.txt, public/llms-full.txt and the
  // address check in scripts/smoke-test.mjs.
  siteUrl: "https://www.civicpulse.org.uk",
  contactEmail: "contact@civicpulse.org.uk",
  // Paste the Google Form share link here when the survey is ready. Pages then
  // say "Data collection is under way"; also update the "Current stage" lines
  // in public/llms.txt and public/llms-full.txt to match.
  surveyUrl:
    "https://docs.google.com/forms/d/e/1FAIpQLSc8GODN1HlUCkdWcge5wwSyFoGHbmyWarYaG2Y5uhGmvw9UMw/viewform?usp=dialog",
  // Link to the one-page project brief (PDF). A file placed in public/ can be
  // referenced as "/wcpi-brief.pdf".
  briefUrl: "/wcpi-brief.pdf",
  socialLinks: {} as SocialLinks,
  // Search engine ownership codes. Paste only the code (the part inside
  // content="…"), not the whole tag. Leave empty if you verify by DNS instead.
  verification: {
    // Google Search Console → Add property → URL prefix → HTML tag.
    google: "",
    // Bing Webmaster Tools → Add site → HTML meta tag.
    bing: "",
  },
  // ISO date of the last content update. Shown on /privacy and used as the
  // "last modified" date in structured data.
  lastUpdated: "2026-10-21",
} as const;

export function hasValue(value: string | undefined | null): value is string {
  return typeof value === "string" && value.trim().length > 0;
}
