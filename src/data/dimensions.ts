// The five dimensions the index measures, in reporting order.
//
// Descriptions are left empty until Sophia supplies them. An empty
// description renders as "Coming soon"; do not fill these in on her behalf.

export type DimensionId =
  | "political-knowledge"
  | "participation"
  | "efficacy"
  | "institutional-trust"
  | "access-to-opportunity";

export type Dimension = {
  id: DimensionId;
  number: string;
  name: string;
  /** The first two sentences of the description, for the Home cards. */
  summary: string;
  /** The full description, shown on /about, /impact and /methodology. */
  description: string;
};

export const dimensions: readonly Dimension[] = [
  {
    id: "political-knowledge",
    number: "01",
    name: "Political knowledge",
    summary:
      "This dimension measures the extent to which young people understand how (local) politics and government work. Civic knowledge provides the foundations for informed participation because it helps individuals understand the system they are able to influence.",
    description:
      "This dimension measures the extent to which young people understand how (local) politics and government work. Civic knowledge provides the foundations for informed participation because it helps individuals understand the system they are able to influence. Within this dimension, we ask short factual questions, such as who represents your area in Parliament, what the responsibilities of Westminster City Council are, the minimum age of voting, and how the legislative process operates. We score these as right or wrong, and “don’t know” is counted as incorrect.",
  },
  {
    id: "participation",
    number: "02",
    name: "Participation",
    summary:
      "This measures the active engagement of young people in politics, rather than assessing the issues they care about. It covers both informal and formal civic activity.",
    description:
      "This measures the active engagement of young people in politics, rather than assessing the issues they care about. It covers both informal and formal civic activity. We ask whether the individual has signed a petition, contacted a councillor/MP, volunteered, joined a youth organisation, etc. Voting intention is used for those who are not yet eligible (16- and 17-year-olds). Higher scores mean a more regular and wider range of activity.",
  },
  {
    id: "efficacy",
    number: "03",
    name: "Efficacy",
    summary:
      "Efficacy is the belief that your involvement in politics can make a difference; we separate two types of efficacy. The first is internal efficacy (confidence in your own ability to understand political issues and take part effectively), and the second is external efficacy (the belief that politicians and institutions listen to young people consistently).",
    description:
      "Efficacy is the belief that your involvement in politics can make a difference; we separate two types of efficacy. The first is internal efficacy (confidence in your own ability to understand political issues and take part effectively), and the second is external efficacy (the belief that politicians and institutions listen to young people consistently). We ask respondents how far they agree with statements such as “People like me can influence decisions in my local area”, deeming low efficacy to be one of the clearest reasons for disengagement amongst capable young people.",
  },
  {
    id: "institutional-trust",
    number: "04",
    name: "Institutional trust",
    summary:
      "This measures how much confidence young people have in decision-making bodies. We ask respondents to rate their trust in Parliament, Westminster City Council, political parties, police, the courts, and the media.",
    description:
      "This measures how much confidence young people have in decision-making bodies. We ask respondents to rate their trust in Parliament, Westminster City Council, political parties, police, the courts, and the media. Trust and distrust are not interpreted as good and bad; instead, we feel that scepticism (if informed) can be healthy.",
  },
  {
    id: "access-to-opportunity",
    number: "05",
    name: "Access to opportunity",
    summary:
      "This dimension examines whether young people have real, practical routes into civic life rather than just a desire for engagement. We ask whether respondents know about local youth councils, volunteering schemes, community groups, and campaigns, and whether they feel as if these groups are accessible.",
    description:
      "This dimension examines whether young people have real, practical routes into civic life rather than just a desire for engagement. We ask whether respondents know about local youth councils, volunteering schemes, community groups, and campaigns, and whether they feel as if these groups are accessible. We also ask about barriers such as time, not hearing about opportunities, or feeling unwelcome. Higher scores mean young people see more accessible routes into local decision-making. This dimension is especially useful for comparing wards as opportunity can differ dramatically across neighbourhoods.",
  },
];

export const dimensionIds = dimensions.map((d) => d.id);

export function isDimensionId(value: unknown): value is DimensionId {
  return typeof value === "string" && (dimensionIds as readonly string[]).includes(value);
}
