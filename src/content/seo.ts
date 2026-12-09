// Page titles and meta descriptions. British spelling; each description stays
// under 160 characters except Home's, which carries the full non-affiliation
// statement (see docs/SEO.md).

import { nonAffiliation } from "./shared";

export const seo = {
  home: {
    title: "Civic Pulse — independent youth platform for Westminster",
    description: nonAffiliation,
    ogDescription:
      "A youth-led platform built for Westminster, making sure 16–18 year olds' views reach councillors, council officers and policymakers.",
  },
  about: {
    page: "About us",
    description:
      "Civic Pulse is an independent youth platform built for Westminster, working with 16–18 year olds across the borough's 18 wards. Who is behind it.",
  },
  survey: {
    page: "Engagement platform",
    description:
      "A direct line to decision-makers for 16–18 year olds who live in Westminster. Contributions are anonymous and taking part is voluntary.",
  },
  methodology: {
    page: "Methodology",
    description:
      "How Civic Pulse works, the four areas of the engagement platform, ethics and safeguarding, and what Civic Pulse focuses on.",
  },
  findings: {
    page: "Findings",
    description:
      "Ward-level findings for Westminster's 18 wards will appear here once enough survey responses are in.",
  },
  partners: {
    page: "Partners",
    description:
      "How schools, youth organisations, councillors, council officers and the Westminster Youth Council could work with Civic Pulse.",
  },
  contact: {
    page: "Contact",
    description:
      "Contact Civic Pulse: for councillors, council officers, schools, youth organisations and the press.",
  },
  privacy: {
    page: "Privacy",
    description:
      "How this website handles data: survey responses, the contact form, cookies, and the services the site relies on.",
  },
  notFound: {
    page: "Page not found",
  },
};
