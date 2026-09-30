// Westminster's 18 wards, in display order.
//
// Scores are undefined until survey data exists.

export type Ward = {
  id: string;
  name: string;
  scores?: Partial<Record<string, number>>;
};

export const wards: readonly Ward[] = [
  { id: "abbey-road", name: "Abbey Road" },
  { id: "bayswater", name: "Bayswater" },
  { id: "church-street", name: "Church Street" },
  { id: "harrow-road", name: "Harrow Road" },
  { id: "hyde-park", name: "Hyde Park" },
  { id: "knightsbridge-and-belgravia", name: "Knightsbridge and Belgravia" },
  { id: "lancaster-gate", name: "Lancaster Gate" },
  { id: "little-venice", name: "Little Venice" },
  { id: "maida-vale", name: "Maida Vale" },
  { id: "marylebone", name: "Marylebone" },
  { id: "pimlico-north", name: "Pimlico North" },
  { id: "pimlico-south", name: "Pimlico South" },
  { id: "queens-park", name: "Queen's Park" },
  { id: "regents-park", name: "Regent's Park" },
  { id: "st-jamess", name: "St James's" },
  { id: "vincent-square", name: "Vincent Square" },
  { id: "west-end", name: "West End" },
  { id: "westbourne", name: "Westbourne" },
];
