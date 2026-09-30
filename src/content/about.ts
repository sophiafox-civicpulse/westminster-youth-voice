// About the project (/about).

import type { SourcedFigure } from "./types";
import { isFigureShown } from "./types";
import { coreQuestion, nonAffiliation } from "./shared";

/**
 * needsSource: the 2026 local election turnout. Turn `show` on only after
 * filling in `source.name` and `source.url`.
 */
export const localTurnout: SourcedFigure = {
  needsSource: true,
  show: false,
  text: "the borough saw only 45% turnout in the highest-turnout ward during the 2026 local council elections",
  source: { name: "", url: "" },
};

/**
 * needsSource: the 2024 General Election turnout. Westminster borough spans
 * more than one constituency, so this figure also needs `constituency`
 * filled in (e.g. the constituency's official name) before it can show.
 */
export const generalElectionTurnout: SourcedFigure & { constituency: string } = {
  needsSource: true,
  show: false,
  constituency: "",
  text: "a 53% turnout in the 2024 General Election",
  source: { name: "", url: "" },
};

const opening = "Despite Westminster operating as the heart of political activity in Britain";

const rest =
  "The WCPI is an independent research project measuring political knowledge, participation, efficacy, institutional trust, and access to opportunity amongst 16-18 year olds across Westminster's 18 wards. The project aims to diagnose where and why democratic disengagement occurs, and to turn those findings into concrete policy recommendations for the Westminster Council.";

export type IntroPart = { text: string; source?: { name: string; url: string } };

/**
 * Builds the opening paragraph from Sophia's text. With both figures hidden
 * (the default), the first two sentences collapse into one that makes no
 * numerical claim:
 *
 *   "Despite Westminster operating as the heart of political activity in
 *   Britain, election turnout in the borough likely masks even lower
 *   engagement amongst the borough's youngest eligible (and near-eligible)
 *   voters."
 */
export function aboutIntro(): IntroPart[] {
  const showLocal = isFigureShown(localTurnout);
  const showGeneral =
    isFigureShown(generalElectionTurnout) && generalElectionTurnout.constituency.trim() !== "";
  const youngest =
    "even lower engagement amongst the borough's youngest eligible (and near-eligible) voters.";

  if (!showLocal && !showGeneral) {
    return [
      {
        text: `${opening}, election turnout in the borough likely masks ${youngest} ${rest}`,
      },
    ];
  }

  const general = `${generalElectionTurnout.text} in ${generalElectionTurnout.constituency.trim()}`;
  if (showLocal && showGeneral) {
    return [
      { text: `${opening}, ${localTurnout.text}`, source: localTurnout.source },
      { text: `, as well as ${general}`, source: generalElectionTurnout.source },
      { text: `. These figures likely mask ${youngest} ${rest}` },
    ];
  }
  const first = showLocal
    ? { text: `${opening}, ${localTurnout.text}`, source: localTurnout.source }
    : { text: `${opening}, the borough saw ${general}`, source: generalElectionTurnout.source };
  return [first, { text: `. This figure likely masks ${youngest} ${rest}` }];
}

export const about = {
  title: "About the project",
  subtitle: "An independent research project",
  question: { label: "The question", text: coreQuestion },
  dimensions: {
    label: "What we measure",
    heading: "Five dimensions",
    comingSoon: "Descriptions of each dimension are coming soon.",
  },
  team: {
    label: "Who's behind it",
    name: "Sophia Fox",
    role: "Project lead",
    /** Empty until Sophia supplies a bio. Renders "Coming soon". */
    bio: "",
    bioComingSoon: "A short biography is coming soon.",
  },
  independence: {
    label: "Independence",
    text: nonAffiliation,
  },
  brief: {
    label: "Project brief",
    comingSoon: "A one-page project brief will be available to download here.",
  },
};
