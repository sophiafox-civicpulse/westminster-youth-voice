import { innerPageHead } from "@/lib/seo";
import { seo } from "@/content/seo";
import { createFileRoute } from "@tanstack/react-router";
import { findings } from "@/content/findings";
import { findingsData } from "@/lib/findings";
import { DimensionTiles } from "@/components/DimensionTiles";
import { PageHeader } from "@/components/layout/PageHeader";
import { PillLink } from "@/components/Pill";
import { Section, SectionIntro } from "@/components/Section";
import { WardGrid } from "@/components/WardGrid";

export const Route = createFileRoute("/impact")({
  head: () => innerPageHead(seo.findings.page, seo.findings.description, "/impact"),
  component: ImpactPage,
});

function ImpactPage() {
  return (
    <main id="main" tabIndex={-1}>
      <PageHeader title={findings.title} />

      <Section labelledBy="wards-title">
        <SectionIntro
          label={findings.wards.label}
          heading={findings.wards.heading}
          headingId="wards-title"
        />

        {/* The 18 ward names, greyed out, with the request-access box over them. */}
        <div className="relative">
          <WardGrid
            wards={findingsData.wards}
            muted
            interactive={false}
            label="Westminster's 18 wards"
          />
          <div className="absolute inset-0 flex items-center justify-center p-4">
            <div className="flex max-w-md flex-col items-center gap-6 border border-navy bg-paper p-6 text-center shadow-[0_8px_32px_rgba(0,0,0,0.12)] md:p-10">
              <p className="text-lg leading-relaxed text-navy md:text-xl">{findings.access.text}</p>
              <PillLink to="/contact" className="whitespace-normal text-center">
                {findings.access.action}
              </PillLink>
            </div>
          </div>
        </div>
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
