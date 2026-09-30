import { innerPageHead } from "@/lib/seo";
import { seo } from "@/content/seo";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { findings } from "@/content/findings";
import { dimensions, isDimensionId, type DimensionId } from "@/data/dimensions";
import { findingsData, tileStates } from "@/lib/findings";
import { DimensionSwitcher } from "@/components/DimensionSwitcher";
import { DimensionTiles } from "@/components/DimensionTiles";
import { PageHeader } from "@/components/layout/PageHeader";
import { Section, SectionIntro } from "@/components/Section";
import { WardGrid, WardScaleLegend } from "@/components/WardGrid";

type FindingsSearch = { dimension?: DimensionId };

export const Route = createFileRoute("/findings")({
  head: () => innerPageHead(seo.findings.page, seo.findings.description, "/findings"),
  validateSearch: (search: Record<string, unknown>): FindingsSearch =>
    isDimensionId(search["dimension"]) ? { dimension: search["dimension"] } : {},
  component: FindingsPage,
});

function FindingsPage() {
  const search = Route.useSearch();
  const navigate = useNavigate({ from: "/findings" });
  const data = findingsData;
  const available = data.dimensionsWithData;
  const selected: DimensionId | undefined =
    search.dimension && available.includes(search.dimension) ? search.dimension : available[0];
  const selectedDimension = dimensions.find((d) => d.id === selected);

  return (
    <main id="main" tabIndex={-1}>
      <PageHeader title={findings.title} subtitle={findings.subtitle} />

      <Section labelledBy="wards-title">
        <p className="mb-12 max-w-[60ch] text-lg leading-relaxed md:text-xl" data-reveal>
          {findings.status}
        </p>
        <SectionIntro
          label={findings.wards.label}
          heading={findings.wards.heading}
          headingId="wards-title"
        />

        {/* The switcher is hidden entirely until there is data. */}
        {data.hasData && selected && (
          <div className="mb-8">
            <DimensionSwitcher
              label="Show wards by dimension"
              value={selected}
              available={available}
              onChange={(id) =>
                void navigate({ search: { dimension: id }, replace: true, resetScroll: false })
              }
            />
          </div>
        )}

        <WardGrid
          wards={data.wards}
          label={
            selectedDimension
              ? `Westminster's 18 wards: ${selectedDimension.name}`
              : "Westminster's 18 wards"
          }
          {...(selected ? { states: tileStates(data, selected) } : {})}
          {...(selectedDimension ? { dimensionName: selectedDimension.name } : {})}
        />

        {data.hasData ? (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
            <WardScaleLegend />
            {data.periods.length > 0 && (
              <p className="label text-navy">{data.periods.join(" · ")}</p>
            )}
          </div>
        ) : (
          <p className="label mt-4 text-navy">{findings.wards.legend}</p>
        )}
      </Section>

      <Section tone="white" className="border-t border-navy" labelledBy="frame-title">
        <SectionIntro
          label={findings.dimensions.label}
          heading={findings.dimensions.heading}
          headingId="frame-title"
        />
        <DimensionTiles comingSoon={findings.dimensions.comingSoon} />
      </Section>
    </main>
  );
}
