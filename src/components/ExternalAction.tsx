import { hasValue } from "@/data/site";
import { PillAnchor, PillDisabled, type PillVariant } from "./Pill";

/**
 * A link to an external URL from site.ts (survey, brief). An empty URL renders
 * a disabled "Coming soon" pill, never an <a> with an empty href. A filled URL
 * opens in a new tab with rel="noopener".
 */
export function ExternalAction({
  href,
  label,
  disabledLabel,
  variant = "primary",
}: {
  href: string;
  label: string;
  disabledLabel: string;
  variant?: PillVariant;
}) {
  if (!hasValue(href)) {
    return <PillDisabled>{disabledLabel}</PillDisabled>;
  }
  return (
    <PillAnchor href={href} variant={variant} external>
      {label}
    </PillAnchor>
  );
}
