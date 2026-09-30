// Page titles and meta descriptions. British spelling; each description stays
// under 160 characters except Home's, which carries the full non-affiliation
// statement (see docs/SEO.md).

import { nonAffiliation } from "./shared";

export const seo = {
  home: {
    title: "Westminster Civic Participation Index — independent youth research",
    description: nonAffiliation,
    ogDescription:
      "Independent research on how 16-18 year olds across Westminster's 18 wards engage with local democracy. Not affiliated with the council or Parliament.",
  },
  about: {
    page: "About the project",
    description:
      "An independent research project measuring how 16-18 year olds across Westminster's 18 wards engage with local democracy, and who is behind it.",
  },
  survey: {
    page: "Take the survey",
    description:
      "A five-minute anonymous survey for 16-18 year olds who live in Westminster, about local politics, taking action, your voice and getting involved.",
  },
  methodology: {
    page: "Methodology",
    description:
      "How the index is built, the four survey sections, ethics and safeguarding, and what the index does and doesn't measure.",
  },
  findings: {
    page: "Findings",
    description:
      "Ward-level findings for Westminster's 18 wards will be published here once enough survey responses have been collected. Data collection is under way.",
  },
  partners: {
    page: "Partners",
    description:
      "How schools, youth organisations, councillors, council officers and the Westminster Youth Council can work with the index.",
  },
  contact: {
    page: "Contact",
    description:
      "Contact the Westminster Civic Participation Index: for councillors, council officers, schools, youth organisations and the press.",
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
