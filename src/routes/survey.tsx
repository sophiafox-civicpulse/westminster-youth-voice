import { innerPageHead } from "@/lib/seo";
import { seo } from "@/content/seo";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Check } from "lucide-react";
import { survey } from "@/content/survey";
import { buttons } from "@/content/shared";
import { site, hasValue } from "@/data/site";
import { ExternalAction } from "@/components/ExternalAction";
import { PageHeader } from "@/components/layout/PageHeader";
import { Section, SectionIntro } from "@/components/Section";
import { SurveySections } from "@/components/SurveySections";

export const Route = createFileRoute("/survey")({
  head: () => innerPageHead(seo.survey.page, seo.survey.description, "/survey"),
  component: SurveyPage,
});

function SurveyAction() {
  return (
    <div className="flex flex-col items-start gap-3">
      <ExternalAction
        href={site.surveyUrl}
        label={buttons.takeSurvey}
        disabledLabel={buttons.surveyOpeningSoon}
      />
      {!hasValue(site.surveyUrl) && <p className="text-navy">{buttons.surveyLinkNote}</p>}
    </div>
  );
}

function SurveyPage() {
  return (
    <main id="main" tabIndex={-1}>
      <PageHeader title={survey.title} subtitle={survey.subtitle} />

      <Section>
        <div className="grid gap-12 lg:grid-cols-12">
          <p className="text-lg leading-relaxed md:text-xl lg:col-span-7" data-reveal>
            {survey.intro}
          </p>
          <div className="lg:col-span-4 lg:col-start-9" data-reveal>
            <SurveyAction />
          </div>
        </div>
      </Section>

      <Section tone="white" className="border-y border-navy" labelledBy="covers-title">
        <SectionIntro
          label={survey.covers.label}
          heading={survey.covers.heading}
          headingId="covers-title"
        />
        <SurveySections />
      </Section>

      <Section>
        <div className="grid gap-12 md:grid-cols-2">
          <div>
            <SectionIntro label={survey.whoFor.label} headingId="who-title" />
            <p className="text-lg" data-reveal>
              {survey.whoFor.text}
            </p>
          </div>
          <div>
            <SectionIntro label={survey.answers.label} headingId="answers-title" />
            <ul role="list" className="flex flex-col gap-3" data-reveal>
              {survey.answers.points.map((p) => (
                <li key={p} className="flex items-start gap-3 text-lg">
                  <Check
                    aria-hidden="true"
                    size={22}
                    strokeWidth={1.5}
                    className="mt-1 shrink-0 text-navy"
                  />
                  <span>{p}</span>
                </li>
              ))}
            </ul>
            <p className="mt-6">
              {survey.answers.privacyLead}{" "}
              <Link to="/privacy" className="text-link">
                {survey.answers.privacyLink}
              </Link>
              .
            </p>
          </div>
        </div>
      </Section>

      <Section className="border-t border-navy" labelledBy="start-title">
        <SectionIntro label={survey.start.label} headingId="start-title" />
        <SurveyAction />
      </Section>
    </main>
  );
}
