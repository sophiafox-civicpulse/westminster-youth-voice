// One icon style across the site: monoline, 1.25px strokes, never filled.
export const ICON_STROKE = 1.25;

/**
 * A thin location ring and pin, drawn by hand for the hero. It stands where a
 * tile would be, as the spatial device of the grid.
 */
export function LocationPin({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 64"
      width="64"
      height="64"
      fill="none"
      stroke="currentColor"
      strokeWidth={ICON_STROKE}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path
        vectorEffect="non-scaling-stroke"
        d="M32 52c-9-9.5-15-17.6-15-25a15 15 0 0 1 30 0c0 7.4-6 15.5-15 25Z"
      />
      <circle vectorEffect="non-scaling-stroke" cx="32" cy="27" r="5.5" />
      <ellipse vectorEffect="non-scaling-stroke" cx="32" cy="55" rx="14" ry="3.5" />
      <ellipse vectorEffect="non-scaling-stroke" cx="32" cy="55" rx="24" ry="6.5" />
    </svg>
  );
}
