// Site-wide settings. Edit the values here; every page reads from this file.
//
// Empty strings are deliberate: an empty surveyUrl or briefUrl renders a
// disabled "Coming soon" button, never a dead link. An empty socialLinks
// object hides the social block entirely.

export type SocialLinks = Partial<Record<"instagram" | "linkedin" | "x" | "tiktok", string>>;

export const site = {
  siteName: "Westminster Civic Participation Index",
  shortName: "WCPI",
  // The Lovable address for now. Switch to "https://westminster-cpi.org" once
  // the domain is connected: canonical URLs, the sitemap links and social
  // previews all follow this one value.
  siteUrl: "https://westminster-youth-voice.lovable.app",
  contactEmail: "info@westminster-cpi.org",
  // Paste the Google Form share link here when the survey is ready.
  surveyUrl: "",
  // Link to the one-page project brief (PDF). A file placed in public/ can be
  // referenced as "/wcpi-brief.pdf".
  briefUrl: "",
  socialLinks: {} as SocialLinks,
  // ISO date of the last content update.
  lastUpdated: "2026-09-30",
} as const;

export function hasValue(value: string | undefined | null): value is string {
  return typeof value === "string" && value.trim().length > 0;
}
