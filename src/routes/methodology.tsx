import { innerPageHead } from "@/lib/seo";
import { seo } from "@/content/seo";
import { createFileRoute } from "@tanstack/react-router";
import { Check } from "lucide-react";
import { methodology } from "@/content/methodology";
import { dimensions } from "@/data/dimensions";
import { ComingSoon } from "@/components/ComingSoon";
import { PageHeader } from "@/components/layout/PageHeader";
import { Section, SectionIntro } from "@/components/Section";
import { SurveySections } from "@/components/SurveySections";

export const Route = createFileRoute("/methodology")({
  head: () => innerPageHead(seo.methodology.page, seo.methodology.description, "/methodology"),
  component: MethodologyPage,
});

function MethodologyPage() {
  const m = methodology;
  return (
    <main id="main" tabIndex={-1}>
      <PageHeader title={m.title} />

      <Section labelledBy="build-title">
        <SectionIntro label={m.build.label} headingId="build-title" />
        <Paras text={m.build.text} />
      </Section>

      <Section className="border-t border-navy" labelledBy="dimensions-title">
        <SectionIntro
          label={m.dimensions.label}
          heading={m.dimensions.heading}
          headingId="dimensions-title"
        />
        <ol role="list" className="flex flex-col gap-10">
          {dimensions.map((d) => (
            <li key={d.id} id={d.id} className="scroll-mt-24 border-t-4 border-navy pt-6">
              <h3 className="font-sans text-2xl font-semibold text-navy">
                <span className="display tabular mr-3 text-orange-deep" aria-hidden="true">
                  {d.number}
                </span>
                <span className="sr-only">{d.number}. </span>
                {d.name}
              </h3>
              <p className="measure mt-3 text-lg leading-relaxed">{d.description}</p>
            </li>
          ))}
        </ol>
      </Section>

      <Section tone="white" className="border-y border-navy" labelledBy="survey-title">
        <SectionIntro label={m.survey.label} heading={m.survey.heading} headingId="survey-title" />
        <SurveySections />
      </Section>

      <Section labelledBy="ethics-title">
        <SectionIntro label={m.ethics.label} headingId="ethics-title" />
        <div className="grid gap-12 lg:grid-cols-2">
          <ul role="list" className="flex flex-col gap-3">
            {m.ethics.stated.map((s) => (
              <li key={s} className="flex items-start gap-3 text-lg">
                <Check
                  aria-hidden="true"
                  size={22}
                  strokeWidth={1.5}
                  className="mt-1 shrink-0 text-navy"
                />
                <span>{s}</span>
              </li>
            ))}
          </ul>
          <div className="flex flex-col gap-8">
            {m.ethics.pending.map((p) => (
              <div key={p.label}>
                <h3 className="font-sans text-lg font-semibold text-navy">{p.label}</h3>
                {p.text ? (
                  <Paras text={p.text} className="mt-3" />
                ) : (
                  <ComingSoon className="mt-3">{p.comingSoon}</ComingSoon>
                )}
              </div>
            ))}
          </div>
        </div>
      </Section>

      <Section className="border-t border-navy" labelledBy="limitations-title">
        <SectionIntro label={m.limitations.label} headingId="limitations-title" />
        <Paras text={m.limitations.text} />
      </Section>

      <Section tone="white" className="border-t border-navy" labelledBy="scope-title">
        <SectionIntro label={m.scope.label} headingId="scope-title" />
        {m.scope.paragraphs.length > 0 ? (
          <div className="flex max-w-[66ch] flex-col gap-5 text-lg leading-relaxed">
            {m.scope.paragraphs.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
        ) : (
          <ComingSoon>{m.scope.comingSoon}</ComingSoon>
        )}
      </Section>
    </main>
  );
}

function Paras({ text, className }: { text: string; className?: string }) {
  return (
    <div className={`flex max-w-[66ch] flex-col gap-4 text-lg leading-relaxed ${className ?? ""}`}>
      {text.split("\n\n").map((para) => (
        <p key={para} className="whitespace-pre-line">
          {para}
        </p>
      ))}
    </div>
  );
}
