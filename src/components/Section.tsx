import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type Tone = "paper" | "white" | "navy" | "orange";

const toneClass: Record<Tone, string> = {
  paper: "bg-paper",
  white: "bg-white",
  navy: "bg-navy text-paper on-navy",
  orange: "bg-orange text-ink on-orange",
};

/** A page section with the standard 96/64px rhythm. */
export function Section({
  id,
  tone = "paper",
  className,
  innerClassName,
  labelledBy,
  children,
}: {
  id?: string;
  tone?: Tone;
  className?: string;
  innerClassName?: string;
  labelledBy?: string;
  children: ReactNode;
}) {
  return (
    <section
      id={id}
      aria-labelledby={labelledBy}
      className={cn("section", toneClass[tone], className)}
    >
      <div className={cn("container-site", innerClassName)}>{children}</div>
    </section>
  );
}

/**
 * Every section opens the same way: a small tracked label, a 40px orange
 * rule, then the heading. When a section has no separate heading, the label
 * itself becomes the heading, set in display type under the rule.
 */
export function SectionIntro({
  label,
  heading,
  headingId,
  as: Heading = "h2",
  tone = "light",
  className,
}: {
  label: string;
  heading?: string;
  headingId?: string;
  as?: "h2" | "h3";
  tone?: "light" | "orange" | "navy";
  className?: string;
}) {
  const labelColour =
    tone === "orange" ? "text-ink" : tone === "navy" ? "text-paper" : "text-orange-deep";
  const headingColour = tone === "orange" ? "text-ink" : tone === "navy" ? "text-paper" : "";
  const text = heading ?? label;
  // Uppercase runs stay under about six words; longer headings go sentence case.
  const long = text.split(/\s+/).length > 6;
  return (
    <div className={cn("mb-8 lg:mb-12", className)} data-reveal>
      {heading && <p className={cn("label mb-3", labelColour)}>{label}</p>}
      <span className={cn("section-rule", tone === "orange" && "bg-ink")} aria-hidden="true" />
      <Heading
        id={headingId}
        className={cn(
          "mt-5",
          long
            ? "display-sentence text-[2rem] md:text-[2.5rem] lg:text-[3rem]"
            : "display text-[2.5rem] md:text-[3.25rem] lg:text-[4rem]",
          headingColour,
        )}
      >
        {text}
      </Heading>
    </div>
  );
}
