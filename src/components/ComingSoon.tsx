import { comingSoonLabel } from "@/content/shared";
import { cn } from "@/lib/utils";

/**
 * The one designed empty state, used everywhere something isn't supplied
 * yet. A dashed navy rule, a tracked label and one line of text: it should
 * read as a decision, not an apology.
 */
export function ComingSoon({
  children,
  className,
  tone = "light",
}: {
  children: string;
  className?: string;
  tone?: "light" | "navy";
}) {
  return (
    <div
      className={cn(
        "border-t border-dashed pt-5 pb-6",
        tone === "navy" ? "border-paper" : "border-navy",
        className,
      )}
    >
      <p className={cn("label", tone === "navy" ? "text-paper" : "text-orange-deep")}>
        {comingSoonLabel}
      </p>
      <p className={cn("mt-2 measure", tone === "navy" ? "text-paper" : "text-navy")}>{children}</p>
    </div>
  );
}
