// Home page copy.

import { coreQuestion, partnerBenefit } from "./shared";

export const home = {
  /**
   * Sophia's headline, exactly as supplied. The design shows the part before
   * the colon as a small label and the part after it as the display headline.
   */
  headline: "Civic Pulse: Connecting young people with the people who make policy",
  subheading:
    "Civic Pulse is a youth-led platform built for Westminster. We make sure 16–18 year olds' views reach councillors, council officers and policymakers.",
  actions: {
    primary: { label: "Get involved", to: "/get-involved" },
    secondary: { label: "About us", to: "/about" },
  },

  measure: {
    label: "What we focus on",
    heading: "Five dimensions",
    comingSoon: "Descriptions of each dimension are coming soon.",
    linkLabel: "About us",
  },

  whatWeDo: {
    label: "What we do",
    items: [
      {
        name: "Listen",
        text: "Our engagement platform gathers the views of young people across all 18 Westminster wards.",
      },
      {
        name: "Connect",
        text: "We bring those views to councillors, council officers and the Westminster Youth Council.",
      },
      {
        name: "Act",
        text: "We turn what young people tell us into policy recommendations for Westminster City Council.",
      },
    ],
  },

  question: {
    label: "The question",
    text: coreQuestion,
  },

  workWithUs: {
    label: "Work with us",
    heading: "Schools, youth organisations, councillors and the Youth Council",
    audiences: [
      {
        id: "schools",
        name: "Schools and teachers",
        ask: "Help us share our engagement platform with students aged 16–⁠18.",
      },
      {
        id: "youth-organisations",
        name: "Youth organisations",
        ask: "Share our engagement platform with the young people you work with.",
      },
      {
        id: "councillors",
        name: "Councillors and council officers",
        ask: "Talk to us about the project and how its findings could inform local policy.",
      },
      {
        id: "youth-council",
        name: "Westminster Youth Council",
        // Drafted from Sophia's "Connect" line; Sophia to confirm.
        ask: "Work with us to bring young people's views to the council.",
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
