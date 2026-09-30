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
  description: string;
};

export const dimensions: readonly Dimension[] = [
  { id: "political-knowledge", number: "01", name: "Political knowledge", description: "" },
  { id: "participation", number: "02", name: "Participation", description: "" },
  { id: "efficacy", number: "03", name: "Efficacy", description: "" },
  { id: "institutional-trust", number: "04", name: "Institutional trust", description: "" },
  { id: "access-to-opportunity", number: "05", name: "Access to opportunity", description: "" },
];

export const dimensionIds = dimensions.map((d) => d.id);

export function isDimensionId(value: unknown): value is DimensionId {
  return typeof value === "string" && (dimensionIds as readonly string[]).includes(value);
}
