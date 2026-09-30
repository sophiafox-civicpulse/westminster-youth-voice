import { Link } from "@tanstack/react-router";
import { dimensions } from "@/data/dimensions";
import { comingSoonLabel } from "@/content/shared";
import { cn } from "@/lib/utils";
import { dimensionIcons } from "@/lib/dimension-icons";
import { ICON_STROKE } from "./icons";
import { ComingSoon } from "./ComingSoon";

/**
 * The five dimensions as a modular row: 5 across on desktop, 2 then 3 on
 * tablet, stacked on mobile. Each tile carries the big number, a line icon,
 * the name and the description (or "Coming soon").
 */
export function DimensionTiles({
  comingSoon,
  linkTo,
  headingLevel = "h3",
}: {
  /** One line shown under the row while descriptions are missing. */
  comingSoon: string;
  /** When set, each tile links here. */
  linkTo?: string;
  headingLevel?: "h3" | "h4";
}) {
  const Heading = headingLevel;
  const anyMissing = dimensions.some((d) => !d.description);
  return (
    <>
      <ol
        role="list"
        className="grid grid-cols-1 border-t border-l border-navy md:grid-cols-6 lg:grid-cols-5"
      >
        {dimensions.map((d, i) => {
          const Icon = dimensionIcons[d.id];
          return (
            <li
              key={d.id}
              data-reveal
              style={{ ["--reveal-delay" as string]: `${i * 60}ms` }}
              className={cn(
                "group relative flex flex-col gap-4 border-r border-b border-navy bg-white p-6 transition-colors duration-150",
                i < 2 ? "md:col-span-3" : "md:col-span-2",
                "lg:col-span-1",
                linkTo && "card-accent hover:bg-navy-tint focus-within:bg-navy-tint",
              )}
            >
              <div className="flex items-start justify-between">
                <span
                  className="display tabular text-[4rem] leading-[0.85] text-navy"
                  aria-hidden="true"
                >
                  {d.number}
                </span>
                <Icon
                  aria-hidden="true"
                  className="card-icon text-navy"
                  size={32}
                  strokeWidth={ICON_STROKE}
                />
              </div>
              <Heading className="font-sans text-lg font-semibold leading-snug text-navy">
                <span className="sr-only">{d.number}. </span>
                {linkTo ? (
                  <Link
                    to={linkTo}
                    className="after:absolute after:inset-0 after:content-[''] focus-visible:outline-none"
                  >
                    {d.name}
                  </Link>
                ) : (
                  d.name
                )}
              </Heading>
              {d.description ? (
                <p className="text-base text-ink">{d.description}</p>
              ) : (
                <p className="label mt-auto border-t border-dashed border-navy pt-3 text-orange-deep">
                  {comingSoonLabel}
                </p>
              )}
            </li>
          );
        })}
      </ol>
      {anyMissing && <ComingSoon className="mt-8">{comingSoon}</ComingSoon>}
    </>
  );
}
