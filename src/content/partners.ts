// Partners (/partners).
//
// This page is an ask, not a list. Never show an organisation's name, logo or
// quote here until it has agreed in writing to be listed.

import { partnerBenefit } from "./shared";

export const partners = {
  title: "Partners",
  lookingFor: {
    label: "Who we're looking for",
    heading: "Work with us",
    /** Keeps the list below from reading as existing partnerships. */
    intro:
      "These are the groups we would like to work with. None of them is a partner yet: organisations are listed as partners only once they have agreed in writing.",
    groups: [
      "Schools and teachers, to distribute the survey",
      "Youth organisations",
      "Councillors and council officers",
      "The Westminster Youth Council",
    ],
  },
  /** needsConfirmation — see src/content/shared.ts. Off by default. */
  partnerBenefit,
  actions: {
    getInTouch: { label: "Get in touch", to: "/contact" },
  },
  listed: {
    label: "Partners",
    empty: "Partners will be listed here.",
  },
};
