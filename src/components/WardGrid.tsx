import type { CSSProperties } from "react";
import type { Ward } from "@/data/wards";
import { LocationPin } from "@/components/icons";
import { cn } from "@/lib/utils";
import { SCORE_MAX, scoreStep, type WardTileState } from "@/lib/scale";

// Five-step sequential scale, navy-tint to navy. Text switches to paper on
// the two darkest steps (paper on scale-3 is 5.44:1, on scale-4 10.67:1; ink
// on scale-0..2 is 14.66, 9.42 and 5.53:1).
const STEP_CLASSES = [
  "bg-scale-0 text-ink",
  "bg-scale-1 text-ink",
  "bg-scale-2 text-ink",
  "bg-scale-3 text-paper",
  "bg-scale-4 text-paper",
] as const;

/**
 * The 18 wards as one modular block. Presentational: pass the ward list, an
 * optional selected dimension, and an optional state per ward. With no
 * state, every tile shows the hatched "no data" state.
 */
export function WardGrid({
  wards,
  dimensionName,
  states,
  columns = "responsive",
  cascade = false,
  interactive = true,
  muted = false,
  className,
  label,
}: {
  wards: readonly Ward[];
  /** Name of the selected dimension, used in screen-reader text. */
  dimensionName?: string;
  states?: Readonly<Record<string, WardTileState | undefined>>;
  /**
   * "responsive": 3 columns on mobile, 6 from 768px. "three": always 3.
   * "four": 3 on mobile, 4 from 768px; the two spare cells in the last row
   * become the location pin and a blank.
   */
  columns?: "responsive" | "three" | "four";
  /** Fill the tiles in one by one (hero only). */
  cascade?: boolean;
  /**
   * Scored tiles are keyboard stops so their score can be inspected. The
   * hero turns this off: its grid is a preview, and 18 stops there would sit
   * between the visitor and the page's main actions.
   */
  interactive?: boolean;
  /**
   * Names only, greyed out, no scores or "no data" marks: the Impact page,
   * where ward data is shared with partners on request.
   */
  muted?: boolean;
  className?: string;
  /** Accessible name for the list. */
  label: string;
}) {
  return (
    <ul
      role="list"
      aria-label={label}
      className={cn(
        "grid grid-cols-3 border-t border-l border-navy",
        columns === "responsive" && "md:grid-cols-6",
        columns === "four" && "md:grid-cols-4",
        cascade && "hero-cascade",
        muted && "opacity-40",
        className,
      )}
    >
      {wards.map((ward, index) => {
        const state: WardTileState = muted
          ? { kind: "empty" }
          : (states?.[ward.id] ?? { kind: "empty" });
        const hasData = state.kind === "score";
        const step = hasData ? scoreStep(state.score) : 0;
        return (
          <li
            key={ward.id}
            style={{ "--tile-index": index } as CSSProperties}
            tabIndex={hasData && interactive ? 0 : undefined}
            className={cn(
              "ward-tile relative flex min-h-[84px] flex-col justify-between gap-2 border-r border-b border-navy p-2 sm:p-2.5 transition-[background-color,color,box-shadow] duration-300 ease-[var(--ease-out-soft)] md:min-h-[96px] md:p-3",
              !muted &&
                "hover:shadow-[inset_0_0_0_2px_var(--orange)] focus-visible:shadow-[inset_0_0_0_2px_var(--orange)] focus-visible:outline-none",
              hasData ? STEP_CLASSES[step] : muted ? "text-navy" : "hatch text-navy",
            )}
          >
            <span className="ward-name font-display text-[0.75rem] font-semibold uppercase leading-[1.1] tracking-[0.03em] hyphens-auto sm:text-[0.8125rem] sm:tracking-[0.06em] [overflow-wrap:anywhere]">
              {ward.name}
            </span>
            {state.kind === "score" ? (
              <span className="tabular font-display text-2xl font-semibold leading-none">
                <span aria-hidden="true">{Math.round(state.score)}</span>
                <span className="sr-only">
                  : {Math.round(state.score)} out of {SCORE_MAX}
                  {dimensionName ? ` for ${dimensionName.toLowerCase()}` : ""}
                </span>
              </span>
            ) : state.kind === "insufficient" ? (
              <span className="ward-note text-[0.75rem] leading-tight">
                <span className="sr-only">: </span>
                {state.label}
              </span>
            ) : muted ? null : (
              <span className="font-display text-xl leading-none">
                <span aria-hidden="true">—</span>
                <span className="sr-only">: no data yet</span>
              </span>
            )}
          </li>
        );
      })}
      {columns === "four" && (
        <>
          <li
            aria-hidden="true"
            className="relative hidden min-h-[96px] border-r border-b border-navy text-navy md:block"
          >
            {/* Positioned so the pin never sets the row height; it shrinks with short rows. */}
            <LocationPin className="absolute inset-0 m-auto size-[min(64px,70%)]" />
          </li>
          <li aria-hidden="true" className="hidden border-r border-b border-navy md:block" />
        </>
      )}
    </ul>
  );
}

/** The five-step legend, shown only when there is data. */
export function WardScaleLegend({ className }: { className?: string }) {
  return (
    <div className={cn("flex items-center gap-3", className)}>
      <span className="label text-navy tabular">0</span>
      <span className="flex" aria-hidden="true">
        {STEP_CLASSES.map((c) => (
          <span key={c} className={cn("h-3 w-8 border border-navy -ml-px first:ml-0", c)} />
        ))}
      </span>
      <span className="label text-navy tabular">{SCORE_MAX}</span>
      <span className="sr-only">
        Scale from 0 to {SCORE_MAX}; darker tiles mean a higher score.
      </span>
    </div>
  );
}
