// Take the survey (/survey).
//
// The survey itself lives on a separate form platform. Never build a survey
// form on this site, and never list the individual questions here.

import { surveySections } from "./shared";

export const survey = {
  title: "Take the survey",
  subtitle: "For 16-18 year olds who live in Westminster",
  intro:
    "This survey takes around 5 minutes and is aimed at helping us understand what youth engagement looks like, practically, in Westminster. It will ask about your knowledge of local politics, your past engagement in civic activity, how much influence you feel you have, and whether you have had the chance to get involved. The answers are anonymous and you will be able to stop at any time.",
  whoFor: {
    label: "Who it's for",
    text: "16-18 year olds who live in Westminster.",
  },
  covers: {
    label: "What it covers",
    heading: "Four sections",
    sections: surveySections,
  },
  answers: {
    label: "Your answers",
    points: [
      "Your answers are anonymous.",
      "Taking part is voluntary.",
      "You can stop at any time.",
    ],
    privacyLead: "Read more about how data is handled on our",
    privacyLink: "privacy page",
  },
  start: {
    label: "Start the survey",
  },
};
