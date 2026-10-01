// Methodology (/methodology).
//
// Sections marked `comingSoon` are decisions Sophia has to make. Do not write
// them on her behalf.

import { dataCollectionStage, surveySections } from "./shared";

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
    /**
     * Written to be quoted: plain sentences, facts already stated elsewhere on
     * the site, nothing more. Update the stage sentence when findings are
     * published.
     */
    paragraphs: [
      "The Westminster Civic Participation Index (WCPI) measures how young people aged 16-18 who live in Westminster experience local democracy. It covers five dimensions: political knowledge, participation, efficacy, institutional trust, and access to opportunity.",
      "It covers Westminster's 18 wards: Abbey Road, Bayswater, Church Street, Harrow Road, Hyde Park, Knightsbridge and Belgravia, Lancaster Gate, Little Venice, Maida Vale, Marylebone, Pimlico North, Pimlico South, Queen's Park, Regent's Park, St James's, Vincent Square, West End and Westbourne.",
      "The data comes from an anonymous youth survey. Taking part is voluntary, and participants can stop at any time.",
      `${dataCollectionStage} No findings have been published yet.`,
      "The WCPI is not an official statistic. It is an independent research project and is not affiliated with, endorsed by, or commissioned by Westminster City Council, the UK Parliament, or any government body. It does not measure the engagement of adults.",
    ] as string[],
    comingSoon: "A plain summary of what the index covers is coming soon.",
  },
};
