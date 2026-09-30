/*
 * Westminster's 18 wards, in display order.
 *
 * ---------------------------------------------------------------------------
 * FINDINGS DATA FORMAT
 * ---------------------------------------------------------------------------
 * Ward results are NOT typed into this file. They go in
 * src/data/findings.csv, one row per ward per dimension, in this exact
 * column order, with this header line:
 *
 *   ward_id,dimension_id,score,n,period
 *
 *   ward_id       one of the ids below, e.g. marylebone, queens-park
 *   dimension_id  political-knowledge | participation | efficacy |
 *                 institutional-trust | access-to-opportunity
 *   score         a number from 0 to 100 (decimals allowed)
 *   n             how many people answered for that ward and dimension
 *                 (a whole number)
 *   period        a label for when the data was collected, e.g. "Spring 2027"
 *                 (quote it if it contains a comma)
 *
 * Example row:
 *
 *   marylebone,efficacy,62.5,24,Spring 2027
 *
 * Rules applied when the site builds (see src/lib/findings.ts):
 *   - A row with an unknown ward or dimension, or a score outside 0-100, is
 *     dropped and logged. It never shows as a blank or "NaN" tile.
 *   - If n is below MIN_RESPONDENTS (10), the ward shows "Not enough
 *     responses yet" for that dimension instead of a score. Small samples can
 *     mislead, and can identify individuals.
 *   - A ward with no row for a dimension shows as "no data yet".
 *
 * Full instructions for Sophia: docs/FINDINGS-UPDATE.md.
 */

import type { DimensionId } from "./dimensions";

/** One ward's result on one dimension. Every field is optional until data exists. */
export type DimensionResult = {
  /** 0-100 */
  score?: number;
  /** Number of respondents behind the score. */
  n?: number;
  /** e.g. "Spring 2027" */
  period?: string;
};

export type Ward = {
  id: string;
  name: string;
  /** Filled in at build time from src/data/findings.csv. Undefined for now. */
  results?: Partial<Record<DimensionId, DimensionResult>>;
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
