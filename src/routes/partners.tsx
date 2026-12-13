import { innerPageHead } from "@/lib/seo";
import { seo } from "@/content/seo";
import { createFileRoute } from "@tanstack/react-router";
import { partners } from "@/content/partners";
import { isLineShown } from "@/content/types";
import { buttons } from "@/content/shared";
import { hasValue, site } from "@/data/site";
import { ExternalAction } from "@/components/ExternalAction";
import { PageHeader } from "@/components/layout/PageHeader";
import { PillLink } from "@/components/Pill";
import { Section, SectionIntro } from "@/components/Section";
import { getPublishedPartners } from "@/lib/public.functions";

export const Route = createFileRoute("/partners")({
  head: () => innerPageHead(seo.partners.page, seo.partners.description, "/partners"),
  loader: () => getPublishedPartners(),
  component: PartnersPage,
});

function PartnersPage() {
  const listed = Route.useLoaderData();
  return (
    <main id="main" tabIndex={-1}>
      <PageHeader title={partners.title} />

      <Section labelledBy="looking-title">
        <SectionIntro
          label={partners.lookingFor.label}
          heading={partners.lookingFor.heading}
          headingId="looking-title"
        />
        <ul
          role="list"
          className="grid border-t border-l border-navy sm:grid-cols-2 lg:grid-cols-4"
        >
          {partners.lookingFor.groups.map((g, i) => (
            <li
              key={g}
              className="flex min-h-[140px] flex-col justify-between gap-6 border-r border-b border-navy bg-white p-6"
            >
              <span className="display tabular text-4xl text-navy" aria-hidden="true">
                {String(i + 1).padStart(2, "0")}
              </span>
              <span className="text-lg font-semibold leading-snug text-navy">{g}</span>
            </li>
          ))}
        </ul>
        {isLineShown(partners.partnerBenefit) && (
          <p className="measure mt-8 text-lg font-semibold text-navy">
            {partners.partnerBenefit.text}
          </p>
        )}
        <div className="mt-10 flex flex-wrap items-center gap-4">
          <PillLink to={partners.actions.getInTouch.to}>
            {partners.actions.getInTouch.label}
          </PillLink>
          {hasValue(site.briefUrl) && (
            <ExternalAction
              href={site.briefUrl}
              label={buttons.downloadBrief}
              disabledLabel={buttons.briefComingSoon}
              variant="secondary"
            />
          )}
        </div>
      </Section>

      {/* Only shown once a partner is published in /admin. */}
      {listed.length > 0 && (
        <Section className="border-t border-navy" labelledBy="listed-title">
          <SectionIntro label={partners.listed.label} headingId="listed-title" />
          {
            <ul
              role="list"
              className="grid border-t border-l border-navy sm:grid-cols-2 lg:grid-cols-3"
            >
              {listed.map((p) => (
                <li
                  key={p.id}
                  className={`flex flex-col gap-4 border-r border-b border-navy bg-white p-6 ${p.website_url ? "card-accent" : ""}`}
                >
                  {p.logoUrl && (
                    <img
                      src={p.logoUrl}
                      alt={`${p.name} logo`}
                      width={200}
                      height={80}
                      loading="lazy"
                      className="h-20 w-[200px] object-contain object-left"
                    />
                  )}
                  <h3 className="font-sans text-lg font-semibold text-navy">
                    {p.website_url ? (
                      <a
                        href={p.website_url}
                        className="text-link"
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        {p.name}
                        <span className="sr-only"> (opens in a new tab)</span>
                      </a>
                    ) : (
                      p.name
                    )}
                  </h3>
                  {p.description && <p className="text-base">{p.description}</p>}
                </li>
              ))}
            </ul>
          }
        </Section>
      )}
    </main>
  );
}
