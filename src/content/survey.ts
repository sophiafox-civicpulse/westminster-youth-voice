// Engagement platform (/get-involved).
//
// The survey itself lives on a separate form platform. Never build a survey
// form on this site, and never list the individual questions here.

import { surveySections } from "./shared";

export const survey = {
  title: "Engagement platform",
  subtitle: "For 16-18 year olds who live in Westminster",
  intro:
    "Civic Pulse's engagement platform gives young people in Westminster a direct line to decision-makers. Every contribution builds a picture of how 16–18 year olds experience local democracy, ward by ward. We take that evidence to councillors, council officers and the Westminster Youth Council.",
  whoFor: {
    label: "Who it's for",
    text: "16-18 year olds who live in Westminster.",
  },
  covers: {
    label: "What we want to hear about",
    heading: "Four sections",
    sections: surveySections,
  },
  answers: {
    label: "Your contributions",
    points: ["Your contributions are anonymous, and taking part is voluntary."],
    privacyLead: "Read how we handle your data on our",
    privacyLink: "privacy page",
  },
  start: {
    label: "Have your say",
  },
};
