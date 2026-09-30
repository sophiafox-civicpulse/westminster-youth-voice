// Methodology (/methodology).
//
// Sections marked `comingSoon` are decisions Sophia has to make. Do not write
// them on her behalf.

import { surveySections } from "./shared";

export const methodology = {
  title: "Methodology",
  build: {
    label: "How the index is built",
    comingSoon: "Details of how survey answers become ward scores are coming soon.",
  },
  survey: {
    label: "The survey",
    heading: "Four sections",
    sections: surveySections,
  },
  ethics: {
    label: "Ethics and safeguarding",
    stated: [
      "Responses are anonymous.",
      "Taking part is voluntary.",
      "Participants can stop at any time.",
      "The survey is for 16-18 year olds.",
    ],
    pending: [
      { label: "Data retention", comingSoon: "How long responses are kept is coming soon." },
      { label: "Access to responses", comingSoon: "Who can access responses is coming soon." },
      {
        label: "Reporting results",
        comingSoon: "How results will be reported is coming soon.",
      },
    ],
  },
  limitations: {
    label: "Limitations",
    comingSoon: "The known limitations of the index are coming soon.",
  },
  scope: {
    label: "What this index measures, and what it doesn't",
    /** Empty until the SEO pass writes it from facts already on the site. */
    paragraphs: [] as string[],
    comingSoon: "A plain summary of what the index covers is coming soon.",
  },
};
