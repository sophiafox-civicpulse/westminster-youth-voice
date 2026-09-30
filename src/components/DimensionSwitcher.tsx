import { useRef, type KeyboardEvent } from "react";
import { dimensions, type DimensionId } from "@/data/dimensions";
import { cn } from "@/lib/utils";

/**
 * A segmented control of the five dimensions. It behaves as a radio group:
 * Tab moves into it, arrow keys move between options and select them.
 * Options without data are shown but can't be chosen.
 */
export function DimensionSwitcher({
  value,
  available,
  onChange,
  label,
}: {
  value: DimensionId;
  available: readonly DimensionId[];
  onChange: (id: DimensionId) => void;
  label: string;
}) {
  const refs = useRef<Record<string, HTMLButtonElement | null>>({});
  const enabled = dimensions.filter((d) => available.includes(d.id));

  function onKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    const keys = ["ArrowRight", "ArrowDown", "ArrowLeft", "ArrowUp", "Home", "End"];
    if (!keys.includes(event.key)) return;
    event.preventDefault();
    const index = enabled.findIndex((d) => d.id === value);
    let next = index;
    if (event.key === "ArrowRight" || event.key === "ArrowDown")
      next = (index + 1) % enabled.length;
    if (event.key === "ArrowLeft" || event.key === "ArrowUp")
      next = (index - 1 + enabled.length) % enabled.length;
    if (event.key === "Home") next = 0;
    if (event.key === "End") next = enabled.length - 1;
    const target = enabled[next];
    if (!target) return;
    onChange(target.id);
    refs.current[target.id]?.focus();
  }

  return (
    <div
      role="radiogroup"
      aria-label={label}
      className="grid grid-cols-1 border-t border-l border-navy sm:grid-cols-5"
    >
      {dimensions.map((d) => {
        const selected = d.id === value;
        const disabled = !available.includes(d.id);
        return (
          <button
            key={d.id}
            ref={(el) => {
              refs.current[d.id] = el;
            }}
            type="button"
            role="radio"
            aria-checked={selected}
            aria-disabled={disabled || undefined}
            disabled={disabled}
            tabIndex={selected ? 0 : -1}
            onClick={() => onChange(d.id)}
            onKeyDown={onKeyDown}
            className={cn(
              "flex min-h-11 items-center gap-2 border-r border-b border-navy px-4 py-3 text-left text-sm font-semibold transition-colors duration-150",
              selected ? "bg-navy text-paper" : "bg-white text-navy hover:bg-navy-tint",
              disabled && "cursor-default bg-paper hover:bg-paper",
            )}
          >
            <span className="display tabular text-xl" aria-hidden="true">
              {d.number}
            </span>
            {d.name}
            {disabled && <span className="ml-auto text-xs font-normal">No data</span>}
          </button>
        );
      })}
    </div>
  );
}
