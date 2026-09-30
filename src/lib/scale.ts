// The index scale used by the ward grid.

/** Maximum score on the index scale. */
export const SCORE_MAX = 100;

/** Number of colour steps in the sequential ward scale. */
export const SCALE_STEPS = 5;

/** Maps a 0-100 score to a colour step, 0 (lightest) to 4 (navy). */
export function scoreStep(score: number): number {
  const clamped = Math.min(SCORE_MAX, Math.max(0, score));
  return Math.min(SCALE_STEPS - 1, Math.floor((clamped / SCORE_MAX) * SCALE_STEPS));
}

/** What one ward tile shows. */
export type WardTileState =
  { kind: "empty" } | { kind: "insufficient"; label: string } | { kind: "score"; score: number };
