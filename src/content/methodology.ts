// Methodology (/methodology).
//
// Sections marked `comingSoon` are decisions Sophia has to make. Do not write
// them on her behalf.

import { surveySections } from "./shared";

export const methodology = {
  title: "Methodology",
  build: {
    label: "How Civic Pulse works",
    text: "Civic Pulse is built for Westminster. It gathers the views of 16–18 year olds across the borough's 18 wards through a short anonymous survey. Each dimension is measured by a set of questions and respondents are converted into a score from 0 to 100.\n\nScoring: agreement/trust questions use a five-point scale. Knowledge questions are marked correct or incorrect. Any negatively worded questions are reverse-scored so that a higher number means stronger civic engagement on that dimension.\n\nDimension scores: each respondent’s answers are averaged within each dimension, then rescaled from 0 to 100.\n\nOverall index: the overall score given to each respondent is the equal-weighted average of the dimension scores. Equal weighting is deliberately implemented so there is no way to rank which dimension matters the most.\n\nWard-level results: respondent scores are grouped by ward and averaged. Wards with fewer than 10 responses are not published individually to ensure anonymity and avoid unreliability.\n\nThe methodology (including question wording and scoring rules) is published so that it can be scrutinised by anybody.",
    comingSoon: "Details of how survey answers become ward scores are coming soon.",
  },
  dimensions: {
    label: "What we focus on",
    heading: "Five dimensions",
  },
  survey: {
    label: "The engagement platform",
    heading: "Four sections",
    sections: surveySections,
  },
  ethics: {
    label: "Ethics and safeguarding",
    stated: [
      "Responses are anonymous.",
      "Taking part is voluntary.",
      "Participants can stop at any time.",
      "The survey is for 16–18 year olds.",
    ],
    pending: [
      {
        label: "Data retention",
        text: "This project handles data in line with the UK GDPR and the Data Protection Act 2018. Because many of our respondents are under 18, we apply data minimisation and treat their information with particular care.\n\nWhat is collected: survey answers plus age and ward. Names, addresses, and contact details are not requested in the survey.\n\nWhy: solely to calculate the index, ensure all respondents sit in the age sample, and produce research findings about civic participation in Westminster.\n\nHow long: raw response data is kept securely until 31 August 2027 and then permanently deleted. Anonymised, aggregated results (which cannot identify anyone) may be kept indefinitely for research and policy development.\n\nStorage and security: data is held on password-protected, access-restricted storage and is accessible only to the project lead.\n\nNo selling or sharing of data to third parties, except to Westminster City Council as part of a policy recommendation report.",
        comingSoon: "How long responses are kept is coming soon.",
      },
      {
        label: "Access to responses",
        text: "Who sees individual responses?\nOnly the project lead – responses are anonymous and never linked to a name or address.\n\nWhat are my rights?\nUnder UK data protection law, you have rights over your personal data, including to ask what we hold and request deletion. Because the survey is anonymous, we are usually unable to identify which responses are yours so we cannot withdraw them after submission. You are able to stop at any point before submitting and nothing is saved.\n\nWhat does the involvement of partner organisations look like?\nStakeholders such as youth organisations and WCC receive only published, aggregated findings, rather than raw data.\n\nWho do I contact about questions or concerns?\nContact contact@civicpulse.org.uk . If you are unhappy with how your data has been handled, you can complain to the Information Commissioner’s Office (ico.org.uk).",
        comingSoon: "Who can access responses is coming soon.",
      },
      {
        label: "Reporting results",
        text: "Results are reported at ward level and for Westminster overall, always as aggregated figures.\n\nNo individual or group small enough to risk identification is ever singled out. Results for small groups/wards are suppressed or combined.\n\nFindings are published on this website, with the full methodology and number of responses behind each figure.\n\nResults are presented as a snapshot of the young people who responded, not as definitive facts about all young people in Westminster. Differences between wards are reported with appropriate caution.\n\nAny corrections to published results will be noted openly.",
        comingSoon: "How results will be reported is coming soon.",
      },
    ],
  },
  limitations: {
    label: "Limitations",
    text: "We think it is important to be transparent about what this index does and does not show.\n\nIt is not a representative sample: respondents choose to take part, so those who answer are likely to be more interested in politics than those who do not.\n\nSmall numbers at ward level: some wards will have few responses due to sample constraints, making ward comparisons less reliable than the borough-wide picture.\n\nSelf-reported data: people may overstate participation or knowledge, or answer in a way they feel looks best.\n\nSimplified measurement: civic life is highly complex. A short survey cannot capture every form of participation, particularly informal or online activism.\n\nChoices in design: question wording, equal weighting and choice of dimensions all shape results. Other reasonable choices would produce somewhat different scores.\n\nA snapshot in time: the index shows engagement at one point in time, and cannot show causes/effects until repeated over time.",
    comingSoon: "The known limitations of Civic Pulse are coming soon.",
  },
  scope: {
    label: "What Civic Pulse focuses on, and what it doesn't",
    /**
     * Written to be quoted: plain sentences, facts already stated elsewhere on
     * the site, nothing more. Update the stage sentence when findings are
     * published.
     */
    paragraphs: [
      "Civic Pulse measures how young people aged 16–18 who live in Westminster experience local democracy. It covers five dimensions: political knowledge, participation, efficacy, institutional trust, and access to opportunity.",
      "It covers Westminster's 18 wards: Abbey Road, Bayswater, Church Street, Harrow Road, Hyde Park, Knightsbridge and Belgravia, Lancaster Gate, Little Venice, Maida Vale, Marylebone, Pimlico North, Pimlico South, Queen's Park, Regent's Park, St James's, Vincent Square, West End and Westbourne.",
      "The data comes from an anonymous youth survey. Taking part is voluntary, and participants can stop at any time.",
      "Ward-level data is available to partners on request.",
      "Civic Pulse data is not an official statistic. Civic Pulse is an independent youth platform and is not affiliated with, endorsed by, or commissioned by Westminster City Council, the UK Parliament, or any government body. It does not measure the engagement of adults.",
    ] as string[],
    comingSoon: "A plain summary of what Civic Pulse covers is coming soon.",
  },
};
