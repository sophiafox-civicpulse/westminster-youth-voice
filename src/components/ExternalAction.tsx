import { hasValue } from "@/data/site";

/**
 * A link to an external URL from site.ts (survey, brief). An empty URL renders
 * a disabled button, never an <a> with an empty href.
 */
export function ExternalAction({
  href,
  label,
  disabledLabel,
}: {
  href: string;
  label: string;
  disabledLabel: string;
}) {
  if (!hasValue(href)) {
    return (
      <button type="button" disabled aria-disabled="true">
        {disabledLabel}
      </button>
    );
  }
  return (
    <a href={href} target="_blank" rel="noopener noreferrer">
      {label}
    </a>
  );
}
