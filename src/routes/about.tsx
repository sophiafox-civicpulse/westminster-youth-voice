import { innerPageHead } from "@/lib/seo";
import { seo } from "@/content/seo";
import { createFileRoute } from "@tanstack/react-router";
import { about, aboutIntro } from "@/content/about";
import { buttons } from "@/content/shared";
import { hasValue, site } from "@/data/site";
import { ComingSoon } from "@/components/ComingSoon";
import { DimensionTiles } from "@/components/DimensionTiles";
import { ExternalAction } from "@/components/ExternalAction";
import { PageHeader } from "@/components/layout/PageHeader";
import { Section, SectionIntro } from "@/components/Section";

export const Route = createFileRoute("/about")({
  head: () =>
    // No Person node for Sophia: house rule for student project leads who may
    // be under 18. Her name stays on the page itself.
    innerPageHead(seo.about.page, seo.about.description, "/about", {
      pageType: "AboutPage",
    }),
  component: AboutPage,
});

function AboutPage() {
  return (
    <main id="main" tabIndex={-1}>
      <PageHeader title={about.title} subtitle={about.subtitle} />

      <Section>
        <p className="max-w-[64ch] text-lg leading-relaxed md:text-xl">
          {aboutIntro().map((part, i) => (
            <span key={i}>
              {part.text}
              {part.source && (
                <>
                  {" "}
                  <span className="text-base">
                    (Source:{" "}
                    <a
                      href={part.source.url}
                      className="text-link"
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {part.source.name}
                    </a>
                    )
                  </span>
                </>
              )}
            </span>
          ))}
        </p>
      </Section>

      <Section tone="navy" labelledBy="question-title">
        <p className="label text-paper">{about.question.label}</p>
        <span className="section-rule mt-3" aria-hidden="true" />
        <h2
          id="question-title"
          className="display-sentence mt-6 text-[2.25rem] text-paper md:text-[3rem]"
        >
          {about.question.text}
        </h2>
      </Section>

      <Section labelledBy="dimensions-title">
        <SectionIntro
          label={about.dimensions.label}
          heading={about.dimensions.heading}
          headingId="dimensions-title"
        />
        <DimensionTiles comingSoon={about.dimensions.comingSoon} />
      </Section>

      <Section tone="white" labelledBy="team-title" className="border-y border-navy">
        <div className="grid gap-10 md:grid-cols-[1fr_auto] md:items-start">
          <div>
            <SectionIntro label={about.team.label} headingId="team-title" />
            <h3 className="font-sans text-2xl font-semibold text-navy">{about.team.name}</h3>
            <p className="label mt-2 text-orange-deep">{about.team.role}</p>
            <div className="mt-6">
              {about.team.bio ? (
                <div className="flex flex-col gap-4">
                  {about.team.bio.split("\n\n").map((para) => (
                    <p key={para} className="measure">
                      {para}
                    </p>
                  ))}
                </div>
              ) : (
                <ComingSoon>{about.team.bioComingSoon}</ComingSoon>
              )}
            </div>
          </div>
          <img
            src="/brand/civic-pulse-mark-detailed.svg"
            alt=""
            width={200}
            height={200}
            loading="lazy"
            className="hidden h-[200px] w-[200px] md:block"
          />
        </div>
      </Section>

      <Section labelledBy="independence-title">
        <SectionIntro label={about.independence.label} headingId="independence-title" />
        <p className="max-w-[64ch] border-l-4 border-navy pl-6 text-lg leading-relaxed">
          {about.independence.text}
        </p>
      </Section>

      {/* Shown once Sophia's one-pager is in public/ and site.briefUrl points to it. */}
      {hasValue(site.briefUrl) && (
        <Section labelledBy="brief-title" className="border-t border-navy">
          <SectionIntro label={about.brief.label} headingId="brief-title" />
          <div className="mt-6">
            <ExternalAction
              href={site.briefUrl}
              label={buttons.downloadBrief}
              disabledLabel={buttons.briefComingSoon}
            />
          </div>
        </Section>
      )}
    </main>
  );
}
