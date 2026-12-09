// Loads and validates ward findings from src/data/findings.csv.
// The data format is documented at the top of src/data/wards.ts.

import csvText from "@/data/findings.csv?raw";
import { dimensions, isDimensionId, type DimensionId } from "@/data/dimensions";
import { wards, type DimensionResult, type Ward } from "@/data/wards";
import { SCORE_MAX, type WardTileState } from "./scale";

/**
 * Minimum respondents for a ward's score on a dimension to be shown. Below
 * this, the tile reads "Not enough responses yet". Small samples can both
 * mislead and identify individuals.
 */
export const MIN_RESPONDENTS = 10;

export const NOT_ENOUGH_RESPONSES = "Not enough responses yet";

export const CSV_COLUMNS = ["ward_id", "dimension_id", "score", "n", "period"] as const;

export type FindingRow = {
  wardId: string;
  dimensionId: DimensionId;
  score: number;
  n: number;
  period: string;
};

export type Findings = {
  wards: Ward[];
  /** Dimensions with at least one valid row (including under-threshold ones). */
  dimensionsWithData: DimensionId[];
  hasData: boolean;
  periods: string[];
  dropped: { line: number; reason: string }[];
};

/** Splits one CSV line, honouring double-quoted fields. */
function splitCsvLine(line: string): string[] {
  const out: string[] = [];
  let field = "";
  let quoted = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (quoted) {
      if (ch === '"' && line[i + 1] === '"') {
        field += '"';
        i++;
      } else if (ch === '"') quoted = false;
      else field += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === ",") {
      out.push(field);
      field = "";
    } else field += ch;
  }
  out.push(field);
  return out.map((f) => f.trim());
}

const wardIds = new Set(wards.map((w) => w.id));

// Problems are logged on the server (build and page render), not in visitors' browsers.
function warn(message: string) {
  if (typeof window === "undefined") console.warn(message);
}

/**
 * Parses CSV text into validated rows. Invalid rows are dropped, logged and
 * reported in `dropped`; they never reach the page.
 */
export function parseFindings(text: string): {
  rows: FindingRow[];
  dropped: Findings["dropped"];
} {
  const rows: FindingRow[] = [];
  const dropped: Findings["dropped"] = [];
  const seen = new Set<string>();
  const lines = text.replace(/^\uFEFF/, "").split(/\r?\n/);

  lines.forEach((raw, index) => {
    const lineNo = index + 1;
    const line = raw.trim();
    if (!line || line.startsWith("#")) return;
    const cells = splitCsvLine(line);
    if (index === 0 && cells[0] === CSV_COLUMNS[0]) return; // header

    const drop = (reason: string) => {
      dropped.push({ line: lineNo, reason });
      warn(`[civic-pulse] findings.csv line ${lineNo} dropped: ${reason}`);
    };

    const [wardId = "", dimensionId = "", scoreText = "", nText = "", period = ""] = cells;
    if (!wardIds.has(wardId)) return drop(`unknown ward "${wardId}"`);
    if (!isDimensionId(dimensionId)) return drop(`unknown dimension "${dimensionId}"`);
    const score = Number(scoreText);
    if (scoreText === "" || !Number.isFinite(score) || score < 0 || score > SCORE_MAX) {
      return drop(`score "${scoreText}" is not between 0 and ${SCORE_MAX}`);
    }
    const n = Number(nText);
    if (nText === "" || !Number.isInteger(n) || n < 0) {
      return drop(`n "${nText}" is not a whole number`);
    }
    const key = `${wardId}:${dimensionId}`;
    if (seen.has(key)) return drop(`duplicate row for ${wardId} / ${dimensionId}`);
    seen.add(key);
    if (n < MIN_RESPONDENTS) {
      warn(
        `[civic-pulse] findings.csv line ${lineNo}: ${wardId} / ${dimensionId} has n=${n}, below ${MIN_RESPONDENTS}; showing "${NOT_ENOUGH_RESPONSES}".`,
      );
    }
    rows.push({ wardId, dimensionId, score, n, period });
  });

  return { rows, dropped };
}

export function buildFindings(text: string): Findings {
  const { rows, dropped } = parseFindings(text);
  const byWard = new Map<string, Partial<Record<DimensionId, DimensionResult>>>();
  for (const row of rows) {
    const results = byWard.get(row.wardId) ?? {};
    results[row.dimensionId] = { score: row.score, n: row.n, period: row.period };
    byWard.set(row.wardId, results);
  }
  const withData = new Set(rows.map((r) => r.dimensionId));
  return {
    wards: wards.map((w) => {
      const results = byWard.get(w.id);
      return results ? { ...w, results } : { ...w };
    }),
    dimensionsWithData: dimensions.map((d) => d.id).filter((id) => withData.has(id)),
    hasData: rows.length > 0,
    periods: [...new Set(rows.map((r) => r.period).filter(Boolean))],
    dropped,
  };
}

/** Findings from the committed CSV, validated once per build. */
export const findingsData: Findings = buildFindings(csvText);

/** What each ward tile should show for one dimension. */
export function tileStates(
  data: Findings,
  dimensionId: DimensionId,
): Record<string, WardTileState> {
  const states: Record<string, WardTileState> = {};
  for (const ward of data.wards) {
    const result = ward.results?.[dimensionId];
    if (!result || typeof result.score !== "number" || typeof result.n !== "number") {
      states[ward.id] = { kind: "empty" };
    } else if (result.n < MIN_RESPONDENTS) {
      states[ward.id] = { kind: "insufficient", label: NOT_ENOUGH_RESPONSES };
    } else {
      states[ward.id] = { kind: "score", score: result.score };
    }
  }
  return states;
}
