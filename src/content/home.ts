// Home page copy.

import { coreQuestion, partnerBenefit } from "./shared";

export const home = {
  /**
   * Sophia's headline, exactly as supplied. The design shows the part before
   * the colon as a small label and the part after it as the display headline.
   */
  headline: "Westminster Civic Participation Index: mapping youth engagement across 18 wards.",
  subheading:
    "The Westminster Civic Participation Index (WCPI) is building the first ward-by-ward measure of how young people aged 16-18 experience local democracy. Across the borough, we aim to help schools, youth organisations, and the council understand where youth engagement is operating effectively, and where more support is needed.",
  actions: {
    primary: { label: "Take the survey", to: "/survey" },
    secondary: { label: "About the project", to: "/about" },
  },
  wardLegend: "18 wards · Awaiting data",

  measure: {
    label: "What we measure",
    heading: "Five dimensions",
    comingSoon: "Descriptions of each dimension are coming soon.",
    linkLabel: "About the project",
  },

  question: {
    label: "The question",
    text: coreQuestion,
  },

  workWithUs: {
    label: "Work with us",
    heading: "Schools, youth organisations and councillors",
    audiences: [
      {
        id: "schools",
        name: "Schools and teachers",
        ask: "Help us share the survey with students aged 16-18.",
      },
      {
        id: "youth-organisations",
        name: "Youth organisations",
        ask: "Share the survey with the young people you work with.",
      },
      {
        id: "councillors",
        name: "Councillors and council officers",
        ask: "Talk to us about the project and how its findings could inform local policy.",
      },
    ],
    /** needsConfirmation — see src/content/shared.ts. Off by default. */
    partnerBenefit,
    linkLabel: "Partner with us",
    linkTo: "/partners",
  },

  latestUpdate: {
    label: "Latest update",
  },
};
