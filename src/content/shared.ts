// Copy used on more than one page. Edit it here and it changes everywhere.

import { hasValue, site } from "@/data/site";
import type { ConfirmableLine } from "./types";

/**
 * The project's current stage, in one sentence. It follows site.surveyUrl:
 * data collection is only described as under way once the survey link is
 * live. public/llms.txt and public/llms-full.txt are static files and must be
 * updated by hand when the survey opens.
 */
export const dataCollectionStage = hasValue(site.surveyUrl)
  ? "Data collection is under way."
  : "Data collection begins when the survey opens.";

/**
 * Mandatory. Appears in the footer, on /about and in the Home meta
 * description. Do not shorten or soften it.
 */
export const nonAffiliation =
  "Civic Pulse is an independent youth platform built for Westminster. It is not affiliated with, endorsed by, or commissioned by Westminster City Council, the UK Parliament, or any government body.";

/** Sophia's core question, in her framing. */
export const coreQuestion =
  "Does living at the heart of political activity in the UK actually translate into a voice for young residents?";

/**
 * needsConfirmation: a promise Sophia has not made yet. Shown on Home
 * ("Work with us") and on /partners, under this one switch.
 */
export const partnerBenefit: ConfirmableLine = {
  needsConfirmation: true,
  show: false,
  text: "Partners receive early access to the ward-level findings for their area.",
};

/** The four sections of the survey, used on /get-involved and /methodology. */
export const surveySections = [
  { name: "About local government", summary: "Your knowledge of local politics." },
  { name: "Taking action", summary: "Your past engagement in civic activity." },
  { name: "Your voice and influence", summary: "How much influence you feel you have." },
  {
    name: "Opportunities to get involved",
    summary: "Whether you have had the chance to get involved.",
  },
] as const;

export type NavLink = {
  label: string;
  to: "/about" | "/get-involved" | "/methodology" | "/impact" | "/partners" | "/contact";
};
export type NavGroup = { label: string; children: readonly NavLink[] };
export type NavItem = NavLink | NavGroup;

export const isNavGroup = (item: NavItem): item is NavGroup => "children" in item;

/** Header and mobile menu. "Programme" opens as a dropdown on desktop. */
export const navigation: readonly NavItem[] = [
  { label: "About us", to: "/about" },
  {
    label: "Programme",
    children: [
      { label: "Engagement platform", to: "/get-involved" },
      { label: "Methodology", to: "/methodology" },
      { label: "Impact", to: "/impact" },
    ],
  },
  { label: "Partners", to: "/partners" },
  { label: "Contact", to: "/contact" },
];

/** The same pages as one flat list, for the footer. */
export const navigationLinks: readonly NavLink[] = navigation.flatMap((item) =>
  isNavGroup(item) ? item.children : [item],
);

export const buttons = {
  takeSurvey: "Take the survey",
  getInvolved: "Get involved",
  makeDifference: "Make a difference",
  surveyOpeningSoon: "Survey opening soon",
  surveyLinkNote: "The survey link will be published here.",
  downloadBrief: "Download our one-pager",
  briefComingSoon: "One-pager coming soon",
  getInTouch: "Get in touch",
  contactForm: "Contact form",
};

export const footer = {
  contactLabel: "Get in touch",
  workWithUsLabel: "Work with us",
  workWithUsLine:
    "Civic Pulse would like to work with schools, youth organisations, councillors and council officers, and the Westminster Youth Council.",
  workWithUsAction: "Partner with us",
  privacyLink: "Privacy",
  rights: "All rights reserved.",
  followLabel: "Follow",
};

export const comingSoonLabel = "Coming soon";

export const notFound = {
  title: "Page not found",
  body: "The page you're looking for doesn't exist or has been moved.",
  action: "Go to the home page",
};
